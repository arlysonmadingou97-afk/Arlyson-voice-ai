import { RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import {
  apiUrl,
  APP_VERSION,
  type AppReleaseInfo,
} from '../lib/appVersion';

interface UpdateNotifierProps {
  onOpenDownloads: () => void;
}

export function UpdateNotifier({ onOpenDownloads }: UpdateNotifierProps) {
  const [releaseUpdate, setReleaseUpdate] = useState<AppReleaseInfo | null>(null);
  const [dismissedRelease, setDismissedRelease] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Check for new versions every 30 minutes automatically
      setInterval(() => {
        registration.update().catch(() => {
          // Ignore offline update checks
        });
      }, 30 * 60 * 1000);
    },
    onRegisterError() {
      // Fail gracefully inside restricted preview iframes
    },
  });

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/app-release'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AppReleaseInfo | null) => {
        if (active && data?.updateAvailable) {
          setReleaseUpdate(data);
        }
      })
      .catch(() => {
        // Offline or unreachable — skip silently
      });
    return () => {
      active = false;
    };
  }, []);

  const showSwUpdate = needRefresh;
  const showServerUpdate = !showSwUpdate && releaseUpdate && !dismissedRelease;

  if (!showSwUpdate && !showServerUpdate) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-2xl border border-violet-400/35 bg-[#11101d]/95 p-4 shadow-[0_20px_60px_-15px_rgba(124,58,237,0.5)] backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold text-white">
            Nouvelle version disponible
          </p>
          <p className="mt-1 text-xs text-[#b4b4c8] leading-relaxed">
            {showSwUpdate
              ? 'Une mise à jour d’ARLYSON VOICE AI est prête. Rechargez pour profiter des dernières améliorations.'
              : `La version ${releaseUpdate?.latestVersion} est disponible (version actuelle : ${APP_VERSION}).`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showSwUpdate) {
              setNeedRefresh(false);
            } else {
              setDismissedRelease(true);
            }
          }}
          aria-label="Fermer la notification de mise à jour"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#9e9eb6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (showSwUpdate) {
              updateServiceWorker(true);
            } else {
              setDismissedRelease(true);
              onOpenDownloads();
            }
          }}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{showSwUpdate ? 'Mettre à jour maintenant' : 'Voir la mise à jour'}</span>
        </button>
      </div>
    </div>
  );
}
