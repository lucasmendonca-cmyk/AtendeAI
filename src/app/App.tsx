import { useEffect, useState, type ReactNode } from 'react';
import type { AppPage } from '../shared/messages';
import { Icon, type IconName } from '../ui/icons';
import { Backup } from './pages/Backup';
import { Config } from './pages/Config';
import { Dashboard } from './pages/Dashboard';
import { Distribuicao } from './pages/Distribuicao';
import { Fluxos } from './pages/Fluxos';
import { Followup } from './pages/Followup';
import { Funil } from './pages/Funil';
import { Licenca } from './pages/Licenca';
import { Onboarding } from './pages/Onboarding';
import { Vendedores } from './pages/Vendedores';

export const APP_PAGES: AppPage[] = ['inicio', 'licenca', 'fluxos', 'funil', 'dashboard', 'vendedores', 'distribuicao', 'config', 'backup', 'followup'];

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

type MenuItem = [AppPage, string, IconName];
const MENU: Record<'gerente' | 'vendedor', MenuItem[]> = {
  gerente: [
    ['inicio', 'Início', 'home'], ['licenca', 'Licença', 'key'], ['fluxos', 'Fluxos', 'flow'], ['funil', 'Funil', 'funnel'],
    ['vendedores', 'Vendedores', 'users'], ['distribuicao', 'Distribuição', 'shuffle'], ['followup', 'Follow-up', 'repeat'],
    ['dashboard', 'Dashboard', 'chart'], ['config', 'Configurações', 'gear'], ['backup', 'Backup', 'archive'],
  ],
  vendedor: [['licenca', 'Licença', 'key'], ['followup', 'Follow-up', 'repeat'], ['dashboard', 'Dashboard', 'chart'], ['config', 'Configurações', 'gear'], ['backup', 'Backup', 'archive']],
};

/** Menu lateral recolhido ou não: lembrado neste PC (localStorage pode estar bloqueado; aí só não lembra). */
export const SIDEBAR_KEY = 'atendeai:menuRecolhido';
function readCollapsed(): boolean {
  try { return localStorage.getItem(SIDEBAR_KEY) === '1'; } catch { return false; }
}
function writeCollapsed(v: boolean): void {
  try { localStorage.setItem(SIDEBAR_KEY, v ? '1' : '0'); } catch { /* sem localStorage: vale só nesta aba */ }
}

/** Menu lateral esquerdo retrátil: as páginas mudam conforme o papel guardado neste PC (sem papel ainda, só o início). */
export function Menu({ page }: { page: AppPage }) {
  const [role, setRole] = useState<string | null | undefined>(undefined);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  useEffect(() => { chrome.storage.local.get('role').then((s) => setRole((s.role as string | undefined) ?? null)); }, []);
  if (role === undefined) return null;
  const items = role === 'gerente' || role === 'vendedor' ? MENU[role] : MENU.gerente.slice(0, 1);
  const toggle = () => { const next = !collapsed; setCollapsed(next); writeCollapsed(next); };
  return (
    <nav aria-label="Menu" className={`sticky top-0 flex h-screen shrink-0 flex-col bg-primary py-3 text-sm text-white ${collapsed ? 'w-14' : 'w-52'}`}>
      <div className={`mb-3 flex items-center px-3 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && <strong className="text-base">AtendeAI</strong>}
        <button type="button" onClick={toggle} aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'} title={collapsed ? 'Expandir menu' : 'Recolher menu'}
          className="rounded-md p-1 hover:bg-white/20">
          <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} />
        </button>
      </div>
      <ul className="flex flex-1 flex-col gap-1 overflow-y-auto px-2">
        {items.map(([id, label, icon]) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === page ? 'page' : undefined} title={label}
              className={`flex items-center gap-3 rounded-md px-2 py-2 ${collapsed ? 'justify-center' : ''} ${id === page ? 'bg-white font-semibold text-primary' : 'hover:bg-white/20'}`}>
              <Icon name={icon} />
              <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Página com o menu lateral à esquerda e o conteúdo ao lado. */
export function Shell({ page, children }: { page: AppPage; children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Menu page={page} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function Body({ page }: { page: AppPage }) {
  if (page === 'inicio') return <Onboarding />;
  if (page === 'config') return <Config />;
  if (page === 'backup') return <Backup />;
  if (page === 'licenca') return <Licenca />;
  if (page === 'fluxos') return <GerenteOnly><Fluxos /></GerenteOnly>;
  if (page === 'dashboard') return <Dashboard />;
  if (page === 'followup') return <Followup />;
  if (page === 'vendedores') return <GerenteOnly><Vendedores /></GerenteOnly>;
  if (page === 'distribuicao') return <GerenteOnly><Distribuicao /></GerenteOnly>;
  if (page === 'funil') return <GerenteOnly><Funil /></GerenteOnly>;
  return <main className="p-6 text-center text-sm text-gray-500">Em breve</main>;
}

export function App() {
  const [page, setPage] = useState<AppPage>(() => pageFromHash(location.hash));
  useEffect(() => {
    const on = () => setPage(pageFromHash(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return <Shell page={page}><Body page={page} /></Shell>;
}
