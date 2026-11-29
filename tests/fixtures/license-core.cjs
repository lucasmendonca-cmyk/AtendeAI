'use strict';
// Núcleo de licenças (Ed25519). Usado pelo gerador e replicado nos programas dos clientes.
const crypto = require('crypto');

const PRODUCTS = { disparador: 'Disparador de grupos', capturador: 'Capturador de links', imobdesk: 'ImobDesk' };
// id de produto: o mesmo texto que o programa do cliente confere (ex.: "imobdesk")
const PRODUCT_ID_RE = /^[a-z0-9][a-z0-9-]{1,29}$/;
const HW_NAMES = ['cpu', 'board', 'disk', 'guid'];
const HW_MIN_MATCH = 3;
const HW_SALT = 'afiliado-suite/hwid/v1';
const ZERO_HW = '0000000000000000';
const IGNORED = new Set(['', 'none', 'null', 'n/a', 'na', '0', 'unknown', 'default string',
  'to be filled by o.e.m.', 'not specified', 'system serial number', 'system product name', 'base board serial number']);
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');
const LIFETIME = '2099-12-31';

const b64u = (buf) => Buffer.from(buf).toString('base64url');
const fromB64u = (s) => Buffer.from(String(s), 'base64url');

function hashComponent(name, raw) {
  const v = String(raw == null ? '' : raw).trim().toLowerCase();
  if (IGNORED.has(v)) return Buffer.alloc(8);
  return crypto.createHash('sha256').update(HW_SALT + '|' + name + '|' + v).digest().subarray(0, 8);
}
const hashAll = (raw) => HW_NAMES.map((n) => hashComponent(n, raw[n]));

function base32Encode(buf) {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
    value &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}
function base32Decode(str) {
  let bits = 0, value = 0; const out = [];
  for (const ch of str) {
    const idx = ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error('caractere inválido');
    value = (value << 5) | idx; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
    value &= (1 << bits) - 1;
  }
  return Buffer.from(out);
}

// Chave do PC: "PC1-XXXXX-XXXXX-..." (4 hashes de 8 bytes + 1 byte de verificação)
function machineKeyFromRaw(raw) {
  const body = Buffer.concat(hashAll(raw));
  const chk = crypto.createHash('sha256').update(body).digest().subarray(0, 1);
  return 'PC1-' + base32Encode(Buffer.concat([body, chk])).match(/.{1,5}/g).join('-');
}
function parseMachineKey(text) {
  const bad = () => new Error('Chave do PC inválida. Peça ao cliente para copiar de novo.');
  const clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!clean.startsWith('PC1')) throw bad();
  let buf;
  try { buf = base32Decode(clean.slice(3)); } catch { throw bad(); }
  if (buf.length !== 33) throw bad();
  const body = buf.subarray(0, 32);
  if (crypto.createHash('sha256').update(body).digest()[0] !== buf[32]) throw bad();
  return HW_NAMES.map((_, i) => body.subarray(i * 8, i * 8 + 8).toString('hex'));
}

// ---- datas (YYYY-MM-DD, horário local) ----
function todayLocal(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
function daysBetween(a, b) {
  const t = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 86400000);
}
function resolveExpiry(preset, customDate, now = new Date()) {
  const days = { teste5: 5, d30: 30, d90: 90, y1: 365 };
  if (preset === 'vitalicio') return LIFETIME;
  if (preset === 'custom') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(customDate || '') || isNaN(Date.parse(customDate))) throw new Error('Data de validade inválida.');
    if (customDate < todayLocal(now)) throw new Error('A validade informada já passou.');
    return customDate;
  }
  if (days[preset]) return addDays(todayLocal(now), days[preset]);
  throw new Error('Escolha a validade.');
}

// ---- CPF / CNPJ ----
function validateDoc(input) {
  const d = String(input || '').replace(/\D/g, '');
  if (/^(\d)\1+$/.test(d)) return { ok: false };
  if (d.length === 11) {
    const calc = (len) => { let s = 0; for (let i = 0; i < len; i++) s += +d[i] * (len + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return { ok: calc(9) === +d[9] && calc(10) === +d[10], digits: d, type: 'CPF' };
  }
  if (d.length === 14) {
    const calc = (len) => { const w = len === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2]; let s = 0; for (let i = 0; i < len; i++) s += +d[i] * w[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
    return { ok: calc(12) === +d[12] && calc(13) === +d[13], digits: d, type: 'CNPJ' };
  }
  return { ok: false };
}
function formatDoc(d) {
  if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return d;
}
const maskDoc = (d) => '*'.repeat(Math.max(0, d.length - 4)) + d.slice(-4);

// ---- chaves e assinatura ----
function generateKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const spki = publicKey.export({ type: 'spki', format: 'der' });
  return { privatePem: privateKey.export({ type: 'pkcs8', format: 'pem' }), publicRaw: b64u(spki.subarray(spki.length - 32)) };
}
const publicKeyObject = (rawB64u) => crypto.createPublicKey({ key: Buffer.concat([SPKI_PREFIX, fromB64u(rawB64u)]), format: 'der', type: 'spki' });

function issueLicense({ privatePem, product, name, doc, machineKey, expires, now = new Date() }) {
  if (!PRODUCT_ID_RE.test(String(product || ''))) throw new Error('Produto inválido.');
  const hw = parseMachineKey(machineKey);
  if (hw.filter((h) => h !== ZERO_HW).length < 2) throw new Error('A chave do PC tem poucos dados de hardware para vincular a licença.');
  const payload = { v: 1, id: crypto.randomBytes(6).toString('hex'), product, name: String(name).trim(),
    doc: maskDoc(String(doc).replace(/\D/g, '')), issued: todayLocal(now), expires, hw };
  const body = 'LIC1.' + b64u(JSON.stringify(payload));
  const sig = crypto.sign(null, Buffer.from(body), crypto.createPrivateKey(privatePem));
  return { code: body + '.' + b64u(sig), payload };
}

// Valida no PC do cliente. lastSeen = última data de uso guardada (YYYY-MM-DD) ou null.
function validateLicense(code, { publicKey, product, machineRaw, now = new Date(), lastSeen = null }) {
  const fail = (reason, message) => ({ ok: false, reason, message });
  const parts = String(code || '').trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'LIC1') return fail('formato', 'Código de licença inválido.');
  let payload;
  try {
    const okSig = crypto.verify(null, Buffer.from(parts[0] + '.' + parts[1]), publicKeyObject(publicKey), fromB64u(parts[2]));
    if (!okSig) return fail('assinatura', 'Licença inválida.');
    payload = JSON.parse(fromB64u(parts[1]).toString('utf8'));
  } catch { return fail('formato', 'Código de licença inválido.'); }
  if (payload.product !== product) return fail('produto', 'Esta licença é de outro programa.');
  const lic = payload.hw || [];
  const cur = hashAll(machineRaw).map((b) => b.toString('hex'));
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

module.exports = { PRODUCTS, PRODUCT_ID_RE, HW_NAMES, HW_MIN_MATCH, HW_SALT, LIFETIME, hashComponent, machineKeyFromRaw, parseMachineKey,
  todayLocal, addDays, resolveExpiry, validateDoc, formatDoc, maskDoc, generateKeyPair, publicKeyObject,
  issueLicense, validateLicense };
