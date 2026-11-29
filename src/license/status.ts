// Status da licença: teste grátis (10 dias contando o dia do clique) e licença paga.
import { todayLocal } from '../shared/ids';
import { PRODUCT, addDays, daysBetween, validateLicense, type HwRaw } from './core';
import { PUBLIC_KEY } from './publicKey';

export type LicState = 'sem_licenca' | 'teste' | 'paga' | 'vencida' | 'invalida' | 'relogio';
export type LicStatus = {
  state: LicState; expires: string | null; daysLeft: number | null;
  alert: boolean; blocked: boolean; message: string; lastSeen: string;
};

const TRIAL_KEY = 'trialStart';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ALERT_DAYS = 3;
const TRIAL_DAYS = 10;

const validDate = (s: unknown): s is string =>
  typeof s === 'string' && DATE_RE.test(s) && !Number.isNaN(Date.parse(s));

/** Data mais antiga válida entre as fontes (reinstalar não reinicia o teste). */
export function resolveTrialStart(sources: unknown[]): string | null {
  const ok = sources.filter(validDate).sort();
  return ok[0] ?? null;
}

/** Último dia válido do teste: 10 dias contando o dia do clique. */
export function trialExpiry(start: string): string {
  return addDays(start, TRIAL_DAYS - 1);
}

const maxDate = (a: string | null, b: string) => (a && a > b ? a : b);

export async function computeStatus(input: {
  license: string | null; trialStart: string | null; machineRaw: HwRaw; now: Date; lastSeen: string | null;
  publicKey?: string;
}): Promise<LicStatus> {
  const { license, trialStart, machineRaw, now, lastSeen, publicKey = PUBLIC_KEY } = input;
  const today = todayLocal(now);
  const seen = maxDate(lastSeen, today);
  const make = (state: LicState, expires: string | null, daysLeft: number | null, blocked: boolean, message: string): LicStatus =>
    ({ state, expires, daysLeft, blocked, alert: daysLeft !== null && daysLeft <= ALERT_DAYS && !blocked, message, lastSeen: seen });

  if (license) {
    const r = await validateLicense(license, { publicKey, product: PRODUCT, machineRaw, now, lastSeen });
    if (r.ok) return make('paga', r.info.expires, r.info.daysLeft, false, r.info.lifetime ? 'Licença vitalícia ativa.' : 'Licença ativa até ' + r.info.expires + '.');
    const state: LicState = r.reason === 'relogio' ? 'relogio' : r.reason === 'vencida' ? 'vencida' : 'invalida';
    return make(state, null, null, true, r.message);
  }
  if (!trialStart) return make('sem_licenca', null, null, true, 'Ative o teste grátis ou informe sua licença.');
  if (lastSeen && today < lastSeen) return make('relogio', null, null, true, 'A data do computador está errada. Ajuste o relógio.');
  const expires = trialExpiry(trialStart);
  if (today > expires) return make('vencida', expires, null, true, 'Seu teste grátis terminou em ' + expires + '.');
  const daysLeft = daysBetween(today, expires);
  return make('teste', expires, daysLeft, false, daysLeft === 0 ? 'Último dia do teste grátis.' : 'Teste grátis: faltam ' + daysLeft + ' dia(s).');
}

/**
 * Inicia o teste hoje, sem perder um início anterior: lê local + sync + pasta, fica com a mais antiga
 * e grava de volta nas três. O acesso à pasta é injetado (módulo da pasta vem em outra tarefa).
 */
export async function startTrial(opts: {
  readFolder?: () => Promise<string | null>; writeFolder?: (date: string) => Promise<void>;
} = {}): Promise<string> {
  const [local, sync, folder] = await Promise.all([
    chrome.storage.local.get(TRIAL_KEY),
    chrome.storage.sync.get(TRIAL_KEY),
    opts.readFolder ? opts.readFolder() : Promise.resolve(null),
  ]);
  const date = resolveTrialStart([todayLocal(), local[TRIAL_KEY], sync[TRIAL_KEY], folder])!;
  await Promise.all([
    chrome.storage.local.set({ [TRIAL_KEY]: date }),
    chrome.storage.sync.set({ [TRIAL_KEY]: date }),
    opts.writeFolder ? opts.writeFolder(date) : Promise.resolve(),
  ]);
  return date;
}
