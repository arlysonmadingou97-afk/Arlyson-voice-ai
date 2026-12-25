import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PWAInstallButton } from './PWAInstallButton';

export type AppRoute = 'studio' | 'voix' | 'historique' | 'telecharger' | 'a-propos';

interface HeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  historyCount: number;
  onStartNew: () => void;
}

const NAV_ITEMS: { id: AppRoute; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'voix', label: 'Voix' },
  { id: 'historique', label: 'Historique' },
  { id: 'telecharger', label: 'Télécharger' },
  { id: 'a-propos', label: 'À propos' },
];

export function Header({
  activeRoute,
  onNavigate,
  historyCount,
  onStartNew,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#06060b]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('studio')}
          className="font-display text-[17px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-violet-200 transition-colors"
        >
          ARLYSON VOICE AI
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[#a1a1b5] hover:text-white'
                }`}
              >
                <span>
                  {item.label}
                  {item.id === 'historique' && historyCount > 0 ? (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-violet-300">
                      {historyCount}
                    </span>
                  ) : null}
                </span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-violet-400"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartNew();
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_24px_rgba(124,58,237,0.3)]"
          >
            Créer une voix
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white hover:bg-white/5 transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="md:hidden border-t border-white/[0.07] bg-[#0a0a12] px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
            {NAV_ITEMS.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-violet-500/15 text-white'
                      : 'text-[#b4b4c6] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'historique' && historyCount > 0 ? (
                    <span className="font-mono text-xs tabular-nums text-violet-300">
                      {historyCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartNew();
              }}
              className="mt-3 w-full rounded-lg bg-violet-600 px-4 py-3 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer"
            >
              Créer une voix
            </button>
            <div className="mt-2">
              <PWAInstallButton variant="menu" />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
