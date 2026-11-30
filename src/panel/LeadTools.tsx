// Gavetas "Transferir" e "Bot neste lead" do painel: ações rápidas sobre o contato aberto no WhatsApp.
import { useState } from 'react';
import { ensureLead, upsertLead } from '../crm/repo';
import type { LeadAccess } from '../crm/ownership';
import type { Lead, Role, Seller } from '../shared/types';
import type { SyncClient } from '../sync/client';
import { Button } from '../ui/components/Button';
import { ColorDot } from '../ui/components/ColorDot';

interface Base {
  chatId: string;
  name: string;
  lead: Lead | null;
  role: Role | null;
  client: SyncClient | null;
  onChanged: () => void;
}

/** Passa o contato para outro vendedor. Gerente: na hora. Vendedor (com permissão, só os próprios): pedido ao gerente. */
export function Transfer({ chatId, name, lead, role, client, onChanged, me, sellers }: Base & { me: Seller | null; sellers: Seller[] }) {
  const [to, setTo] = useState('');
  const [msg, setMsg] = useState('');
  const owner = sellers.find((s) => s.id === lead?.ownerId) ?? null;
  const options = sellers.filter((s) => s.id !== lead?.ownerId);

  if (!client) return <p className="text-sm text-gray-500">Para transferir, conecte a pasta de trabalho do grupo (em Configurações).</p>;
  if (role === 'vendedor') {
    if (!me?.perms.transferir) return <p className="text-sm text-gray-500">O gerente não liberou a transferência de contatos para você.</p>;
    if (!lead || lead.ownerId !== me.id) return <p className="text-sm text-gray-500">Você só pode transferir os contatos que atende.</p>;
  }

  const send = async () => {
    if (!to) return;
    setMsg('');
    await ensureLead(chatId, name);
    await client.request({ kind: 'transferir', leadId: chatId, to });
    setMsg(role === 'gerente' ? 'Contato transferido.' : 'Pedido enviado. O gerente confirma em instantes.');
    setTo('');
    onChanged();
  };

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm">
        <ColorDot color={owner?.color ?? null} />
        {owner ? `Atende agora: ${owner.name}` : 'Contato sem responsável.'}
      </p>
      {options.length === 0 ? <p className="text-sm text-gray-500">Nenhum outro vendedor no grupo.</p> : (
        <>
          <label className="block text-xs font-medium">Transferir para
            <select aria-label="Transferir para" className="mt-1 w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm" value={to}
              onChange={(e) => setTo(e.target.value)}>
              <option value="">Escolha o vendedor</option>
              {options.map((s) => <option key={s.id} value={s.id}>{s.name}{s.absent ? ' (ausente)' : ''}</option>)}
            </select>
          </label>
          <Button disabled={!to} onClick={() => void send()}>Transferir contato</Button>
        </>
      )}
      {msg && <p role="status" className="text-xs text-gray-600">{msg}</p>}
    </div>
  );
}

/**
 * Liga ou desliga a automação (bot e follow-up) só neste contato ("não automatizar").
 * Gerente liga e desliga. Vendedor só desliga nos próprios contatos (religar é com o gerente).
 */
export function BotLead({ chatId, name, lead, role, client, onChanged, access }: Base & { access: LeadAccess }) {
  const on = !lead?.noAutomation;
  const canTurnOff = role !== 'vendedor' || access === 'editar';
  const canTurnOn = role !== 'vendedor';
  const enabled = on ? canTurnOff : canTurnOn;

  const toggle = async () => {
    await ensureLead(chatId, name);
    await upsertLead({ id: chatId, noAutomation: on });
    if (role === 'vendedor') void client?.request({ kind: 'optout', leadId: chatId });
    else void client?.tick();
    onChanged();
  };

  return (
    <div className="space-y-3 text-sm">
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" role="switch" aria-label="Automação neste contato" checked={on} disabled={!enabled}
          onChange={() => void toggle()} />
        {on ? 'Automação ligada neste contato' : 'Automação desligada neste contato'}
      </label>
      <p className="text-xs text-gray-500">Desligada, o bot não responde este contato e o follow-up não manda mensagens para ele.</p>
      {lead?.botActive && <p className="text-xs font-semibold text-primary">O bot está conversando com este contato agora.</p>}
      {!on && !canTurnOn && <p className="text-xs text-gray-500">Para religar, fale com o gerente.</p>}
      {on && !canTurnOff && <p className="text-xs text-gray-500">Só quem atende este contato (ou o gerente) pode desligar.</p>}
    </div>
  );
}
