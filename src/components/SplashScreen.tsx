import { useEffect, useState } from 'react';

const SPLASH_SESSION_KEY = 'arlyson_voice_splash_seen_v1';

export function SplashScreen() {
  const [phase, setPhase] = useState<'visible' | 'leaving' | 'hidden'>(() => {
    if (typeof window === 'undefined') return 'hidden';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return 'hidden';
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) === '1'
        ? 'hidden'
        : 'visible';
    } catch {
      return 'visible';
    }
  });

  useEffect(() => {
    if (phase !== 'visible') return;
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    const leaveTimer = setTimeout(() => setPhase('leaving'), 780);
    const hideTimer = setTimeout(() => setPhase('hidden'), 1120);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(hideTimer);
    };
  }, [phase]);

  if (phase === 'hidden') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06060b] transition-opacity duration-300 ${
        phase === 'leaving' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle violet atmospheric glow */}
      <div
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(124,58,237,0.34) 0%, rgba(109,40,217,0.08) 55%, transparent 75%)',
        }}
      />

      <div className="relative flex flex-col items-center">
        <img
          src="/pwa-192x192.png"
          alt=""
          width={88}
          height={88}
          className="h-[88px] w-[88px] rounded-[22px] shadow-[0_0_50px_rgba(124,58,237,0.45)]"
        />
        <p className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
          ARLYSON VOICE AI
        </p>
        <p className="mt-1.5 text-xs sm:text-sm text-violet-200/80">
          Donnez une voix humaine à vos textes.
        </p>
      </div>
    </div>
  );
}
