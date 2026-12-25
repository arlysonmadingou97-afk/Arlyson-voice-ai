import { ArrowRight } from 'lucide-react';
import {
  VOICE_PROFILES,
  VOICE_STYLES,
  type VoiceId,
  type VoiceStyleId,
} from '../lib/voiceConfig';

interface VoicesCatalogViewProps {
  activeVoiceId: VoiceId;
  activeStyleId: VoiceStyleId;
  onSelectVoice: (voiceId: VoiceId, styleId?: VoiceStyleId) => void;
}

export function VoicesCatalogView({
  activeVoiceId,
  activeStyleId,
  onSelectVoice,
}: VoicesCatalogViewProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Catalogue des voix et styles
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#a1a1b5] leading-relaxed">
          Toutes les voix d’ARLYSON VOICE AI sont accessibles gratuitement, en français,
          anglais, espagnol, allemand, italien et portugais. Choisissez le profil idéal
          pour votre texte.
        </p>
      </div>

      {/* Voix disponibles */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-white mb-5">
          Voix naturelles disponibles
        </h2>

        <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {VOICE_PROFILES.map((voice) => {
            const isActive = voice.id === activeVoiceId;
            return (
              <div
                key={voice.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6"
              >
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h3 className="font-display text-lg font-semibold text-white">
                      {voice.displayName}
                    </h3>
                    <span className="text-xs text-[#a1a1b5]">
                      {voice.gender === 'femme' ? 'Voix féminine' : 'Voix masculine'}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {voice.pitchTag}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {voice.register}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#b4b4c6] leading-relaxed">
                    {voice.description}
                  </p>
                  <p className="mt-1.5 text-xs text-[#8f8fa8]">
                    Recommandée pour : {voice.idealFor}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectVoice(voice.id)}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-violet-600 text-white hover:bg-violet-500'
                      : 'border border-white/12 bg-white/[0.03] text-white hover:border-violet-400/60 hover:bg-violet-500/15'
                  }`}
                >
                  <span>{isActive ? 'Sélectionnée' : 'Utiliser dans le studio'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Styles vocaux */}
      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold text-white mb-5">
          Styles d’interprétation
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VOICE_STYLES.map((style) => {
            const isActive = style.id === activeStyleId;
            return (
              <div
                key={style.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  isActive
                    ? 'border-violet-400/65 bg-violet-500/[0.08]'
                    : 'border-white/[0.08] bg-[#0d0d16]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {style.label}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-[#9494ad]">
                      ~{style.wordsPerMinute} mots/min
                    </span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[#a5a5bc] leading-relaxed">
                    {style.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectVoice(activeVoiceId, style.id)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-violet-200 transition-colors cursor-pointer"
                >
                  <span>Essayer ce style</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
