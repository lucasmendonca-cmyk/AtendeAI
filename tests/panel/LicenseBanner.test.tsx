import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LicenseBanner, BlockedScreen } from '../../src/panel/LicenseBanner';
import type { LicStatus } from '../../src/license/status';

const base: LicStatus = { state: 'teste', expires: '2026-12-01', daysLeft: 5, alert: false, blocked: false, message: 'Teste grátis: faltam 5 dia(s).', lastSeen: '2026-11-29' };

afterEach(cleanup);

describe('LicenseBanner', () => {
  test('não aparece sem alerta', () => {
    render(<LicenseBanner status={base} />);
    expect(screen.queryByRole("alert")).toBeNull();
  });
  test('alerta amarelo quando faltam 3 dias ou menos', () => {
    render(<LicenseBanner status={{ ...base, daysLeft: 3, alert: true }} />);
    expect(screen.getByRole('alert').textContent).toContain('Teste grátis');
    expect(screen.getByRole('alert').className).toMatch(/amber/);
  });
  test('tela de bloqueio abre a licença', async () => {
    const onOpen = vi.fn();
    render(<BlockedScreen status={{ ...base, state: 'vencida', blocked: true, message: 'Seu teste grátis terminou' }} onOpen={onOpen} />);
    expect(screen.getByText('Licença vencida')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /licença/i }));
    expect(onOpen).toHaveBeenCalled();
  });
});
