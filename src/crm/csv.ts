export interface CsvRow { name: string; phone: string; tags: string[] }
export interface CsvError { line: number; reason: string }

export function decodeCsvBytes(bytes: Uint8Array): string {
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    text = new TextDecoder('windows-1252').decode(bytes);
  }
  return text.replace(/^﻿/, '');
}

export function normalizePhone(s: string): string | null {
  const d = s.replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) return '55' + d;
  if (d.length === 12 || d.length === 13) return d;
  return null;
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();

/** Divide em registros respeitando aspas; cada registro guarda a linha física onde começa. */
function splitRecords(text: string, sep: string): Array<{ line: number; cells: string[] }> {
  const out: Array<{ line: number; cells: string[] }> = [];
  let cells: string[] = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let start = 1;
  const endRecord = () => {
    cells.push(cell);
    if (cells.some(c => c.trim() !== '')) out.push({ line: start, cells });
    cells = [];
    cell = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
      } else {
        if (c === '\n') line++;
        cell += c;
      }
    } else if (c === '"') quoted = true;
    else if (c === sep) { cells.push(cell); cell = ''; }
    else if (c === '\r') { /* ignora */ }
    else if (c === '\n') { endRecord(); line++; start = line; }
    else cell += c;
  }
  endRecord();
  return out;
}

export function parseCsv(text: string): { rows: CsvRow[]; errors: CsvError[] } {
  const clean = text.replace(/^﻿/, '');
  const first = clean.split('\n', 1)[0] ?? '';
  const semis = (first.match(/;/g) ?? []).length;
  const commas = (first.match(/,/g) ?? []).length;
  const sep = semis > commas ? ';' : ',';
  const recs = splitRecords(clean, sep);
  const rows: CsvRow[] = [];
  const errors: CsvError[] = [];
  if (!recs.length) return { rows, errors };
  const head = recs[0].cells.map(fold);
  const idx = (names: string[]) => head.findIndex(h => names.includes(h));
  const iName = idx(['nome', 'name']);
  const iPhone = idx(['telefone', 'celular', 'whatsapp', 'phone']);
  const iTags = idx(['etiquetas', 'tags']);
  if (iPhone < 0) {
    errors.push({ line: recs[0].line, reason: 'Coluna de telefone não encontrada' });
    return { rows, errors };
  }
  for (const r of recs.slice(1)) {
    const phone = normalizePhone(r.cells[iPhone] ?? '');
    if (!phone) { errors.push({ line: r.line, reason: 'Telefone inválido' }); continue; }
    const tags = iTags >= 0 ? (r.cells[iTags] ?? '').split(/[,|]/).map(t => t.trim()).filter(Boolean) : [];
    rows.push({ name: iName >= 0 ? (r.cells[iName] ?? '').trim() : '', phone, tags });
  }
  return { rows, errors };
}
