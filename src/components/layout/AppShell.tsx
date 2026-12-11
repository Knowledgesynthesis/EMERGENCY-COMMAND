import { Suspense, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, Calculator, FlaskConical, Home, Moon, Stethoscope, Sun, Timer } from 'lucide-react';
import { modules } from '@/content/modules';
import { moduleIcon } from '@/components/learn/icons';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/', label: 'Path', icon: Home },
  { to: '/lab', label: 'Lab', icon: FlaskConical },
  { to: '/cases', label: 'Cases', icon: Stethoscope },
  { to: '/drill', label: 'Drill', icon: Timer },
  { to: '/doses', label: 'Doses', icon: Calculator },
];

export function AppShell() {
  const theme = useStore((s) => s.theme);
  const toggle = useStore((s) => s.toggleTheme);
  const visited = useStore((s) => s.visited);
  const { pathname } = useLocation();

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
          <NavLink to="/" className="flex items-center gap-2 font-bold">
            <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden><rect width="32" height="32" rx="7" fill="#0f172a" /><path d="M3 17h6l2-5 4 11 3-14 3 8h8" fill="none" stroke="#ef4444" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" /></svg>
            <span>Emergency Command</span>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium', isActive ? 'bg-accent' : 'text-muted-foreground hover:text-foreground')}>
                <n.icon className="h-4 w-4" />{n.label}
              </NavLink>
            ))}
          </nav>
          <button onClick={toggle} aria-label="Toggle theme" className="ml-auto rounded-lg p-2 hover:bg-accent md:ml-0">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-24 pt-5 md:pb-10">
        <aside className="sticky top-20 hidden h-[calc(100vh-6rem)] w-56 shrink-0 overflow-y-auto lg:block">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> Modules</div>
          <div className="space-y-0.5">
            {modules.map((m, i) => {
              const Icon = moduleIcon[m.icon];
              return (
                <NavLink key={m.id} to={`/learn/${m.id}`} className={({ isActive }) => cn('flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm', isActive ? 'bg-accent font-medium' : 'text-muted-foreground hover:text-foreground')}>
                  <span className="kbd-num w-4 text-xs opacity-60">{i + 1}</span>
                  <Icon className="h-4 w-4" />
                  <span className="flex-1 truncate">{m.short}</span>
                  {visited[m.id] && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                </NavLink>
              );
            })}
          </div>
          <NavLink to="/sources" className="mt-4 block px-2 text-xs text-muted-foreground hover:text-foreground">Sources and method</NavLink>
        </aside>
        <main className="min-w-0 flex-1">
          <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
            <Outlet />
          </Suspense>
          <footer className="mt-10 border-t pt-4 text-xs text-muted-foreground">
            For clinician education. Check doses against local protocols. · <NavLink to="/sources" className="underline">Sources</NavLink>
          </footer>
        </main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 backdrop-blur md:hidden">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 py-2 text-[11px]', isActive ? 'text-primary' : 'text-muted-foreground')}>
            <n.icon className="h-5 w-5" />{n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
