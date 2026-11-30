export function newId(): string {
  return crypto.randomUUID();
}

/** Id curto e aleatório (8 caracteres, letras minúsculas e números), para etapas do funil. */
export function shortId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Data local no formato YYYY-MM-DD. */
export function todayLocal(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Conversa individual (contato): só `@c.us` e `@lid`. Grupos, status e listas de transmissão ficam de fora. */
export function isIndividualChat(id: string): boolean {
  return /^[^@\s]+@(c\.us|lid)$/.test(id);
}
