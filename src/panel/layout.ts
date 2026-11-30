// Gaveta do painel: aberta ou recolhida (só a faixa de ícones). Fica lembrada neste PC em kv('ui').
import { db as appDb, type AtendeAIDb } from '../crm/db';
import { WA_ORIGIN, type PanelLayout } from '../shared/messages';

type UiKv = { panelOpen?: unknown };

/** `null` = nunca escolhido (o painel abre com a gaveta aberta). */
export async function loadPanelOpen(d: AtendeAIDb = appDb): Promise<boolean | null> {
  const v = (await d.kv.get('ui'))?.value as UiKv | undefined;
  return typeof v?.panelOpen === 'boolean' ? v.panelOpen : null;
}

export async function savePanelOpen(open: boolean, d: AtendeAIDb = appDb): Promise<void> {
  await d.transaction('rw', d.kv, async () => {
    const cur = ((await d.kv.get('ui'))?.value as UiKv | undefined) ?? {};
    await d.kv.put({ key: 'ui', value: { ...cur, panelOpen: open } });
  });
}

/** Pede ao content script a largura do iframe: cheia (gaveta aberta) ou só a faixa de ícones. */
export function postLayout(open: boolean, parent: { postMessage(msg: unknown, targetOrigin: string): void } = window.parent): void {
  parent.postMessage({ t: 'panel:layout', open } satisfies PanelLayout, WA_ORIGIN);
}
