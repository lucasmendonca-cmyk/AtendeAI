// Porta para o navegador do núcleo de licenças do gerador (license-core.js). Sem Node crypto/Buffer.
import * as ed from '@noble/ed25519';
import { sha256, sha512 } from '@noble/hashes/sha2.js';
import { todayLocal } from '../shared/ids';

ed.hashes.sha512 = sha512;

export const PRODUCT = 'atendeai';
export type HwRaw = { cpu: string; board: string; disk: string; guid: string };
export type LicenseInfo = { name: string; doc: string; product: string; issued: string; expires: string; lifetime: boolean; daysLeft: number };
export type LicenseResult =
  | { ok: true; info: LicenseInfo; lastSeen: string }
  | { ok: false; reason: 'formato' | 'assinatura' | 'produto' | 'pc' | 'relogio' | 'vencida'; message: string };

const HW_NAMES = ['cpu', 'board', 'disk', 'guid'] as const;
const HW_MIN_MATCH = 3;
const HW_SALT = 'afiliado-suite/hwid/v1';
const ZERO_HW = '0000000000000000';
const IGNORED = new Set(['', 'none', 'null', 'n/a', 'na', '0', 'unknown', 'default string',
  'to be filled by o.e.m.', 'not specified', 'system serial number', 'system product name', 'base board serial number']);
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const LIFETIME = '2099-12-31';

const enc = new TextEncoder();
const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

function fromB64u(s: string): Uint8Array {
  const b = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function hashComponent(name: string, raw: unknown): Uint8Array {
  const v = String(raw == null ? '' : raw).trim().toLowerCase();
  if (IGNORED.has(v)) return new Uint8Array(8);
  return sha256(enc.encode(HW_SALT + '|' + name + '|' + v)).subarray(0, 8);
}
const hashAll = (raw: HwRaw) => HW_NAMES.map((n) => hashComponent(n, raw[n]));

function base32Encode(buf: Uint8Array): string {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
    value &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}
function base32Decode(str: string): Uint8Array {
  let bits = 0, value = 0; const out: number[] = [];
  for (const ch of str) {
    const idx = ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error('caractere inválido');
    value = (value << 5) | idx; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
    value &= (1 << bits) - 1;
  }
  return Uint8Array.from(out);
}

/** Chave do PC: "PC1-XXXXX-XXXXX-..." (4 hashes de 8 bytes + 1 byte de verificação). */
export async function machineKeyFromRaw(raw: HwRaw): Promise<string> {
  const body = new Uint8Array(32);
  hashAll(raw).forEach((h, i) => body.set(h, i * 8));
  const full = new Uint8Array(33);
  full.set(body); full[32] = sha256(body)[0];
  return 'PC1-' + base32Encode(full).match(/.{1,5}/g)!.join('-');
}

export function parseMachineKey(text: string): string[] {
  const bad = () => new Error('Chave do PC inválida. Peça ao cliente para copiar de novo.');
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!clean.startsWith('PC1')) throw bad();
  let buf: Uint8Array;
  try { buf = base32Decode(clean.slice(3)); } catch { throw bad(); }
  if (buf.length !== 33) throw bad();
  const body = buf.subarray(0, 32);
  if (sha256(body)[0] !== buf[32]) throw bad();
  return HW_NAMES.map((_, i) => toHex(body.subarray(i * 8, i * 8 + 8)));
}

// ---- datas (YYYY-MM-DD) ----
export function addDays(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  const t = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 86400000);
}

/** Valida no PC do cliente. lastSeen = última data de uso guardada (YYYY-MM-DD) ou null. */
export async function validateLicense(
  code: string,
  opts: { publicKey: string; product: string; machineRaw: HwRaw; now?: Date; lastSeen?: string | null },
): Promise<LicenseResult> {
  const { publicKey, product, machineRaw, now = new Date(), lastSeen = null } = opts;
  const fail = (reason: 'formato' | 'assinatura' | 'produto' | 'pc' | 'relogio' | 'vencida', message: string): LicenseResult => ({ ok: false, reason, message });
  const parts = String(code || '').trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'LIC1') return fail('formato', 'Código de licença inválido.');
  let payload: { product: string; hw?: string[]; name: string; doc: string; issued: string; expires: string };
  try {
    const okSig = await ed.verifyAsync(fromB64u(parts[2]), enc.encode(parts[0] + '.' + parts[1]), fromB64u(publicKey));
    if (!okSig) return fail('assinatura', 'Licença inválida.');
    payload = JSON.parse(new TextDecoder().decode(fromB64u(parts[1])));
  } catch { return fail('formato', 'Código de licença inválido.'); }
  if (payload.product !== product) return fail('produto', 'Esta licença é de outro programa.');
  const lic = payload.hw || [];
  const cur = hashAll(machineRaw).map(toHex);
  const valid = lic.filter((h) => h !== ZERO_HW).length;
  const matches = lic.filter((h, i) => h !== ZERO_HW && h === cur[i]).length;
  if (valid === 0 || matches < Math.min(HW_MIN_MATCH, valid)) return fail('pc', 'Esta licença foi emitida para outro computador.');
  const today = todayLocal(now);
  if (lastSeen && today < lastSeen) return fail('relogio', 'A data do computador está errada. Ajuste o relógio.');
  if (today > payload.expires) return fail('vencida', 'Licença vencida em ' + payload.expires + '.');
  return { ok: true, info: { name: payload.name, doc: payload.doc, product: payload.product, issued: payload.issued,
    expires: payload.expires, lifetime: payload.expires === LIFETIME, daysLeft: daysBetween(today, payload.expires) },
    lastSeen: lastSeen && lastSeen > today ? lastSeen : today };
}
