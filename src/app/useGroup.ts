// Leitura periódica e edição do grupo na página do app (só gerente). Sem client de sincronização: usa a pasta salva direto.
import { useCallback, useEffect, useRef, useState } from 'react';
import { collectHwRaw } from '../license/hwid';
import { computeStatus } from '../license/status';
import { FolderOfflineError, openSavedFolder, type FolderLike } from '../sync/folder';
import { ensureManagerSeller, GroupMissingError, managerSeller, updateGroupInFolder } from '../sync/manage';
import { MAX_PCS, readJoins, type JoinRequest } from '../sync/membership';
import { readGroup, readPcLicense, readPresences, type GroupState, type PcLicense, type Presence } from '../sync/protocol';
import { isPcId, presenceTimeoutMs, syncInterval } from '../sync/client';

export interface GroupView {
  state: GroupState | null;
  presences: Record<string, Presence>;
  /** Pedidos de entrada que ainda não viraram vaga (só importam quando o grupo está cheio). */
  waiting: JoinRequest[];
  /** Nome informado por cada PC ao pedir entrada. */
  pcNames: Record<string, string>;
  /** Licença de cada PC (pcId → vencimento/situação); null = sem informação. */
  licenses: Record<string, PcLicense | null>;
  loading: boolean;
  error: string | null;
}

export interface UseGroupOpts {
  folder?: () => Promise<FolderLike | null>;
  /** Licença deste PC (gerente); padrão: calcula a partir do chrome.storage. */
  selfLicense?: () => Promise<PcLicense | null>;
  pollMs?: number;
}

const EMPTY: GroupView = { state: null, presences: {}, waiting: [], pcNames: {}, licenses: {}, loading: true, error: null };

async function defaultSelfLicense(): Promise<PcLicense | null> {
  try {
    const s = await chrome.storage.local.get(['license', 'trialStart', 'lastSeen']);
    const st = await computeStatus({
      license: (s.license as string | undefined) ?? null, trialStart: (s.trialStart as string | undefined) ?? null,
      lastSeen: (s.lastSeen as string | undefined) ?? null, machineRaw: await collectHwRaw(), now: new Date(),
    });
    return { expires: st.expires, state: st.state };
  } catch { return null; }
}

const friendly = (e: unknown): string =>
  e instanceof FolderOfflineError ? 'A pasta de trabalho está fora do alcance. Tente de novo em instantes.'
    : e instanceof GroupMissingError ? e.message : 'Não foi possível ler ou gravar na pasta de trabalho.';

/** Papel (gerente) e identificação deste PC vêm do chrome.storage; o estado do grupo, da pasta. */
export function useGroup(opts: UseGroupOpts = {}) {
  const [view, setView] = useState<GroupView>(EMPTY);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const alive = useRef(true);

  const load = useCallback(async () => {
    try {
      const o = optsRef.current;
      const f = await (o.folder ?? openSavedFolder)();
      if (!f) throw new Error('sem_pasta');
      const got = await chrome.storage.local.get(['pcId', 'userName']);
      const pcId = (got.pcId as string | undefined) ?? '';
      const state = await updateOrRead(f, pcId, ((got.userName as string | undefined) ?? '').trim());
      const presences = await readPresences(f);
      const all = await readJoins(f, isPcId);
      const removed = state.removed ?? {};
      const waiting = all.filter((j) => !state.pcs[j.pcId] && (!removed[j.pcId] || (j.rejoin === true && j.at > removed[j.pcId])));
      const licenses: GroupView['licenses'] = {};
      for (const id of Object.keys(state.pcs)) licenses[id] = id === pcId ? await (o.selfLicense ?? defaultSelfLicense)() : await readPcLicense(f, id);
      if (!alive.current) return;
      setView({ state, presences, waiting, pcNames: Object.fromEntries(all.map((j) => [j.pcId, j.name])), licenses, loading: false, error: null });
    } catch (e) {
      if (!alive.current) return;
      const msg = (e as Error)?.message === 'sem_pasta'
        ? 'A pasta de trabalho não está conectada. Abra as configurações e reconecte a pasta.' : friendly(e);
      setView((v) => ({ ...v, loading: false, error: msg }));
    }
  }, []);

  /** Lê o estado; na primeira vez do gerente, cadastra o próprio gerente como vendedor. */
  async function updateOrRead(f: FolderLike, pcId: string, name: string): Promise<GroupState> {
    const s = await readGroup(f);
    if (!s) throw new GroupMissingError();
    if (pcId && s.pcs[pcId]?.role === 'gerente' && !managerSeller(s)) return updateGroupInFolder(f, (x) => ensureManagerSeller(x, pcId, name));
    return s;
  }

  useEffect(() => {
    alive.current = true;
    void load();
    const id = setInterval(() => void load(), opts.pollMs ?? syncInterval(undefined) * 2);
    return () => { alive.current = false; clearInterval(id); };
  }, [load, opts.pollMs]);

  /** Aplica uma mudança do gerente na pasta e atualiza a tela. */
  const update = useCallback(async (mutator: (s: GroupState) => GroupState): Promise<boolean> => {
    try {
      const f = await (optsRef.current.folder ?? openSavedFolder)();
      if (!f) throw new Error('sem_pasta');
      await updateGroupInFolder(f, mutator);
      await load();
      return true;
    } catch (e) {
      const known = e instanceof FolderOfflineError || e instanceof GroupMissingError;
      const msg = (e as Error)?.message === 'sem_pasta' ? 'A pasta de trabalho não está conectada.' : known ? friendly(e) : (e as Error)?.message || friendly(e);
      setView((v) => ({ ...v, error: msg }));
      return false;
    }
  }, [load]);

  return { view, update, reload: load };
}

/** PC com presença recente e `online`. */
export function isOnline(p: Presence | undefined, now: number = Date.now(), intervalMs = 3000): boolean {
  const at = p ? Date.parse(p.at) : NaN;
  return !!p && p.online === true && Number.isFinite(at) && now - at <= presenceTimeoutMs(intervalMs);
}

export const groupFull = (s: GroupState) => Object.values(s.pcs).filter((p) => p.approved).length >= MAX_PCS;
