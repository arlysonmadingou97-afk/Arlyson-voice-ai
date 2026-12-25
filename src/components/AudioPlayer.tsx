import {
  Download,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatFileSize, triggerMp3Download } from '../lib/ttsClient';
import { formatDuration } from '../lib/voiceConfig';

interface AudioPlayerProps {
  audioUrl: string;
  audioBlob: Blob;
  filename: string;
  durationSeconds: number;
  sizeBytes: number;
  waveformPeaks: number[];
  voiceName: string;
  languageLabel: string;
  styleLabel: string;
  onRestart?: () => void;
  compact?: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export function AudioPlayer({
  audioUrl,
  audioBlob,
  filename,
  durationSeconds,
  sizeBytes,
  waveformPeaks,
  voiceName,
  languageLabel,
  styleLabel,
  onRestart,
  compact = false,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(durationSeconds || 0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [downloadConfirm, setDownloadConfirm] = useState(false);

  const peaks = useMemo(() => {
    if (waveformPeaks.length >= 16) return waveformPeaks;
    return Array.from({ length: 56 }, (_, idx) => {
      const wave = Math.abs(Math.sin(idx * 0.42) * 0.65 + Math.cos(idx * 0.19) * 0.28);
      return Math.min(1, Math.max(0.14, wave));
    });
  }, [waveformPeaks]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setMediaDuration(durationSeconds || 0);
    setPlaybackRate(1);
  }, [audioUrl, durationSeconds]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const effectiveDuration = mediaDuration > 0 ? mediaDuration : durationSeconds || 1;
  const progressRatio = Math.min(1, Math.max(0, currentTime / effectiveDuration));

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      if (audio.currentTime >= effectiveDuration - 0.1) {
        audio.currentTime = 0;
      }
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const seekToRatio = (ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    const target = clamped * effectiveDuration;
    if (audioRef.current) {
      audioRef.current.currentTime = target;
    }
    setCurrentTime(target);
  };

  const handleDownload = () => {
    triggerMp3Download(audioBlob, filename);
    setDownloadConfirm(true);
    setTimeout(() => setDownloadConfirm(false), 2200);
  };

  return (
    <div
      className={`rounded-2xl border border-violet-400/20 bg-[#0d0d16] shadow-[0_24px_60px_-24px_rgba(124,58,237,0.35)] ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      }`}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            setMediaDuration(d);
          }
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(effectiveDuration);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* Clean unboxed metadata header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/[0.07]">
        <div>
          <h3 className="font-display text-base sm:text-lg font-semibold text-white">
            Votre audio est prêt
          </h3>
          <p className="mt-0.5 text-xs sm:text-sm text-[#a5a5bc] flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{voiceName}</span>
            <span aria-hidden="true">·</span>
            <span>{languageLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{styleLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-violet-200">
              {formatDuration(effectiveDuration)}
            </span>
          </p>
        </div>

        <p className="text-xs font-mono tabular-nums text-[#9494ad]">
          MP3 · {formatFileSize(sizeBytes)}
        </p>
      </div>

      {/* Main controls + interactive waveform */}
      <div className="mt-5 flex items-center gap-4">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Mettre en pause' : 'Écouter la voix générée'}
          className="inline-flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white hover:bg-violet-500 transition-all shadow-[0_0_28px_rgba(124,58,237,0.45)] cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current translate-x-0.5" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          {/* Interactive waveform bars */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Position de lecture audio"
            aria-valuemin={0}
            aria-valuemax={Math.round(effectiveDuration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              seekToRatio((e.clientX - rect.left) / rect.width);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                seekToRatio((currentTime + 3) / effectiveDuration);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                seekToRatio((currentTime - 3) / effectiveDuration);
              } else if (e.key === ' ') {
                e.preventDefault();
                togglePlay();
              }
            }}
            className={`flex items-center gap-[2px] sm:gap-[3px] w-full cursor-pointer select-none ${
              compact ? 'h-12' : 'h-16'
            }`}
          >
            {peaks.map((peak, index) => {
              const barRatio = index / Math.max(1, peaks.length - 1);
              const isPlayed = barRatio <= progressRatio;
              return (
                <span
                  key={index}
                  aria-hidden="true"
                  className={`flex-1 rounded-full transition-colors duration-100 ${
                    isPlayed ? 'bg-violet-400' : 'bg-white/15 hover:bg-white/25'
                  }`}
                  style={{ height: `${Math.round(peak * 100)}%` }}
                />
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs font-mono tabular-nums text-[#a1a1b5]">
            <span>{formatDuration(currentTime)}</span>
            <span>{formatDuration(effectiveDuration)}</span>
          </div>
        </div>
      </div>

      {/* Secondary controls: speed, volume */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#9494ad]">Vitesse</span>
          <div className="inline-flex items-center gap-0.5 rounded-lg bg-white/[0.04] p-0.5">
            {SPEED_OPTIONS.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setPlaybackRate(rate)}
                className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  playbackRate === rate
                    ? 'bg-violet-600/80 text-white'
                    : 'text-[#a1a1b5] hover:text-white'
                }`}
              >
                {String(rate).replace('.', ',')}×
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#b4b4c6] hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const next = parseFloat(e.target.value);
              setVolume(next);
              if (next > 0 && isMuted) setIsMuted(false);
            }}
            aria-label="Volume"
            className="studio-slider w-20 sm:w-24"
          />
        </div>
      </div>

      {/* Primary actions: Download MP3 + Restart */}
      <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#06060b] hover:bg-violet-100 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="h-4 w-4" />
          <span>
            {downloadConfirm ? 'Téléchargement MP3 lancé' : 'Télécharger en MP3'}
          </span>
        </button>

        {onRestart ? (
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white hover:bg-white/[0.08] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Recommencer</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
