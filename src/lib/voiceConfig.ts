export type VoiceGender = 'femme' | 'homme';

export type VoiceId = 'Kore' | 'Zephyr' | 'Charon' | 'Puck' | 'Fenrir';

export type VoiceStyleId =
  | 'professionnel'
  | 'commercial'
  | 'chaleureux'
  | 'calme'
  | 'dynamique';

export type LanguageCode =
  | 'fr-FR'
  | 'en-US'
  | 'en-GB'
  | 'es-ES'
  | 'de-DE'
  | 'it-IT'
  | 'pt-BR';

export interface VoiceProfile {
  id: VoiceId;
  displayName: string;
  gender: VoiceGender;
  register: string;
  description: string;
  idealFor: string;
  pitchTag: string;
}

export interface VoiceStyleOption {
  id: VoiceStyleId;
  label: string;
  description: string;
  promptStyle: string;
  wordsPerMinute: number;
}

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  sampleText: string;
}

export const MAX_DURATION_SECONDS = 80;
export const MAX_CHARACTERS = 1800;

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'Kore',
    displayName: 'Camille',
    gender: 'femme',
    register: 'Claire et posée',
    description: 'Une voix féminine naturelle, fluide et très articulée, au timbre équilibré.',
    idealFor: 'Présentations, e-learning, narration',
    pitchTag: 'Medium',
  },
  {
    id: 'Zephyr',
    displayName: 'Inès',
    gender: 'femme',
    register: 'Douce et expressive',
    description: 'Une intonation chaleureuse et humaine, avec des nuances subtiles et vivantes.',
    idealFor: 'Podcasts, récits, messages d’accueil',
    pitchTag: 'Douce',
  },
  {
    id: 'Charon',
    displayName: 'Lucas',
    gender: 'homme',
    register: 'Posée et rassurante',
    description: 'Une voix masculine calme et crédible, pensée pour une écoute prolongée confortable.',
    idealFor: 'Documentaires, guides, formations',
    pitchTag: 'Médium-grave',
  },
  {
    id: 'Puck',
    displayName: 'Théo',
    gender: 'homme',
    register: 'Vive et moderne',
    description: 'Un timbre jeune et naturel avec une belle énergie conversationnelle.',
    idealFor: 'Réseaux sociaux, publicités, annonces',
    pitchTag: 'Dynamique',
  },
  {
    id: 'Fenrir',
    displayName: 'Marc',
    gender: 'homme',
    register: 'Grave et assurée',
    description: 'Une voix masculine profonde et charismatique qui capte immédiatement l’attention.',
    idealFor: 'Voix off corporate, bandes-annonces, récits',
    pitchTag: 'Grave',
  },
];

export const VOICE_STYLES: VoiceStyleOption[] = [
  {
    id: 'professionnel',
    label: 'Professionnel',
    description: 'Clair, posé et crédible pour vos présentations et vidéos corporate.',
    promptStyle:
      'Clear, polished, articulate professional narrator with natural human breathing, balanced pacing, and warm credibility.',
    wordsPerMinute: 146,
  },
  {
    id: 'commercial',
    label: 'Commercial',
    description: 'Persuasif, souriant et rythmé pour présenter une offre ou un produit.',
    promptStyle:
      'Engaging, natural, smiling commercial voiceover with clear emphasis on key benefits, inviting tone, and smooth confident rhythm.',
    wordsPerMinute: 156,
  },
  {
    id: 'chaleureux',
    label: 'Chaleureux',
    description: 'Humain, proche et bienveillant pour créer un lien authentique.',
    promptStyle:
      'Warm, empathetic, conversational human voice, genuinely friendly and comforting with natural soft inflections.',
    wordsPerMinute: 140,
  },
  {
    id: 'calme',
    label: 'Calme',
    description: 'Apaisant, fluide et maîtrisé pour la narration douce ou le bien-être.',
    promptStyle:
      'Calm, soothing, serene speaking voice with unhurried pace, gentle pauses at punctuation, and quiet reassurance.',
    wordsPerMinute: 128,
  },
  {
    id: 'dynamique',
    label: 'Dynamique',
    description: 'Énergique, captivant et moderne pour maintenir l’attention.',
    promptStyle:
      'Energetic, lively, modern expressive speaker with crisp articulation, natural enthusiasm, and engaging forward momentum.',
    wordsPerMinute: 160,
  },
];

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'fr-FR',
    label: 'Français',
    nativeLabel: 'Français (FR)',
    sampleText:
      "Bienvenue sur Arlyson Voice AI. Donnez instantanément une voix humaine, naturelle et expressive à tous vos textes, simplement et gratuitement. Écrivez votre message, choisissez le timbre qui vous ressemble, puis écoutez et téléchargez votre audio en MP3.",
  },
  {
    code: 'en-US',
    label: 'Anglais (US)',
    nativeLabel: 'English (US)',
    sampleText:
      "Welcome to Arlyson Voice AI. Turn your written ideas into natural, lifelike human speech in seconds. Choose a male or female voice, pick the tone that fits your message, and download crisp MP3 audio completely free.",
  },
  {
    code: 'en-GB',
    label: 'Anglais (UK)',
    nativeLabel: 'English (UK)',
    sampleText:
      "Good afternoon, and welcome to Arlyson Voice AI. Every word deserves a voice that sounds genuinely human. Simply paste your script, select your preferred speaking style, and export broadcast-ready MP3 audio right away.",
  },
  {
    code: 'es-ES',
    label: 'Espagnol',
    nativeLabel: 'Español (ES)',
    sampleText:
      "Bienvenido a Arlyson Voice AI. Convierte cualquier texto en una voz humana natural, fluida y realista en cuestión de segundos. Elige el estilo que mejor se adapte a tu proyecto y descarga tu archivo MP3 de forma gratuita.",
  },
  {
    code: 'de-DE',
    label: 'Allemand',
    nativeLabel: 'Deutsch (DE)',
    sampleText:
      "Willkommen bei Arlyson Voice AI. Verwandeln Sie Ihre Texte in natürlich klingende, menschliche Sprache. Wählen Sie eine passende Stimme und einen Stil aus, und laden Sie Ihre fertige Aufnahme direkt als MP3 herunter.",
  },
  {
    code: 'it-IT',
    label: 'Italien',
    nativeLabel: 'Italiano (IT)',
    sampleText:
      "Benvenuto su Arlyson Voice AI. Trasforma i tuoi testi in una voce umana realistica, fluida e naturale. Scegli timbro, lingua e stile di lettura, poi ascolta il risultato e scarica l'audio in formato MP3.",
  },
  {
    code: 'pt-BR',
    label: 'Portugais',
    nativeLabel: 'Português (BR)',
    sampleText:
      "Bem-vindo ao Arlyson Voice AI. Dê uma voz humana, natural e envolvente aos seus textos em poucos segundos. Escolha o estilo ideal para a sua mensagem e baixe o áudio em MP3 gratuitamente.",
  },
];

export const QUICK_TEMPLATES: {
  id: string;
  title: string;
  styleId: VoiceStyleId;
  voiceId: VoiceId;
  languageCode: LanguageCode;
  text: string;
}[] = [
  {
    id: 'promo',
    title: 'Annonce commerciale',
    styleId: 'commercial',
    voiceId: 'Puck',
    languageCode: 'fr-FR',
    text: "Et si vos messages sonnaient enfin comme de vraies conversations ? Avec notre nouvelle collection, profitez d'un design pensé pour durer et d'une expérience simple dès la première utilisation. Découvrez-la dès aujourd'hui.",
  },
  {
    id: 'corporate',
    title: 'Présentation entreprise',
    styleId: 'professionnel',
    voiceId: 'Kore',
    languageCode: 'fr-FR',
    text: "Bonjour à toutes et à tous. Dans cette courte présentation, nous allons parcourir les trois priorités de notre feuille de route : la qualité d'exécution, la transparence auprès de nos clients et la rapidité de mise en œuvre.",
  },
  {
    id: 'accueil',
    title: 'Message d’accueil',
    styleId: 'chaleureux',
    voiceId: 'Zephyr',
    languageCode: 'fr-FR',
    text: "Bonjour et merci pour votre appel. Notre équipe est ravie de vous accompagner. Tous nos conseillers sont actuellement en ligne, mais nous vous rappelons très rapidement. Merci pour votre patience et belle journée à vous.",
  },
  {
    id: 'narration',
    title: 'Narration apaisante',
    styleId: 'calme',
    voiceId: 'Charon',
    languageCode: 'fr-FR',
    text: "Prenez un instant pour ralentir. Au milieu du rythme effréné de chaque journée, une pause silencieuse suffit parfois à retrouver la clarté. Inspirez calmement, relâchez les épaules, et laissez place à l'essentiel.",
  },
];

export function getVoiceById(id: string): VoiceProfile | undefined {
  return VOICE_PROFILES.find((voice) => voice.id === id);
}

export function getStyleById(id: string): VoiceStyleOption | undefined {
  return VOICE_STYLES.find((style) => style.id === id);
}

export function getLanguageByCode(code: string): LanguageOption | undefined {
  return SUPPORTED_LANGUAGES.find((lang) => lang.code === code);
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Estimates spoken audio duration in seconds taking into account language,
 * chosen vocal style cadence, and natural punctuation pauses.
 */
export function estimateSpeechDurationSeconds(
  text: string,
  styleId: VoiceStyleId = 'professionnel',
  languageCode: LanguageCode = 'fr-FR',
): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;

  const words = countWords(trimmed);
  const style = getStyleById(styleId) ?? VOICE_STYLES[0];

  // French and Romance languages have slightly more syllables per word on average
  const languageFactor =
    languageCode === 'en-US' || languageCode === 'en-GB'
      ? 1.0
      : languageCode === 'de-DE'
        ? 1.12
        : 1.05;

  const baseSeconds = (words / style.wordsPerMinute) * 60 * languageFactor;

  const sentenceBreaks = (trimmed.match(/[.!?…]+(?:\s|$)/g) || []).length;
  const minorBreaks = (trimmed.match(/[,;:—–]+/g) || []).length;
  const lineBreaks = (trimmed.match(/\n+/g) || []).length;

  const pauseSeconds =
    sentenceBreaks * 0.42 + minorBreaks * 0.16 + lineBreaks * 0.45;

  return Math.max(1, Math.round(baseSeconds + pauseSeconds));
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Splits a long script into sequential parts that each stay safely below
 * MAX_DURATION_SECONDS (targeting ~72s for a comfortable margin).
 */
export function splitTextIntoSegments(
  text: string,
  styleId: VoiceStyleId,
  languageCode: LanguageCode,
  targetSeconds = 72,
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (estimateSpeechDurationSeconds(clean, styleId, languageCode) <= MAX_DURATION_SECONDS) {
    return [clean];
  }

  // Split by sentence boundaries first, preserving punctuation
  const rawSentences = clean
    .split(/(?<=[.!?…])\s+|\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushChunk = (value: string) => {
    const trimmed = value.trim();
    if (trimmed) chunks.push(trimmed);
  };

  for (const sentence of rawSentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (
      estimateSpeechDurationSeconds(candidate, styleId, languageCode) <= targetSeconds &&
      candidate.length <= MAX_CHARACTERS
    ) {
      current = candidate;
      continue;
    }

    if (current) {
      pushChunk(current);
      current = '';
    }

    if (
      estimateSpeechDurationSeconds(sentence, styleId, languageCode) <= targetSeconds &&
      sentence.length <= MAX_CHARACTERS
    ) {
      current = sentence;
      continue;
    }

    // Fallback: split an unusually long sentence by words
    const words = sentence.split(/\s+/);
    let sub = '';
    for (const word of words) {
      const subCandidate = sub ? `${sub} ${word}` : word;
      if (
        estimateSpeechDurationSeconds(subCandidate, styleId, languageCode) <= targetSeconds &&
        subCandidate.length <= MAX_CHARACTERS
      ) {
        sub = subCandidate;
      } else {
        pushChunk(sub);
        sub = word;
      }
    }
    current = sub;
  }

  if (current) {
    pushChunk(current);
  }

  return chunks;
}

export function buildSafeFilename(
  voiceName: string,
  languageCode: LanguageCode,
  styleId: VoiceStyleId,
): string {
  const safeVoice = voiceName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  return `arlyson-voice-${safeVoice}-${languageCode.toLowerCase()}-${styleId}-${stamp}.mp3`;
}
