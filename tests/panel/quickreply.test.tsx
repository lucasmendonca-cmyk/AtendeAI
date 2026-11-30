import { describe, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expandShortcut } from '../../src/panel/QuickReplies';
import { QuickReplyEditor } from '../../src/panel/QuickReplyEditor';
import { createWaClient, WA_ORIGIN } from '../../src/panel/useWa';
import type { QuickReply } from '../../src/shared/types';

vi.mock('../../src/crm/repo', () => ({
  saveQuickReply: vi.fn(async () => undefined),
  normShortcut: (s: string) => s.trim().replace(/^\//, '').toLowerCase(),
}));
import { saveQuickReply } from '../../src/crm/repo';

const qr = (shortcut: string): QuickReply => ({ id: '1', shortcut, text: 'R$', attachments: [], order: 0 });

describe('expandShortcut', () => {
  test('exige /xxx no fim e correspondência exata', () => {
    const l = [qr('/preco')];
    expect(expandShortcut('/preco', l)?.id).toBe('1');
    expect(expandShortcut('/prec', l)).toBeNull();
    expect(expandShortcut('oi /PRECO', l)?.id).toBe('1');
    expect(expandShortcut('/preco depois', l)).toBeNull();
    expect(expandShortcut('preco', l)).toBeNull();
  });
});

describe('QuickReplyEditor', () => {
  test('salva resposta com anexo e envia texto + anexo', async () => {
    type Sent = { t: string; reqId?: string; origin?: string; chatId?: string; text?: string; attachment?: { name: string; mime: string; dataUrl: string } };
    const parent = { postMessage: vi.fn((msg: Sent) => {
      if (msg.reqId) queueMicrotask(() => window.dispatchEvent(new MessageEvent('message', {
        origin: WA_ORIGIN, data: { t: 'wa:result', reqId: msg.reqId, ok: true, msgId: 'm' },
      })));
    }) };
    const wa = createWaClient({ parent, win: window });
    const user = userEvent.setup();
    render(<QuickReplyEditor wa={wa} chatId="5531@c.us" order={0} />);

    await user.type(screen.getByLabelText('Atalho'), '/tabela');
    await user.type(screen.getByLabelText('Mensagem'), 'Segue a tabela');
    const file = new File(['%PDF'], 'a.pdf', { type: 'application/pdf' });
    await user.upload(screen.getByLabelText('Anexar arquivos'), file);
    await screen.findByText('a.pdf');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(saveQuickReply).toHaveBeenCalled());
    const saved = vi.mocked(saveQuickReply).mock.calls[0][0];
    expect(saved).toMatchObject({ shortcut: '/tabela', text: 'Segue a tabela' });
    expect(saved.attachments[0]).toMatchObject({ name: 'a.pdf', mime: 'application/pdf', size: 4 });
    expect(saved.attachments[0].blob).toBeInstanceOf(Blob);

    await user.click(screen.getByRole('button', { name: 'Enviar' }));
    await waitFor(() => {
      const sends = parent.postMessage.mock.calls.map((c) => c[0] as Sent).filter((m) => m.t === 'wa:send');
      expect(sends).toHaveLength(2);
      expect(sends[0]).toMatchObject({ origin: 'human', chatId: '5531@c.us', text: 'Segue a tabela' });
      expect(sends[0].attachment).toBeUndefined();
      expect(sends[1]).toMatchObject({ origin: 'human' });
      expect(sends[1].attachment).toMatchObject({ name: 'a.pdf', mime: 'application/pdf' });
      expect(sends[1].attachment!.dataUrl).toMatch(/^data:application\/pdf;base64,/);
    });
    wa.dispose();
  });
});
