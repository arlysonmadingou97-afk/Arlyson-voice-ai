import { GoogleGenAI } from '@google/genai';
import {
  buildSafeFilename,
  estimateSpeechDurationSeconds,
  getLanguageByCode,
  getStyleById,
  getVoiceById,
  MAX_CHARACTERS,
  MAX_DURATION_SECONDS,
  type LanguageCode,
  type VoiceId,
  type VoiceStyleId,
} from '../src/lib/voiceConfig.ts';
import { encodeWavToMp3 } from './mp3Encoder.ts';

// Dedicated module-scope audio client using v1beta as required by Gemini 3.8 TTS.
let cachedAudioAi: GoogleGenAI | null = null;

function getAudioAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new TtsServiceError(
      "Le service de synthèse vocale n'est pas encore configuré sur le serveur. Veuillez vérifier la clé API dans les paramètres Secrets.",
      503,
      'MISSING_KEY',
    );
  }
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAudioAi;
}

export class TtsServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'TTS_ERROR') {
    super(message);
    this.name = 'TtsServiceError';
    this.status = status;
    this.code = code;
  }
}

export interface SynthesizeRequest {
  text: string;
  voiceId: VoiceId;
  languageCode: LanguageCode;
  styleId: VoiceStyleId;
}

export interface SynthesizeResponse {
  audioBase64: string;
  mimeType: 'audio/mpeg';
  durationSeconds: number;
  estimatedDurationSeconds: number;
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

export function validateSynthesizeInput(raw: unknown): SynthesizeRequest {
  if (!raw || typeof raw !== 'object') {
    throw new TtsServiceError('Requête invalide.', 400, 'INVALID_BODY');
  }

  const body = raw as Record<string, unknown>;
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const voiceId = typeof body.voiceId === 'string' ? body.voiceId : 'Kore';
  const languageCode = typeof body.languageCode === 'string' ? body.languageCode : 'fr-FR';
  const styleId = typeof body.styleId === 'string' ? body.styleId : 'professionnel';

  if (!text) {
    throw new TtsServiceError(
      'Veuillez saisir ou coller un texte avant de générer la voix.',
      400,
      'EMPTY_TEXT',
    );
  }

  if (text.length > MAX_CHARACTERS) {
    throw new TtsServiceError(
      `Votre texte dépasse la limite autorisée (${MAX_CHARACTERS} caractères). Veuillez le raccourcir ou le diviser en plusieurs parties.`,
      400,
      'TEXT_TOO_LONG',
    );
  }

  const voice = getVoiceById(voiceId);
  if (!voice) {
    throw new TtsServiceError('Voix sélectionnée non valide.', 400, 'INVALID_VOICE');
  }

  const language = getLanguageByCode(languageCode);
  if (!language) {
    throw new TtsServiceError('Langue sélectionnée non valide.', 400, 'INVALID_LANGUAGE');
  }

  const style = getStyleById(styleId);
  if (!style) {
    throw new TtsServiceError('Style vocal sélectionné non valide.', 400, 'INVALID_STYLE');
  }

  const estimated = estimateSpeechDurationSeconds(text, style.id, language.code);
  if (estimated > MAX_DURATION_SECONDS) {
    throw new TtsServiceError(
      `Ce texte est trop long (environ ${estimated}s estimées). La limite est de 1 minute 20 secondes (80s). Veuillez le raccourcir ou le diviser.`,
      400,
      'DURATION_EXCEEDED',
    );
  }

  return {
    text,
    voiceId: voice.id,
    languageCode: language.code,
    styleId: style.id,
  };
}

async function callGeminiTtsWithRetry(
  audioAi: GoogleGenAI,
  req: SynthesizeRequest,
  stylePrompt: string,
  maxAttempts = 2,
): Promise<Buffer> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: req.text,
            annotations: [
              {
                type: 'speech_metadata',
                style: stylePrompt,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: req.languageCode,
              voice: req.voiceId,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new TtsServiceError(
          "Aucun flux audio n'a été retourné par le moteur vocal. Réessayez dans un instant.",
          502,
          'EMPTY_AUDIO_RESPONSE',
        );
      }

      return Buffer.from(audio.data, 'base64');
    } catch (error) {
      lastError = error;
      if (error instanceof TtsServiceError) {
        throw error;
      }

      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number((error as { status?: unknown }).status)
          : 0;

      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (isTransient && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }

      break;
    }
  }

  const rawMessage =
    lastError instanceof Error ? lastError.message : 'Erreur inconnue du service vocal.';
  const status =
    typeof lastError === 'object' && lastError !== null && 'status' in lastError
      ? Number((lastError as { status?: unknown }).status)
      : 0;

  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    throw new TtsServiceError(
      'Le service vocal gratuit est momentanément très sollicité. Merci de patienter quelques secondes puis de réessayer.',
      429,
      'RATE_LIMITED',
    );
  }

  if (status === 401 || status === 403 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
    throw new TtsServiceError(
      'Authentification au moteur de synthèse vocale impossible. Vérifiez la clé API configurée sur le serveur.',
      502,
      'AUTH_ERROR',
    );
  }

  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    throw new TtsServiceError(
      'Le modèle de synthèse vocale demandé est temporairement indisponible.',
      502,
      'MODEL_NOT_FOUND',
    );
  }

  throw new TtsServiceError(
    "Une erreur s'est produite pendant la génération vocale. Veuillez réessayer dans quelques instants.",
    502,
    'UPSTREAM_ERROR',
  );
}

/**
 * Generates natural human speech from text via Gemini 3.8 Flash Lite TTS
 * and encodes the result as a real MP3 file (128 kbps).
 */
export async function synthesizeVoice(req: SynthesizeRequest): Promise<SynthesizeResponse> {
  const voice = getVoiceById(req.voiceId)!;
  const language = getLanguageByCode(req.languageCode)!;
  const style = getStyleById(req.styleId)!;
  const estimatedDurationSeconds = estimateSpeechDurationSeconds(
    req.text,
    style.id,
    language.code,
  );

  const audioAi = getAudioAiClient();
  const wavBuffer = await callGeminiTtsWithRetry(audioAi, req, style.promptStyle);

  let mp3Result;
  try {
    mp3Result = await encodeWavToMp3(wavBuffer, 128);
  } catch {
    throw new TtsServiceError(
      "L'audio a été généré mais sa conversion en MP3 a échoué. Veuillez réessayer.",
      500,
      'MP3_ENCODING_ERROR',
    );
  }

  const filename = buildSafeFilename(voice.displayName, language.code, style.id);

  return {
    audioBase64: mp3Result.mp3Buffer.toString('base64'),
    mimeType: 'audio/mpeg',
    durationSeconds: mp3Result.durationSeconds,
    estimatedDurationSeconds,
    sizeBytes: mp3Result.mp3Buffer.length,
    sampleRate: mp3Result.sampleRate,
    waveformPeaks: mp3Result.waveformPeaks,
    voiceId: voice.id,
    voiceName: voice.displayName,
    languageCode: language.code,
    languageLabel: language.label,
    styleId: style.id,
    styleLabel: style.label,
    filename,
  };
}
