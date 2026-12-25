import {
  Download,
  FileAudio,
  Pause,
  Play,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { HistoryItem } from '../lib/audioStorage';
import {
  formatFileSize,
  formatRelativeDate,
  triggerMp3Download,
} from '../lib/ttsClient';
import { formatDuration } from '../lib/voiceConfig';

interface HistoryViewProps {
  items: HistoryItem[];
  onReuseInStudio: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onGoToStudio: () => void;
}

export function HistoryView({
  items,
  onReuseInStudio,
  onDeleteItem,
  onClearAll,
  onGoToStudio,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
      }
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.text.toLowerCase().includes(q) ||
        item.voiceName.toLowerCase().includes(q) ||
        item.languageLabel.toLowerCase().includes(q) ||
        item.styleLabel.toLowerCase().includes(q),
    );
  }, [items, query]);

  const handleTogglePlay = async (item: HistoryItem) => {
    if (playingId === item.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }

    const url = URL.createObjectURL(item.audioBlob);
    activeUrlRef.current = url;
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);

    try {
      await audio.play();
      setPlayingId(item.id);
    } catch {
      setPlayingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Historique local
          </h1>
          <p className="mt-2 text-sm text-[#a1a1b5]">
            Vos audios MP3 sont enregistrés uniquement sur cet appareil pour un accès rapide
            et confidentiel.
          </p>
        </div>

        {items.length > 0 ? (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    setPlayingId(null);
                  }}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-500 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Confirmer la suppression
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg border border-white/12 px-3 py-2 text-xs text-[#b4b4c6] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Annuler
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#b4b4c6] hover:border-red-400/40 hover:text-red-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Tout effacer</span>
              </button>
            )}
          </div>
        ) : null}
      </div>

      {items.length > 0 ? (
        <div className="mt-8 relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#81819a]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un texte, une voix ou un style…"
            aria-label="Rechercher dans l'historique"
            className="h-11 w-full rounded-xl border border-white/10 bg-[#0d0d16] pl-10 pr-4 text-sm text-white placeholder:text-[#6f6f87] focus:border-violet-400/70 focus:outline-none"
          />
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-white/[0.12] bg-[#0b0b12] px-6 py-16 text-center">
          <FileAudio className="mx-auto h-9 w-9 text-violet-300/60" />
          <h2 className="mt-4 font-display text-lg font-semibold text-white">
            Aucun audio enregistré pour le moment
          </h2>
          <p className="mt-2 max-w-md mx-auto text-sm text-[#9c9cb3]">
            Dès que vous générez une voix depuis le studio, elle apparaît ici afin que vous
            puissiez la réécouter ou la retélécharger en MP3 à tout moment.
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="mt-6 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer"
          >
            Ouvrir le studio
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <p className="mt-10 text-sm text-[#9e9eb4]">
          Aucun résultat ne correspond à « {query} ».
        </p>
      ) : (
        <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
          {filteredItems.map((item) => {
            const isPlaying = playingId === item.id;
            return (
              <article
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-5"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleTogglePlay(item)}
                    aria-label={isPlaying ? 'Mettre en pause' : 'Écouter cet audio'}
                    className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                      isPlaying
                        ? 'bg-violet-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.5)]'
                        : 'border border-white/12 bg-white/[0.04] text-white hover:bg-violet-600 hover:border-violet-500'
                    }`}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current translate-x-0.5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white leading-relaxed line-clamp-2">
                      {item.text}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9494ad]">
                      <span>{item.voiceName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.languageLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.styleLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-violet-200">
                        {formatDuration(item.durationSeconds)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatFileSize(item.sizeBytes)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeDate(item.createdAt)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-[54px] md:pl-0">
                  <button
                    type="button"
                    onClick={() => triggerMp3Download(item.audioBlob, item.filename)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#06060b] hover:bg-violet-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>MP3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onReuseInStudio(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Rééditer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (playingId === item.id && audioRef.current) {
                        audioRef.current.pause();
                        setPlayingId(null);
                      }
                      onDeleteItem(item.id);
                    }}
                    aria-label="Supprimer cet audio de l'historique"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8f8fa8] hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
