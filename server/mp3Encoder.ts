type Mp3EncoderInstance = {
  encodeBuffer(left: Int16Array, right?: Int16Array): Uint8Array;
  flush(): Uint8Array;
};

type Mp3EncoderCtor = new (
  channels: number,
  sampleRate: number,
  kbps: number,
) => Mp3EncoderInstance;

let cachedMp3EncoderCtor: Mp3EncoderCtor | null = null;

async function getMp3EncoderCtor(): Promise<Mp3EncoderCtor> {
  if (cachedMp3EncoderCtor) return cachedMp3EncoderCtor;
  const mod = (await import('@breezystack/lamejs')) as unknown as {
    Mp3Encoder?: Mp3EncoderCtor;
    default?: { Mp3Encoder?: Mp3EncoderCtor };
  };
  const ctor = mod.Mp3Encoder ?? mod.default?.Mp3Encoder;
  if (typeof ctor !== 'function') {
    throw new Error('Encodeur MP3 introuvable dans @breezystack/lamejs.');
  }
  cachedMp3EncoderCtor = ctor;
  return ctor;
}

export interface ParsedWavAudio {
  samples: Int16Array;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  durationSeconds: number;
}

export interface EncodedMp3Result {
  mp3Buffer: Buffer;
  durationSeconds: number;
  sampleRate: number;
  waveformPeaks: number[];
}

/**
 * Safely parses a RIFF/WAVE buffer (handles optional extra chunks before `data`)
 * and extracts normalized 16-bit PCM samples plus exact duration.
 */
export function parseWavBuffer(wavBuffer: Buffer): ParsedWavAudio {
  if (wavBuffer.length < 44) {
    throw new Error('Fichier audio WAV trop court ou invalide.');
  }

  const riff = wavBuffer.toString('ascii', 0, 4);
  const wave = wavBuffer.toString('ascii', 8, 12);
  if (riff !== 'RIFF' || wave !== 'WAVE') {
    throw new Error('Format WAV non reconnu.');
  }

  let offset = 12;
  let sampleRate = 24000;
  let channels = 1;
  let bitsPerSample = 16;
  let audioFormat = 1;
  let dataStart = -1;
  let dataLength = 0;

  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    const chunkDataStart = offset + 8;

    if (chunkId === 'fmt ' && chunkSize >= 16 && chunkDataStart + 16 <= wavBuffer.length) {
      audioFormat = wavBuffer.readUInt16LE(chunkDataStart);
      channels = wavBuffer.readUInt16LE(chunkDataStart + 2);
      sampleRate = wavBuffer.readUInt32LE(chunkDataStart + 4);
      bitsPerSample = wavBuffer.readUInt16LE(chunkDataStart + 14);
    } else if (chunkId === 'data') {
      dataStart = chunkDataStart;
      dataLength = Math.min(chunkSize, wavBuffer.length - chunkDataStart);
      break;
    }

    // Chunks are word-aligned (even byte lengths)
    offset = chunkDataStart + chunkSize + (chunkSize % 2);
  }

  if (dataStart < 0 || dataLength <= 0) {
    throw new Error('Données audio introuvables dans la réponse.');
  }

  if (audioFormat !== 1 || bitsPerSample !== 16) {
    throw new Error(
      `Format PCM non supporté (format=${audioFormat}, bits=${bitsPerSample}).`,
    );
  }

  const totalInt16Samples = Math.floor(dataLength / 2);
  const samples = new Int16Array(totalInt16Samples);
  for (let i = 0; i < totalInt16Samples; i++) {
    samples[i] = wavBuffer.readInt16LE(dataStart + i * 2);
  }

  const durationSeconds = totalInt16Samples / (sampleRate * Math.max(1, channels));

  return {
    samples,
    sampleRate,
    channels: Math.max(1, channels),
    bitsPerSample,
    durationSeconds,
  };
}

/**
 * Downsamples waveform amplitude envelope into N normalized bars (0.12 -> 1.0)
 * so the studio player renders a realistic speech waveform immediately.
 */
export function computeWaveformPeaks(samples: Int16Array, barCount = 68): number[] {
  if (samples.length === 0) {
    return Array.from({ length: barCount }, () => 0.16);
  }

  const blockSize = Math.max(1, Math.floor(samples.length / barCount));
  const rawPeaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < barCount; i++) {
    const start = i * blockSize;
    const end = Math.min(samples.length, start + blockSize);
    let sumSq = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      const normalized = samples[j] / 32768;
      sumSq += normalized * normalized;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rawPeaks.push(rms);
    if (rms > maxPeak) maxPeak = rms;
  }

  return rawPeaks.map((rms) => {
    const scaled = Math.pow(rms / maxPeak, 0.72);
    return Number(Math.min(1, Math.max(0.1, scaled)).toFixed(3));
  });
}

/**
 * Converts a WAV buffer from Gemini TTS (24kHz mono 16-bit PCM) into a real
 * downloadable MP3 file (audio/mpeg, 128 kbps CBR).
 */
export async function encodeWavToMp3(
  wavBuffer: Buffer,
  kbps = 128,
): Promise<EncodedMp3Result> {
  const parsed = parseWavBuffer(wavBuffer);
  const { samples, sampleRate, channels, durationSeconds } = parsed;

  // Convert interleaved stereo to mono if needed for crisp speech MP3
  let monoSamples: Int16Array;
  if (channels === 1) {
    monoSamples = samples;
  } else {
    const frameCount = Math.floor(samples.length / channels);
    monoSamples = new Int16Array(frameCount);
    for (let i = 0; i < frameCount; i++) {
      let acc = 0;
      for (let c = 0; c < channels; c++) {
        acc += samples[i * channels + c];
      }
      monoSamples[i] = Math.round(acc / channels);
    }
  }

  const Mp3Encoder = await getMp3EncoderCtor();
  const encoder = new Mp3Encoder(1, sampleRate, kbps);
  const mp3Chunks: Uint8Array[] = [];
  const blockSize = 1152;

  for (let i = 0; i < monoSamples.length; i += blockSize) {
    const slice = monoSamples.subarray(i, Math.min(i + blockSize, monoSamples.length));
    const mp3buf = encoder.encodeBuffer(slice);
    if (mp3buf && mp3buf.length > 0) {
      mp3Chunks.push(new Uint8Array(mp3buf));
    }
  }

  const endBuf = encoder.flush();
  if (endBuf && endBuf.length > 0) {
    mp3Chunks.push(new Uint8Array(endBuf));
  }

  const mp3Buffer = Buffer.concat(mp3Chunks.map((chunk) => Buffer.from(chunk)));
  const waveformPeaks = computeWaveformPeaks(monoSamples, 68);

  return {
    mp3Buffer,
    durationSeconds: Number(durationSeconds.toFixed(2)),
    sampleRate,
    waveformPeaks,
  };
}
