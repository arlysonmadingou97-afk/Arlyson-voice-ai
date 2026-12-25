import { PWAInstallButton } from './PWAInstallButton';

interface AboutViewProps {
  onGoToStudio: () => void;
}

export function AboutView({ onGoToStudio }: AboutViewProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          À propos d’ARLYSON VOICE AI
        </h1>
        <p className="mt-4 text-base text-[#b4b4c6] leading-relaxed">
          ARLYSON VOICE AI est un studio web dédié exclusivement à la synthèse vocale
          naturelle. Notre objectif est simple : permettre à chacun de donner une voix
          humaine claire, fluide et réaliste à ses textes, sans barrière technique ni
          abonnement obligatoire.
        </p>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2 border-t border-white/[0.08] pt-10">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            01. Accès entièrement gratuit
          </h2>
          <p className="mt-2 text-sm text-[#a5a5bc] leading-relaxed">
            Aucun paiement, aucun système de crédits et aucune fonctionnalité verrouillée.
            Vous pouvez écrire votre texte, choisir la voix, la langue et le style vocal,
            écouter le rendu et télécharger votre fichier MP3 immédiatement.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            02. Durée jusqu’à 1 minute 20
          </h2>
          <p className="mt-2 text-sm text-[#a5a5bc] leading-relaxed">
            Chaque génération peut aller jusqu’à 80 secondes afin de garantir une intonation
            stable et rapide. Si votre script est plus long, l’outil de découpage automatique
            le sépare proprement à la fin des phrases.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            03. Confidentialité et sécurité
          </h2>
          <p className="mt-2 text-sm text-[#a5a5bc] leading-relaxed">
            Les appels de synthèse vocale passent exclusivement par le serveur sécurisé.
            Vos textes ne sont pas conservés sur le serveur, et l’historique audio reste
            stocké localement dans votre propre navigateur.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            04. Conseils pour une voix encore plus réaliste
          </h2>
          <p className="mt-2 text-sm text-[#a5a5bc] leading-relaxed">
            Utilisez la ponctuation naturelle : les virgules créent de courtes respirations,
            les points marquent une pause posée et les phrases courtes donnent un rythme
            particulièrement naturel.
          </p>
        </div>
      </div>

      {/* Installable app section */}
      <div className="mt-12 rounded-2xl border border-violet-400/25 bg-[#0e0e18] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Installer sur votre appareil
          </h2>
          <p className="mt-1 text-sm text-[#a5a5bc]">
            Téléchargez l’application directement sur Android, iPhone, tablette ou
            ordinateur pour l’ouvrir en plein écran depuis votre écran d’accueil.
          </p>
        </div>
        <div className="shrink-0">
          <PWAInstallButton variant="card" />
        </div>
      </div>

      <div className="mt-10 border-t border-white/[0.08] pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#a1a1b5]">
          Prêt à transformer votre prochain texte en audio MP3 ?
        </p>
        <button
          type="button"
          onClick={onGoToStudio}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
        >
          Accéder au studio
        </button>
      </div>
    </div>
  );
}
