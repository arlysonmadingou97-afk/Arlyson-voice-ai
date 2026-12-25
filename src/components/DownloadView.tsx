import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  apiUrl,
  APP_VERSION,
  isSafeHttpsUrl,
  type AppReleaseInfo,
} from '../lib/appVersion';
import { PWAInstallButton } from './PWAInstallButton';

interface DownloadViewProps {
  onGoToStudio: () => void;
}

export function DownloadView({ onGoToStudio }: DownloadViewProps) {
  const [release, setRelease] = useState<AppReleaseInfo | null>(null);
  const [copiedSha, setCopiedSha] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/app-release'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AppReleaseInfo | null) => {
        if (active && data) setRelease(data);
      })
      .catch(() => {
        // Offline fallback — keep default local version info
      });
    return () => {
      active = false;
    };
  }, []);

  const version = release?.latestVersion || APP_VERSION;
  const apkUrl = isSafeHttpsUrl(release?.androidApkUrl)
    ? release!.androidApkUrl!
    : null;
  const playStoreUrl = isSafeHttpsUrl(release?.playStoreUrl)
    ? release!.playStoreUrl!
    : null;
  const appStoreUrl = isSafeHttpsUrl(release?.appStoreUrl)
    ? release!.appStoreUrl!
    : null;

  const handleCopySha = async () => {
    if (!release?.androidApkSha256) return;
    try {
      await navigator.clipboard.writeText(release.androidApkSha256);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header with official app icon */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-10 border-b border-white/[0.08]">
        <img
          src="/pwa-192x192.png"
          alt="Icône officielle ARLYSON VOICE AI"
          width={84}
          height={84}
          className="h-[84px] w-[84px] rounded-[20px] shrink-0 shadow-[0_0_40px_rgba(124,58,237,0.38)]"
        />

        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Télécharger ARLYSON VOICE AI
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#a8a8be] leading-relaxed max-w-2xl">
            Installez l’application gratuitement sur votre téléphone Android, iPhone,
            tablette ou ordinateur Windows et Mac pour y accéder en plein écran depuis
            votre écran d’accueil.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9494ad] font-mono tabular-nums">
            <span>Version {version}</span>
            <span aria-hidden="true">·</span>
            <span>100 % gratuit</span>
            <span aria-hidden="true">·</span>
            <span>Mises à jour automatiques</span>
          </div>
        </div>
      </div>

      {/* Platform cards */}
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {/* Android */}
        <section className="flex flex-col justify-between rounded-2xl border border-violet-400/30 bg-[#0d0d17] p-6">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <Smartphone className="h-5 w-5 text-violet-300" />
              <h2 className="font-display text-lg font-semibold">Android</h2>
            </div>
            <p className="mt-1 text-xs text-[#9e9eb4]">
              Installation directe PWA et projet APK natif prêt
            </p>
            <p className="mt-4 text-sm text-[#c5c5d8] leading-relaxed">
              Installez ARLYSON VOICE AI immédiatement depuis Chrome sans passer par le
              Play Store, ou utilisez le fichier APK sécurisé dès qu’il est publié.
            </p>

            <div className="mt-5 space-y-2.5">
              <PWAInstallButton
                variant="card"
                label="Installer sur Android"
              />

              {apkUrl ? (
                <a
                  href={apkUrl}
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/45 bg-violet-500/[0.12] px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500/[0.22] transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Télécharger le fichier APK</span>
                </a>
              ) : null}

              {playStoreUrl ? (
                <a
                  href={playStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-xs font-medium text-[#d4d4e4] hover:bg-white/[0.06] transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Ouvrir sur Google Play</span>
                </a>
              ) : null}
            </div>

            {release?.androidApkSha256 ? (
              <div className="mt-4 rounded-lg border border-white/[0.08] bg-black/30 p-3">
                <div className="flex items-center justify-between gap-2 text-xs text-[#a1a1b5]">
                  <span>Empreinte SHA-256</span>
                  <button
                    type="button"
                    onClick={handleCopySha}
                    className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200 cursor-pointer"
                  >
                    {copiedSha ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-1 break-all font-mono text-[11px] text-[#c9c9dc]">
                  {release.androidApkSha256}
                </p>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#8f8fa8] leading-relaxed">
                Le projet Android natif (Capacitor / Gradle) et le script de génération
                APK automatique sont inclus dans le dépôt source.
              </p>
            )}
          </div>
        </section>

        {/* iPhone / iPad */}
        <section className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0d0d17] p-6">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <Smartphone className="h-5 w-5 text-violet-300" />
              <h2 className="font-display text-lg font-semibold">iPhone et iPad</h2>
            </div>
            <p className="mt-1 text-xs text-[#9e9eb4]">
              Safari & projet Xcode App Store configuré
            </p>
            <p className="mt-4 text-sm text-[#c5c5d8] leading-relaxed">
              Sur iOS, l’application s’ajoute gratuitement sur l’écran d’accueil avec
              l’icône officielle ARLYSON VOICE AI et le mode plein écran.
            </p>

            <ol className="mt-4 space-y-1.5 pl-4 list-decimal text-xs sm:text-sm text-[#b4b4c8]">
              <li>Ouvrez ce site dans <strong className="text-white">Safari</strong>.</li>
              <li>Appuyez sur le bouton <strong className="text-white">Partager</strong>.</li>
              <li>
                Choisissez <strong className="text-white">Sur l’écran d’accueil</strong>.
              </li>
            </ol>

            {appStoreUrl ? (
              <a
                href={appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08] transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Ouvrir sur l’App Store</span>
              </a>
            ) : (
              <p className="mt-5 text-xs text-[#8f8fa8] leading-relaxed">
                Le projet natif iOS (Capacitor / Xcode) est déjà généré pour une
                publication ultérieure sur l’Apple App Store.
              </p>
            )}
          </div>
        </section>

        {/* Windows & Mac */}
        <section className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0d0d17] p-6">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <Monitor className="h-5 w-5 text-violet-300" />
              <h2 className="font-display text-lg font-semibold">Windows et Mac</h2>
            </div>
            <p className="mt-1 text-xs text-[#9e9eb4]">
              Application bureau via Chrome ou Edge
            </p>
            <p className="mt-4 text-sm text-[#c5c5d8] leading-relaxed">
              Installez ARLYSON VOICE AI comme une véritable application de bureau dans
              sa propre fenêtre, accessible depuis le menu Démarrer ou le Dock.
            </p>

            <div className="mt-5">
              <PWAInstallButton
                variant="hero"
                label="Installer sur ordinateur"
              />
            </div>

            <p className="mt-4 text-xs text-[#8f8fa8] leading-relaxed">
              Compatible Windows 10/11, macOS, Linux et ChromeOS. L’application se met à
              jour automatiquement dès qu’une nouvelle version est publiée.
            </p>
          </div>
        </section>
      </div>

      {/* Security & Updates summary */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 border-t border-white/[0.08] pt-8">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-violet-300 mt-0.5" />
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Téléchargements sécurisés et données protégées
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#a1a1b5] leading-relaxed">
              Les liens de téléchargement sont strictement vérifiés en HTTPS avec
              empreinte SHA-256 pour l’APK Android. Aucune clé secrète n’est incluse
              dans l’application installée et votre historique vocal reste stocké
              uniquement sur votre appareil.
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Nouveautés de la version {version}
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#a1a1b5]">
            {(release?.releaseNotes ?? [
              'Application installable (PWA) sur Android, iPhone, tablette, Windows et Mac',
              'Icône officielle haute définition et écran de démarrage élégant',
              'Détection automatique des nouvelles versions avec mise à jour en 1 clic',
              'Configuration native Android (APK) et iOS (App Store) prête à compiler',
            ]).map((note, idx) => (
              <li key={idx}>— {note}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 border-t border-white/[0.08] pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#a1a1b5]">
          Vous pouvez utiliser ARLYSON VOICE AI immédiatement depuis votre navigateur.
        </p>
        <button
          type="button"
          onClick={onGoToStudio}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
        >
          Retour au studio
        </button>
      </div>
    </div>
  );
}
