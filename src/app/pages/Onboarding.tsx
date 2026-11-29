import { useEffect, useState } from 'react';
import { startTrial } from '../../license/status';
import { Button } from '../../ui/components/Button';
import { CodeField, Contacts, openWhatsapp, useMachineKey } from '../support';

type Step = 'loading' | 'inicio' | 'codigo' | 'papel' | 'nome' | 'termos' | 'pronto';
type Role = 'gerente' | 'vendedor';

export const RISK_TEXT = 'O AtendeAI automatiza o WhatsApp Web de forma não oficial. Isso pode levar ao bloqueio do número pelo WhatsApp. Para alto volume, use a API Oficial do WhatsApp. O AtendeAI não é afiliado ao WhatsApp nem à Meta.';

export function Onboarding() {
  const [step, setStep] = useState<Step>('loading');
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const machineKey = useMachineKey();

  useEffect(() => {
    chrome.storage.local.get(['role', 'termsAccepted']).then((s) => setStep(s.role && s.termsAccepted ? 'pronto' : 'inicio'));
  }, []);

  async function trial() {
    await startTrial();
    setStep('papel');
  }
  async function finish() {
    await chrome.storage.local.set({ role, userName: name.trim(), termsAccepted: true });
    setStep('pronto');
  }

  if (step === 'loading') return null;
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-xl font-semibold">Bem-vindo ao AtendeAI</h1>
      {step === 'inicio' && (
        <div className="flex flex-col gap-2">
          <Button onClick={trial}>Teste grátis 10 dias</Button>
          <Button variant="ghost" onClick={() => openWhatsapp('comprar', machineKey)}>Comprar licença</Button>
          <Button variant="ghost" onClick={() => setStep('codigo')}>Já tenho licença</Button>
          <Contacts kind="comprar" machineKey={machineKey} />
        </div>
      )}
      {step === 'codigo' && (
        <div className="space-y-3">
          <CodeField onActivated={() => setStep('papel')} />
          <Button variant="ghost" onClick={() => setStep('inicio')}>Voltar</Button>
        </div>
      )}
      {step === 'papel' && (
        <div className="space-y-3">
          <p className="text-base font-medium">Este computador será:</p>
          <div className="flex gap-2">
            <Button onClick={() => { setRole('gerente'); setStep('nome'); }}>Gerente</Button>
            <Button onClick={() => { setRole('vendedor'); setStep('nome'); }}>Vendedor</Button>
          </div>
        </div>
      )}
      {step === 'nome' && (
        <div className="space-y-3">
          <label htmlFor="aa-name" className="block text-sm font-medium">Seu nome</label>
          <input id="aa-name" className="w-full rounded-md border border-gray-300 p-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
          <Button disabled={!name.trim()} onClick={() => setStep('termos')}>Continuar</Button>
        </div>
      )}
      {step === 'termos' && (
        <div className="space-y-3">
          <p className="rounded-md border border-amber-300 bg-amber-100 p-3 text-sm text-amber-900">{RISK_TEXT}</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            Entendi os riscos
          </label>
          <Button disabled={!agreed} onClick={finish}>Concluir</Button>
        </div>
      )}
      {step === 'pronto' && (
        <div className="space-y-3">
          <p className="text-base font-medium">Tudo pronto</p>
          <p className="text-sm text-gray-600">Abra o WhatsApp Web para começar a atender.</p>
          <a className="text-sm text-primary underline" href="#licenca">Ver minha licença</a>
        </div>
      )}
    </main>
  );
}
