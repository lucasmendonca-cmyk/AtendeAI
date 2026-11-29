import type { LicStatus } from '../license/status';
import { Button } from '../ui/components/Button';

const BLOCK_TITLES: Record<string, string> = {
  vencida: 'Licença vencida',
  sem_licenca: 'Ative o AtendeAI',
  relogio: 'Relógio do computador errado',
  invalida: 'Licença inválida',
};

/** Faixa amarela quando faltam 3 dias ou menos. */
export function LicenseBanner({ status }: { status: LicStatus }) {
  if (!status.alert) return null;
  return <div role="alert" className="border-b border-amber-300 bg-amber-100 px-3 py-2 text-xs text-amber-900">{status.message}</div>;
}

/** Tela única quando a licença bloqueia o uso. */
export function BlockedScreen({ status, onOpen }: { status: LicStatus; onOpen: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-lg font-semibold">{BLOCK_TITLES[status.state] ?? 'Licença vencida'}</h1>
      <p className="text-sm text-gray-600">{status.message}</p>
      <Button onClick={onOpen}>Abrir licença</Button>
    </div>
  );
}
