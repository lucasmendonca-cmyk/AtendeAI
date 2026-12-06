import { useEffect, useState } from 'react';
import { startTrial } from '../../license/status';
import { newId } from '../../shared/ids';
import { fsFolder, pickFolder, saveFolder } from '../../sync/folder';
import { initFolder, readCompany, readTrialStart, writeTrialStart } from '../../sync/protocol';
import { Button } from '../../ui/components/Button';
import { CodeField, Contacts, openWhatsapp, useMachineKey } from '../support';

type Step = 'loading' | 'inicio' | 'codigo' | 'papel' | 'nome' | 'pasta' | 'termos' | 'pronto';
type Role = 'gerente' | 'vendedor';

export const RISK_TEXT = 'O AtendeAI automatiza o WhatsApp Web de forma não oficial. Isso pode levar ao bloqueio do número pelo WhatsApp. Para alto volume, use a API Oficial do WhatsApp. O AtendeAI não é afiliado ao WhatsApp nem à Meta.';

export function Onboarding() {
  const [step, setStep] = useState<Step>('loading');
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [viaTrial, setViaTrial] = useState(false);
  const [company, setCompany] = useState('');
  const [folderName, setFolderName] = useState<string | null>(null);
  const [folderInfo, setFolderInfo] = useState('');
  const [folderError, setFolderError] = useState('');
  const machineKey = useMachineKey();

  useEffect(() => {
    chrome.storage.local.get(['role', 'termsAccepted']).then((s) => setStep(s.role && s.termsAccepted ? 'pronto' : 'inicio'));
  }, []);

  async function trial() {
    await startTrial();
    setViaTrial(true);
    setStep('papel');
  }
  async function chooseFolder() {
    setFolderError(''); setFolderName(null);
    try {
      const handle = await pickFolder();
      const f = fsFolder(handle);
      const saved = (await chrome.storage.local.get('pcId')).pcId as string | undefined;
      const pcId = saved ?? newId();
      let info = '';
      if (role === 'gerente') {
        if (await initFolder(f, company.trim(), pcId) === 'existente') info = ' (empresa: ' + ((await readCompany(f)) ?? '?') + ')';
      }
      else if (await f.readText('atendeai.json') === null) throw new Error('Esta pasta ainda não foi preparada pelo gerente.');
      await chrome.storage.local.set({ pcId });
      // O teste grátis também fica guardado na pasta (reinstalar não reinicia a contagem).
      if (viaTrial) await startTrial({ readFolder: () => readTrialStart(f), writeFolder: (d) => writeTrialStart(f, d) });
      await saveFolder(handle);
      setFolderInfo(info);
      setFolderName(handle.name);
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return;
      setFolderError((e as Error)?.message || 'Não foi possível usar esta pasta.');
    }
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
          {/* Sem a chave do PC a mensagem iria sem ela e a licença não poderia ser emitida. */}
          <Button variant="ghost" disabled={!machineKey} onClick={() => openWhatsapp('comprar', machineKey)}>Comprar licença</Button>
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
          <Button disabled={!name.trim()} onClick={() => setStep('pasta')}>Continuar</Button>
        </div>
      )}
      {step === 'pasta' && (
        <div className="space-y-3">
          <p className="text-base font-medium">Escolha a pasta de trabalho</p>
          <p className="text-sm text-gray-600">
            É a pasta que os computadores da equipe compartilham: uma pasta na rede ou a pasta do Google Drive para computador.
            {role === 'gerente' ? ' Como gerente, você prepara a pasta na primeira vez.' : ' A pasta precisa já ter sido preparada pelo gerente.'}
          </p>
          {role === 'gerente' && (
            <>
              <label htmlFor="aa-company" className="block text-sm font-medium">Nome da empresa</label>
              <input id="aa-company" className="w-full rounded-md border border-gray-300 p-2 text-sm" value={company} onChange={(e) => setCompany(e.target.value)} />
            </>
          )}
          <Button disabled={role === 'gerente' && !company.trim()} onClick={chooseFolder}>Escolher pasta</Button>
          {folderName && <p className="text-sm text-green-700">{folderInfo ? 'Pasta existente conectada' + folderInfo : 'Pasta pronta: ' + folderName}</p>}
          {folderError && <p role="alert" className="text-sm text-red-700">{folderError}</p>}
          <div className="flex gap-2">
            <Button disabled={!folderName} onClick={() => setStep('termos')}>Continuar</Button>
            <Button variant="ghost" onClick={() => setStep('termos')}>Escolher depois</Button>
          </div>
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
