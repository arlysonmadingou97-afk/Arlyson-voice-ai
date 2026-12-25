import type { Request, Response, NextFunction } from 'express';

/**
 * Future-ready access policy layer.
 * ARLYSON VOICE AI is currently 100% free with no mandatory accounts,
 * subscriptions, or credit gates. Future user accounts, quota tiers, or
 * billing hooks can be attached here without changing frontend workflows.
 */
export interface AccessContext {
  tier: 'free';
  maxDurationSeconds: number;
  authenticated: boolean;
}

interface RateBucket {
  timestamps: number[];
}

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 18;
const ipBuckets = new Map<string, RateBucket>();

// Periodically prune stale IP entries to keep memory bounded.
setInterval(() => {
  const cutoff = Date.now() - WINDOW_MS;
  for (const [key, bucket] of ipBuckets.entries()) {
    const active = bucket.timestamps.filter((t) => t > cutoff);
    if (active.length === 0) {
      ipBuckets.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}, 5 * 60 * 1000).unref();

export function freeAccessMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.socket.remoteAddress ||
    'local';

  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const bucket = ipBuckets.get(ip) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      error:
        'Vous avez atteint la limite temporaire de requêtes par minute. Veuillez patienter quelques instants avant de réessayer.',
      code: 'LOCAL_RATE_LIMIT',
    });
    return;
  }

  bucket.timestamps.push(now);
  ipBuckets.set(ip, bucket);

  (req as Request & { accessContext?: AccessContext }).accessContext = {
    tier: 'free',
    maxDurationSeconds: 80,
    authenticated: false,
  };

  next();
}
