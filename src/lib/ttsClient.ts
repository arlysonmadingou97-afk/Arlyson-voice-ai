import { apiUrl } from './appVersion';
import type { LanguageCode, VoiceId, VoiceStyleId } from './voiceConfig';

export interface TtsApiPayload {
  text: string;
  voiceId: VoiceId;
  languageCode: LanguageCode;
  styleId: VoiceStyleId;
}

export interface GeneratedAudioResult {
  id: string;
  createdAt: number;
  text: string;
  audioBlob: Blob;
  audioUrl: string;
  mimeType: 'audio/mpeg';
  durationSeconds: number;
  sizeBytes: number;
  sampleRate: number;
  waveformPeaks: number[];
  voiceId: VoiceId;
  voiceName: string;
  languageCode: LanguageCode;
  languageLabel: string;
  styleId: VoiceStyleId;
  styleLabel: string;
  filename: string;
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const length = binary.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

export async function generateVoiceAudio(
  payload: TtsApiPayload,
  signal?: AbortSignal,
): Promise<GeneratedAudioResult> {
  const response = await fetch(apiUrl('/api/tts'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      'Impossible de générer la voix pour le moment. Veuillez réessayer.';
    throw new Error(message);
  }

  const audioBase64 = typeof data?.audioBase64 === 'string' ? data.audioBase64 : '';
  if (!audioBase64) {
    throw new Error('Réponse audio invalide reçue du serveur.');
  }

  const mimeType = 'audio/mpeg' as const;
  const audioBlob = base64ToBlob(audioBase64, mimeType);
  const audioUrl = URL.createObjectURL(audioBlob);

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: Date.now(),
    text: payload.text,
    audioBlob,
    audioUrl,
    mimeType,
    durationSeconds: Number(data?.durationSeconds ?? 0),
    sizeBytes: Number(data?.sizeBytes ?? audioBlob.size),
    sampleRate: Number(data?.sampleRate ?? 24000),
    waveformPeaks: Array.isArray(data?.waveformPeaks)
      ? (data.waveformPeaks as number[])
      : [],
    voiceId: (data?.voiceId as VoiceId) ?? payload.voiceId,
    voiceName: String(data?.voiceName ?? payload.voiceId),
    languageCode: (data?.languageCode as LanguageCode) ?? payload.languageCode,
    languageLabel: String(data?.languageLabel ?? payload.languageCode),
    styleId: (data?.styleId as VoiceStyleId) ?? payload.styleId,
    styleLabel: String(data?.styleLabel ?? payload.styleId),
    filename: String(data?.filename ?? 'arlyson-voice.mp3'),
  };
}

export function triggerMp3Download(blob: Blob, filename: string): void {
  const safeName = filename.toLowerCase().endsWith('.mp3')
    ? filename
    : `${filename}.mp3`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} Mo`;
}

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}
