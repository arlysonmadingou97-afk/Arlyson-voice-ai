import {
  AlertCircle,
  Check,
  Mic2,
  Scissors,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GeneratedAudioResult } from '../lib/ttsClient';
import {
  countWords,
  estimateSpeechDurationSeconds,
  formatDuration,
  MAX_CHARACTERS,
  MAX_DURATION_SECONDS,
  QUICK_TEMPLATES,
  splitTextIntoSegments,
  SUPPORTED_LANGUAGES,
  VOICE_PROFILES,
  VOICE_STYLES,
  type LanguageCode,
  type VoiceGender,
  type VoiceId,
  type VoiceStyleId,
} from '../lib/voiceConfig';
import { AudioPlayer } from './AudioPlayer';
import { PWAInstallButton } from './PWAInstallButton';

interface StudioViewProps {
  text: string;
  onTextChange: (value: string) => void;
  voiceId: VoiceId;
  onVoiceChange: (voiceId: VoiceId) => void;
  languageCode: LanguageCode;
  onLanguageChange: (languageCode: LanguageCode) => void;
  styleId: VoiceStyleId;
  onStyleChange: (styleId: VoiceStyleId) => void;
  isGenerating: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onGenerate: () => void;
  onCancelGenerate: () => void;
  result: GeneratedAudioResult | null;
  onRestart: () => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function StudioView({
  text,
  onTextChange,
  voiceId,
  onVoiceChange,
  languageCode,
  onLanguageChange,
  styleId,
  onStyleChange,
  isGenerating,
  errorMessage,
  onClearError,
  onGenerate,
  onCancelGenerate,
  result,
  onRestart,
  textareaRef,
}: StudioViewProps) {
  const [genderFilter, setGenderFilter] = useState<'toutes' | VoiceGender>('toutes');
  const [splitSegments, setSplitSegments] = useState<string[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const playerSectionRef = useRef<HTMLDivElement | null>(null);

  const wordCount = useMemo(() => countWords(text), [text]);
  const charCount = text.length;
  const estimatedSeconds = useMemo(
    () => estimateSpeechDurationSeconds(text, styleId, languageCode),
    [text, styleId, languageCode],
  );

  const isOverDuration = estimatedSeconds > MAX_DURATION_SECONDS;
  const isOverChars = charCount > MAX_CHARACTERS;
  const isTooLong = isOverDuration || isOverChars;
  const isEmpty = text.trim().length === 0;
  const durationRatio = Math.min(1, estimatedSeconds / MAX_DURATION_SECONDS);

  const filteredVoices = useMemo(() => {
    if (genderFilter === 'toutes') return VOICE_PROFILES;
    return VOICE_PROFILES.filter((voice) => voice.gender === genderFilter);
  }, [genderFilter]);

  const activeVoice = VOICE_PROFILES.find((v) => v.id === voiceId) ?? VOICE_PROFILES[0];
  const activeStyle = VOICE_STYLES.find((s) => s.id === styleId) ?? VOICE_STYLES[0];
  const activeLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === languageCode) ?? SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSeconds(0);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - start) / 1000));
    }, 250);
    return () => clearInterval(timer);
  }, [isGenerating]);

  // Smooth scroll to player when a fresh audio clip arrives
  useEffect(() => {
    if (result && playerSectionRef.current) {
      playerSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [result]);

  // Clear stale split suggestions when text becomes short again
  useEffect(() => {
    if (!isTooLong && splitSegments.length > 0) {
      setSplitSegments([]);
    }
  }, [isTooLong, splitSegments.length]);

  const handleSplitText = () => {
    const segments = splitTextIntoSegments(text, styleId, languageCode, 72);
    setSplitSegments(segments);
  };

  const handleLoadTemplate = (templateId: string) => {
    const tpl = QUICK_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    onTextChange(tpl.text);
    onVoiceChange(tpl.voiceId);
    onStyleChange(tpl.styleId);
    onLanguageChange(tpl.languageCode);
    onClearError();
    setSplitSegments([]);
    textareaRef.current?.focus();
  };

  const handleLanguageSelect = (nextCode: LanguageCode) => {
    const prevLang = SUPPORTED_LANGUAGES.find((l) => l.code === languageCode);
    const nextLang = SUPPORTED_LANGUAGES.find((l) => l.code === nextCode);
    onLanguageChange(nextCode);
    // If user still has empty text or the exact previous sample text, swap neatly
    if (nextLang && (!text.trim() || (prevLang && text.trim() === prevLang.sampleText.trim()))) {
      onTextChange(nextLang.sampleText);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 pb-20 pt-10 sm:pt-14">
      {/* Hero section */}
      <section className="text-center pb-10 sm:pb-12">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl md:text-[3.5rem] font-bold tracking-tight text-white leading-[1.08]">
            ARLYSON VOICE AI
          </h1>
          <p className="mt-4 font-display text-xl sm:text-2xl font-medium text-violet-200/95">
            « Donnez une voix humaine à vos textes. »
          </p>
          <p className="mt-4 text-sm sm:text-base text-[#a1a1b5] leading-relaxed max-w-xl mx-auto">
            Transformez vos textes en voix naturelles, fluides et expressives.
            Application entièrement gratuite, sans abonnement ni création de compte.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#9494ad]">
            <span>100 % gratuit</span>
            <span aria-hidden="true">·</span>
            <span>Voix masculines et féminines</span>
            <span aria-hidden="true">·</span>
            <span>Max 1 min 20 par audio</span>
            <span aria-hidden="true">·</span>
            <span>Export MP3</span>
          </div>
          <div className="mt-6 flex justify-center">
            <PWAInstallButton variant="hero" />
          </div>
        </div>
      </section>

      {/* Main Studio workflow — exact requested order 1 -> 6 */}
      <div className="space-y-10">
        {/* 1. Zone de texte */}
        <section aria-labelledby="step-text-heading">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <h2
                id="step-text-heading"
                className="font-display text-lg sm:text-xl font-semibold text-white"
              >
                1. Votre texte
              </h2>
              <p className="text-xs sm:text-sm text-[#9e9eb4]">
                Écrivez ou collez le texte à transformer en voix humaine.
              </p>
            </div>
            {text.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onTextChange('');
                  onClearError();
                  setSplitSegments([]);
                  textareaRef.current?.focus();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a1a1b5] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Effacer</span>
              </button>
            ) : null}
          </div>

          <div
            className={`rounded-2xl border bg-[#0d0d16] transition-colors ${
              isTooLong
                ? 'border-amber-400/60'
                : 'border-white/[0.1] focus-within:border-violet-400/70'
            }`}
          >
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => {
                onTextChange(e.target.value);
                if (errorMessage) onClearError();
              }}
              rows={7}
              placeholder="Saisissez ou collez votre texte ici… Par exemple : Bonjour et bienvenue. Nous sommes ravis de vous présenter notre nouveau projet."
              aria-label="Texte à convertir en voix"
              className="w-full resize-y min-h-[180px] max-h-[420px] rounded-t-2xl bg-transparent px-4 sm:px-6 pt-5 pb-3 text-[15px] sm:text-base leading-relaxed text-white placeholder:text-[#6e6e85] focus:outline-none"
            />

            {/* Footer bar: counters + 80s duration gauge */}
            <div className="border-t border-white/[0.06] px-4 sm:px-6 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 text-[#9e9eb4] font-mono tabular-nums">
                  <span>
                    {wordCount} {wordCount > 1 ? 'mots' : 'mot'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className={isOverChars ? 'text-amber-300' : ''}>
                    {charCount} / {MAX_CHARACTERS} car.
                  </span>
                </div>

                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span
                    className={
                      isOverDuration ? 'text-amber-300 font-medium' : 'text-[#c9c9dc]'
                    }
                  >
                    Durée estimée : {formatDuration(estimatedSeconds)}
                  </span>
                  <span className="text-[#7e7e96]">/ 01:20</span>
                </div>
              </div>

              {/* Clean progress bar */}
              <div
                className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
                role="progressbar"
                aria-label="Durée estimée par rapport à la limite de 80 secondes"
                aria-valuenow={Math.min(estimatedSeconds, MAX_DURATION_SECONDS)}
                aria-valuemin={0}
                aria-valuemax={MAX_DURATION_SECONDS}
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    isTooLong
                      ? 'bg-amber-400'
                      : durationRatio > 0.85
                        ? 'bg-violet-300'
                        : 'bg-violet-500'
                  }`}
                  style={{ width: `${Math.max(0, durationRatio * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Over-limit warning + automatic splitter */}
          {isTooLong ? (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] p-4 text-sm text-amber-100"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
                  <div>
                    <p className="font-medium text-amber-200">
                      Texte trop long pour une seule génération (max 1 min 20)
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm text-amber-100/85">
                      Veuillez raccourcir votre texte ou le diviser en plusieurs extraits
                      de moins de 80 secondes afin de préserver une qualité naturelle.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSplitText}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#171206] hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Diviser automatiquement</span>
                </button>
              </div>

              {splitSegments.length > 1 ? (
                <div className="mt-4 space-y-2 border-t border-amber-300/20 pt-3">
                  <p className="text-xs font-medium text-amber-200">
                    {splitSegments.length} extraits prêts à générer séparément :
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {splitSegments.map((segment, index) => {
                      const segDuration = estimateSpeechDurationSeconds(
                        segment,
                        styleId,
                        languageCode,
                      );
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            onTextChange(segment);
                            setSplitSegments([]);
                            onClearError();
                          }}
                          className="rounded-lg border border-amber-200/20 bg-black/30 p-3 text-left hover:border-amber-300/60 hover:bg-black/45 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-amber-200">
                            <span>Partie {index + 1}</span>
                            <span>~{formatDuration(segDuration)}</span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-white/80">
                            {segment}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Quick starter templates */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#8f8fa8] mr-1">Exemples rapides :</span>
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleLoadTemplate(tpl.id)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-[#c7c7da] hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {tpl.title}
              </button>
            ))}
          </div>
        </section>

        {/* 2. Sélection de la voix */}
        <section
          aria-labelledby="step-voice-heading"
          className="border-t border-white/[0.07] pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2
                id="step-voice-heading"
                className="font-display text-lg sm:text-xl font-semibold text-white"
              >
                2. Choisir la voix
              </h2>
              <p className="text-xs sm:text-sm text-[#9e9eb4]">
                Sélectionnez un timbre féminin ou masculin naturel.
              </p>
            </div>

            {/* Interactive gender filter segmented control */}
            <div
              role="group"
              aria-label="Filtrer par genre de voix"
              className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] p-1"
            >
              {(
                [
                  { id: 'toutes', label: 'Toutes' },
                  { id: 'femme', label: 'Femme' },
                  { id: 'homme', label: 'Homme' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setGenderFilter(option.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    genderFilter === option.id
                      ? 'bg-violet-600 text-white'
                      : 'text-[#a1a1b5] hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredVoices.map((voice) => {
              const selected = voice.id === voiceId;
              return (
                <button
                  key={voice.id}
                  type="button"
                  onClick={() => onVoiceChange(voice.id)}
                  aria-pressed={selected}
                  className={`group flex flex-col items-start rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-violet-400/80 bg-violet-500/[0.12] shadow-[0_0_24px_-8px_rgba(139,92,246,0.55)]'
                      : 'border-white/[0.08] bg-[#0e0e16] hover:border-white/20 hover:bg-[#13131f]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold text-white">
                      {voice.displayName}
                    </span>
                    <span className="text-xs text-[#a5a5bc]">
                      {voice.gender === 'femme' ? 'Femme' : 'Homme'}
                      {selected ? (
                        <Check className="inline-block ml-1.5 h-3.5 w-3.5 text-violet-300" />
                      ) : null}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-violet-200/90">
                    {voice.register}
                  </p>
                  <p className="mt-2 text-xs text-[#9e9eb4] leading-relaxed">
                    {voice.idealFor}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Sélection de la langue */}
        <section
          aria-labelledby="step-language-heading"
          className="border-t border-white/[0.07] pt-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2
                id="step-language-heading"
                className="font-display text-lg sm:text-xl font-semibold text-white"
              >
                3. Choisir la langue
              </h2>
              <p className="text-xs sm:text-sm text-[#9e9eb4]">
                Accent et prononciation natifs adaptés à la langue du texte.
              </p>
            </div>

            <select
              value={languageCode}
              onChange={(e) => handleLanguageSelect(e.target.value as LanguageCode)}
              aria-label="Langue de synthèse vocale"
              className="h-11 rounded-xl border border-white/12 bg-[#0e0e16] px-4 text-sm font-medium text-white hover:border-violet-400/50 focus:border-violet-400 transition-colors cursor-pointer sm:min-w-[230px]"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-[#0e0e16] text-white">
                  {lang.label} — {lang.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const selected = lang.code === languageCode;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleLanguageSelect(lang.code)}
                  aria-pressed={selected}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selected
                      ? 'border-violet-400/75 bg-violet-500/15 text-white'
                      : 'border-white/[0.08] bg-[#0e0e16] text-[#a8a8be] hover:border-white/20 hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Sélection du style vocal */}
        <section
          aria-labelledby="step-style-heading"
          className="border-t border-white/[0.07] pt-8"
        >
          <div className="mb-4">
            <h2
              id="step-style-heading"
              className="font-display text-lg sm:text-xl font-semibold text-white"
            >
              4. Choisir le style vocal
            </h2>
            <p className="text-xs sm:text-sm text-[#9e9eb4]">
              Ajustez le ton, le rythme et l’intention de la parole.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {VOICE_STYLES.map((style) => {
              const selected = style.id === styleId;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onStyleChange(style.id)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3.5 py-3.5 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-violet-400/80 bg-violet-500/[0.14] text-white'
                      : 'border-white/[0.08] bg-[#0e0e16] text-[#b4b4c6] hover:border-white/20 hover:text-white'
                  }`}
                >
                  <span className="block font-display text-sm font-semibold text-white">
                    {style.label}
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-[#9c9cb3]">
                    {style.description}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Bouton Générer la voix */}
        <section
          aria-labelledby="step-generate-heading"
          className="border-t border-white/[0.07] pt-8"
        >
          <h2 id="step-generate-heading" className="sr-only">
            5. Générer la voix
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#a5a5bc]">
              Sélection actuelle :{' '}
              <span className="font-medium text-white">{activeVoice.displayName}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="font-medium text-white">{activeLanguage.label}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="font-medium text-white">{activeStyle.label}</span>
            </p>

            <div className="flex items-center gap-3">
              {isGenerating ? (
                <button
                  type="button"
                  onClick={onCancelGenerate}
                  className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-sm font-medium text-[#d4d4e4] hover:bg-white/[0.09] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Annuler
                </button>
              ) : null}

              <button
                type="button"
                onClick={onGenerate}
                disabled={isEmpty || isTooLong || isGenerating}
                className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-sm sm:text-[15px] font-semibold transition-all whitespace-nowrap ${
                  isEmpty || isTooLong
                    ? 'bg-white/[0.08] text-[#7f7f99] cursor-not-allowed'
                    : isGenerating
                      ? 'bg-violet-600/80 text-white cursor-wait shadow-[0_0_32px_rgba(124,58,237,0.45)]'
                      : 'bg-violet-600 text-white hover:bg-violet-500 active:scale-[0.99] cursor-pointer shadow-[0_0_34px_rgba(124,58,237,0.45)]'
                }`}
              >
                {isGenerating ? (
                  <>
                    <span className="flex items-center gap-[3px] h-4" aria-hidden="true">
                      {[0, 1, 2, 3].map((bar) => (
                        <span
                          key={bar}
                          className="voice-bar-loading w-[2.5px] h-full rounded-full bg-white"
                          style={{ animationDelay: `${bar * 140}ms` }}
                        />
                      ))}
                    </span>
                    <span className="tabular-nums">
                      Génération en cours ({elapsedSeconds}s)
                    </span>
                  </>
                ) : (
                  <>
                    <Mic2 className="h-4 w-4" />
                    <span>Générer la voix</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/[0.09] px-4 py-3 text-sm text-red-100"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
              <span>{errorMessage}</span>
            </div>
          ) : null}
        </section>

        {/* 6. Lecteur audio et téléchargement */}
        <section
          ref={playerSectionRef}
          aria-labelledby="step-player-heading"
          className="border-t border-white/[0.07] pt-8"
        >
          <div className="mb-4">
            <h2
              id="step-player-heading"
              className="font-display text-lg sm:text-xl font-semibold text-white"
            >
              6. Écoute et téléchargement MP3
            </h2>
            <p className="text-xs sm:text-sm text-[#9e9eb4]">
              Réécoutez le résultat en direct et téléchargez votre fichier MP3 gratuitement.
            </p>
          </div>

          {result ? (
            <AudioPlayer
              audioUrl={result.audioUrl}
              audioBlob={result.audioBlob}
              filename={result.filename}
              durationSeconds={result.durationSeconds}
              sizeBytes={result.sizeBytes}
              waveformPeaks={result.waveformPeaks}
              voiceName={result.voiceName}
              languageLabel={result.languageLabel}
              styleLabel={result.styleLabel}
              onRestart={onRestart}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0b0b12] px-6 py-10 text-center">
              <Volume2 className="mx-auto h-7 w-7 text-violet-300/60" />
              <p className="mt-3 text-sm font-medium text-[#d8d8e8]">
                {isGenerating
                  ? 'Création de votre voix naturelle et encodage MP3…'
                  : 'Votre lecteur audio apparaîtra ici après la génération'}
              </p>
              <p className="mt-1 text-xs text-[#8f8fa8]">
                Cliquez sur « Générer la voix » pour produire un véritable fichier audio MP3.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
