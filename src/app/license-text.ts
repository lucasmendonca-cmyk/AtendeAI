import type { PcLicense } from '../sync/protocol';

export function licenseText(l: PcLicense | null | undefined): string {
  if (!l) return 'Licença: sem informação';
  if (l.state === 'paga') return l.expires && l.expires >= '2099-12-31' ? 'Licença vitalícia' : `Licença até ${l.expires ?? '?'}`;
  if (l.state === 'teste') return `Teste grátis até ${l.expires ?? '?'}`;
  if (l.state === 'vencida') return `Licença vencida${l.expires ? ' em ' + l.expires : ''}`;
  return 'Sem licença ativa';
}
