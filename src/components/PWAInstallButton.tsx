import {
  CheckCircle2,
  Download,
  ExternalLink,
  Monitor,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'card' | 'menu' | 'footer';
  label?: string;
}

export function PWAInstallButton({
  variant = 'hero',
  label = 'Télécharger l’application',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installDone, setInstallDone] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  // Hide when already running as an installed standalone app
  if (isInstalled && !installDone) {
    return null;
  }

  const handleClick = async () => {
    // True direct 1-click installation whenever the browser exposes beforeinstallprompt
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        setInstallDone(true);
        return;
      }
      if (outcome === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }

    // Fallback guide strictly for browsers that block automatic installation (iOS Safari, embedded previews, Firefox)
    setShowGuide(true);
  };

  if (installDone) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-violet-200">
        <CheckCircle2 className="h-4 w-4 text-violet-400" />
        <span>Application installée</span>
      </span>
    );
  }

  const buttonClassName =
    variant === 'hero'
      ? 'inline-flex items-center justify-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/[0.12] px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:border-violet-400/80 hover:bg-violet-500/[0.22] transition-colors cursor-pointer whitespace-nowrap'
      : variant === 'card'
        ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#06060b] hover:bg-violet-100 transition-colors cursor-pointer whitespace-nowrap'
        : variant === 'menu'
          ? 'flex w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.09] transition-colors cursor-pointer whitespace-nowrap'
          : 'inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200 transition-colors cursor-pointer whitespace-nowrap';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClassName}>
        <Download className={variant === 'footer' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        <span>{label}</span>
      </button>

      {showGuide ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-violet-400/25 bg-[#0e0e18] p-6 shadow-[0_24px_70px_-20px_rgba(124,58,237,0.45)] text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="install-guide-title"
                  className="font-display text-lg font-semibold text-white"
                >
                  Installer ARLYSON VOICE AI
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#a5a5bc]">
                  {isInIframe
                    ? 'Ouvrez l’application dans un onglet du navigateur pour lancer l’installation directe en 1 clic.'
                    : 'Votre navigateur ne déclenche pas l’installation automatique depuis cette fenêtre. Suivez ces étapes rapides :'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a1a1b5] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInIframe ? (
              <a
                href={typeof window !== 'undefined' ? window.location.href : '/'}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#06060b] hover:bg-violet-100 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Ouvrir pour installer en 1 clic</span>
              </a>
            ) : null}

            <div className="mt-4 space-y-3 text-xs sm:text-sm text-[#d4d4e4]">
              <div
                className={`rounded-xl border p-4 ${
                  isIOS
                    ? 'border-violet-400/50 bg-violet-500/[0.1]'
                    : 'border-white/[0.08] bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center gap-2 font-display font-semibold text-white">
                  <Share2 className="h-4 w-4 text-violet-300" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <ol className="mt-2 space-y-1 pl-4 list-decimal text-[#b9b9ce]">
                  <li>
                    Appuyez sur <strong className="text-white">Partager</strong>.
                  </li>
                  <li>
                    Touchez{' '}
                    <strong className="text-white">Sur l’écran d’accueil</strong>.
                  </li>
                  <li>
                    Appuyez sur <strong className="text-white">Ajouter</strong>.
                  </li>
                </ol>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  !isIOS
                    ? 'border-violet-400/50 bg-violet-500/[0.1]'
                    : 'border-white/[0.08] bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center gap-2 font-display font-semibold text-white">
                  {isIOS ? (
                    <Smartphone className="h-4 w-4 text-violet-300" />
                  ) : (
                    <Monitor className="h-4 w-4 text-violet-300" />
                  )}
                  <span>Android, PC et Mac (Chrome / Edge)</span>
                </div>
                <ol className="mt-2 space-y-1 pl-4 list-decimal text-[#b9b9ce]">
                  <li>
                    Cliquez sur l’icône{' '}
                    <strong className="text-white">Installer</strong> dans la barre
                    d’adresse (ou le menu du navigateur).
                  </li>
                  <li>
                    Confirmez pour ajouter{' '}
                    <strong className="text-white">ArlysonVoice</strong> à votre
                    appareil.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
