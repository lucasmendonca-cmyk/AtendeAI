const TEXT_KEYS = /^(body|text|message|content)$/i;
const SECRET_KEYS = /(key|token|secret|pin|license)/i;
const PHONE_KEYS = /^(phone|chatId|from|to)$/i;

function maskDigits(s: string): string {
  const total = (s.match(/\d/g) ?? []).length;
  let seen = 0;
  return s.replace(/\d/g, (d) => (++seen <= total - 4 ? '*' : d));
}

export function redact(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(redact);
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (TEXT_KEYS.test(k)) out[k] = '[texto oculto]';
      else if (SECRET_KEYS.test(k)) out[k] = '[oculto]';
      else if (PHONE_KEYS.test(k) && typeof val === 'string') out[k] = maskDigits(val);
      else out[k] = redact(val);
    }
    return out;
  }
  return v;
}

function emit(level: 'info' | 'warn' | 'error', msg: string, data?: Record<string, unknown>) {
  const line = `[AtendeAI] ${msg}`;
  if (data === undefined) console[level](line);
  else console[level](line, redact(data));
}

export const logger = {
  info: (msg: string, data?: Record<string, unknown>) => emit('info', msg, data),
  warn: (msg: string, data?: Record<string, unknown>) => emit('warn', msg, data),
  error: (msg: string, data?: Record<string, unknown>) => emit('error', msg, data),
};
