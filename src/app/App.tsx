import { useEffect, useState, type ReactNode } from 'react';
import type { AppPage } from '../shared/messages';
import { Backup } from './pages/Backup';
import { Config } from './pages/Config';
import { Dashboard } from './pages/Dashboard';
import { Distribuicao } from './pages/Distribuicao';
import { Fluxos } from './pages/Fluxos';
import { Followup } from './pages/Followup';
import { Licenca } from './pages/Licenca';
import { Onboarding } from './pages/Onboarding';
import { Vendedores } from './pages/Vendedores';

export const APP_PAGES: AppPage[] = ['inicio', 'licenca', 'fluxos', 'dashboard', 'vendedores', 'distribuicao', 'config', 'backup', 'followup'];

export function pageFromHash(hash: string): AppPage {
  const p = hash.replace(/^#\/?/, '') as AppPage;
  return APP_PAGES.includes(p) ? p : 'inicio';
}

/** Só o gerente chega a estas páginas: a decisão vem do papel guardado neste PC. */
function GerenteOnly({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<string | null | undefined>(undefined);
  useEffect(() => { chrome.storage.local.get('role').then((s) => setRole((s.role as string | undefined) ?? null)); }, []);
  if (role === undefined) return null;
  if (role !== 'gerente') return <main role="alert" className="p-6 text-center text-sm text-gray-600">Esta página é só para o gerente.</main>;
  return <>{children}</>;
}

export function App() {
  const [page, setPage] = useState<AppPage>(() => pageFromHash(location.hash));
  useEffect(() => {
    const on = () => setPage(pageFromHash(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  if (page === 'inicio') return <Onboarding />;
  if (page === 'config') return <Config />;
  if (page === 'backup') return <Backup />;
  if (page === 'licenca') return <Licenca />;
  if (page === 'fluxos') return <Fluxos />;
  if (page === 'dashboard') return <Dashboard />;
  if (page === 'followup') return <Followup />;
  if (page === 'vendedores') return <GerenteOnly><Vendedores /></GerenteOnly>;
  if (page === 'distribuicao') return <GerenteOnly><Distribuicao /></GerenteOnly>;
  return <main className="p-6 text-center text-sm text-gray-500">Em breve</main>;
}
