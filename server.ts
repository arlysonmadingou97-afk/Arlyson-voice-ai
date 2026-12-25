import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  APP_VERSION,
  compareVersions,
  isSafeHttpsUrl,
} from './src/lib/appVersion.ts';
import {
  MAX_CHARACTERS,
  MAX_DURATION_SECONDS,
  SUPPORTED_LANGUAGES,
  VOICE_PROFILES,
  VOICE_STYLES,
} from './src/lib/voiceConfig.ts';
import { freeAccessMiddleware } from './server/accessControl.ts';
import {
  synthesizeVoice,
  TtsServiceError,
  validateSynthesizeInput,
} from './server/ttsService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const NATIVE_APP_ORIGINS = new Set([
  'https://localhost',
  'capacitor://localhost',
  'ionic://localhost',
]);

async function bootstrapServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Security headers + strictly scoped CORS for packaged Android/iOS Capacitor apps
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const origin = req.headers.origin;
    if (origin && NATIVE_APP_ORIGINS.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Vary', 'Origin');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ARLYSON VOICE AI', version: APP_VERSION });
  });

  app.get('/api/app-release', (_req, res) => {
    const rawApkUrl = process.env.ANDROID_APK_URL?.trim();
    const rawSha = process.env.ANDROID_APK_SHA256?.trim();
    const rawPlay = process.env.PLAY_STORE_URL?.trim();
    const rawAppStore = process.env.APP_STORE_URL?.trim();
    const latestVersion =
      process.env.APP_LATEST_VERSION?.trim() || APP_VERSION;

    const androidApkUrl = isSafeHttpsUrl(rawApkUrl) ? rawApkUrl : null;
    const androidApkSha256 =
      rawSha && /^[a-fA-F0-9]{64}$/.test(rawSha) ? rawSha.toLowerCase() : null;
    const playStoreUrl = isSafeHttpsUrl(rawPlay) ? rawPlay : null;
    const appStoreUrl = isSafeHttpsUrl(rawAppStore) ? rawAppStore : null;

    res.json({
      currentVersion: APP_VERSION,
      latestVersion,
      updateAvailable: compareVersions(latestVersion, APP_VERSION) > 0,
      releaseNotes: [
        'Application installable (PWA) sur Android, iPhone, tablette, Windows et Mac',
        'Icône officielle haute définition et écran de démarrage élégant',
        'Détection automatique des nouvelles versions avec mise à jour en 1 clic',
        'Configuration native Android (APK) et iOS (App Store) prête à compiler',
      ],
      publishedAt: '2026-12-25',
      androidApkUrl,
      androidApkSha256,
      playStoreUrl,
      appStoreUrl,
    });
  });

  app.get('/api/catalog', (_req, res) => {
    res.json({
      voices: VOICE_PROFILES,
      styles: VOICE_STYLES,
      languages: SUPPORTED_LANGUAGES,
      limits: {
        maxDurationSeconds: MAX_DURATION_SECONDS,
        maxCharacters: MAX_CHARACTERS,
      },
      freeAccess: true,
    });
  });

  app.post('/api/tts', freeAccessMiddleware, async (req, res) => {
    try {
      const validated = validateSynthesizeInput(req.body);
      const result = await synthesizeVoice(validated);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof TtsServiceError) {
        res.status(error.status).json({
          error: error.message,
          code: error.code,
        });
        return;
      }

      console.error('[TTS]', error);
      res.status(500).json({
        error: "Une erreur interne s'est produite lors de la synthèse vocale.",
        code: 'INTERNAL_ERROR',
      });
    }
  });

  // Catch invalid JSON payloads gracefully
  app.use(
    (
      err: Error & { status?: number; type?: string },
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (err && err.type === 'entity.parse.failed') {
        res.status(400).json({
          error: 'Le corps de la requête JSON est invalide.',
          code: 'MALFORMED_JSON',
        });
        return;
      }
      if (err && err.type === 'entity.too.large') {
        res.status(413).json({
          error: 'Le texte envoyé est trop volumineux.',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }
      next(err);
    },
  );

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: 'Point de terminaison introuvable.',
      code: 'NOT_FOUND',
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`ARLYSON VOICE AI actif sur http://${HOST}:${PORT}`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Impossible de démarrer le serveur ARLYSON VOICE AI:', err);
  process.exit(1);
});
