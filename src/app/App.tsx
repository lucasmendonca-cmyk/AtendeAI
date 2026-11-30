import { useEffect, useState } from 'react';
import type { AppPage } from '../shared/messages';
import { Fluxos } from './pages/Fluxos';
import { Licenca } from './pages/Licenca';
import { Onboarding } from './pages/Onboarding';

export const APP_PAGES: AppPage[] = ['inicio', 'licenca', 'fluxos', 'dashboard', 'vendedores', 'config', 'backup', 'followup'];

export function pageFromHash(hash: string): AppPage {
  const p = hash.replace(/^#\/?/, '') as AppPage;
  return APP_PAGES.includes(p) ? p : 'inicio';
}

export function App() {
  const [page, setPage] = useState<AppPage>(() => pageFromHash(location.hash));
  useEffect(() => {
    const on = () => setPage(pageFromHash(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  if (page === 'inicio') return <Onboarding />;
  if (page === 'licenca') return <Licenca />;
  if (page === 'fluxos') return <Fluxos />;
  return <main className="p-6 text-center text-sm text-gray-500">Em breve</main>;
}
