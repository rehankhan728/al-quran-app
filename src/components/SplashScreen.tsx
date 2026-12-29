import { useCallback, useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onFinish: () => void;
}

const GOLD_GRADIENT_TEXT =
  'bg-gradient-to-b from-[#fff0b3] via-[#ecc95e] to-[#c79528] bg-clip-text text-transparent';

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="aqk-corner-gold" x1="0" y1="0" x2="140" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8df87" />
          <stop offset="50%" stopColor="#d4a738" />
          <stop offset="100%" stopColor="#8d6718" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {/* Subtle Islamic geometric corner watermark */}
      <g stroke="#2c8f68" strokeOpacity="0.22" strokeWidth="0.9">
        <circle cx="0" cy="0" r="108" />
        <circle cx="0" cy="0" r="84" />
        <circle cx="0" cy="0" r="58" />
        <path d="M0 108 L34 78 L78 34 L108 0" />
        <path d="M0 84 L50 66 L66 50 L84 0" />
        <path d="M18 0 L30 30 L0 18" />
        <path d="M46 0 L52 52 L0 46" />
        <path d="M74 0 L74 74 L0 74" />
        <path d="M0 96 Q48 80 80 48 Q96 20 96 0" />
        <path d="M0 64 Q36 52 52 36 Q64 16 64 0" />
      </g>
      {/* Delicate gold filigree border curves */}
      <path
        d="M8 118 C8 66 26 26 118 8"
        stroke="url(#aqk-corner-gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M14 96 C14 58 32 32 96 14"
        stroke="url(#aqk-corner-gold)"
        strokeWidth="0.8"
        strokeOpacity="0.7"
        strokeLinecap="round"
      />
      <path
        d="M8 38 C22 36 30 22 38 8"
        stroke="#f0cf6c"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      <path
        d="M18 22 C20 14 26 12 34 10 C28 18 24 24 18 22 Z"
        fill="#f0cf6c"
        fillOpacity="0.75"
      />
      <circle cx="14" cy="14" r="2.2" fill="#fff0b3" fillOpacity="0.9" />
      <circle cx="48" cy="11" r="1.3" fill="#f0cf6c" fillOpacity="0.8" />
      <circle cx="11" cy="48" r="1.3" fill="#f0cf6c" fillOpacity="0.8" />
    </svg>
  );
}

function CrescentHeaderOrnament() {
  return (
    <svg
      viewBox="0 0 360 56"
      fill="none"
      aria-hidden="true"
      className="h-[clamp(2.25rem,6.5dvh,3.4rem)] w-auto max-w-[92%]"
    >
      <defs>
        <linearGradient id="aqk-crescent-gold" x1="0" y1="0" x2="0" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff2bd" />
          <stop offset="55%" stopColor="#e8c152" />
          <stop offset="100%" stopColor="#b9861f" />
        </linearGradient>
        <linearGradient id="aqk-line-left" x1="16" y1="0" x2="152" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d4af37" stopOpacity="0" />
          <stop offset="100%" stopColor="#f3d26f" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="aqk-line-right" x1="208" y1="0" x2="344" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3d26f" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Left decorative line & scroll */}
      <line x1="18" y1="44" x2="150" y2="44" stroke="url(#aqk-line-left)" strokeWidth="1" />
      <circle cx="28" cy="44" r="1.4" fill="#e8c152" fillOpacity="0.7" />
      <circle cx="36" cy="44" r="2" fill="#f8df87" />
      <path
        d="M84 44 C102 44 108 32 120 35 C128 37 124 46 116 44 C128 42 136 30 150 38"
        stroke="#f0cf6c"
        strokeWidth="1.05"
        strokeOpacity="0.88"
        strokeLinecap="round"
      />
      <path d="M138 30 C134 26 130 28 128 33" stroke="#e8c152" strokeWidth="0.9" strokeOpacity="0.7" strokeLinecap="round" />

      {/* Right decorative line & scroll (mirrored) */}
      <line x1="210" y1="44" x2="342" y2="44" stroke="url(#aqk-line-right)" strokeWidth="1" />
      <circle cx="332" cy="44" r="1.4" fill="#e8c152" fillOpacity="0.7" />
      <circle cx="324" cy="44" r="2" fill="#f8df87" />
      <path
        d="M276 44 C258 44 252 32 240 35 C232 37 236 46 244 44 C232 42 224 30 210 38"
        stroke="#f0cf6c"
        strokeWidth="1.05"
        strokeOpacity="0.88"
        strokeLinecap="round"
      />
      <path d="M222 30 C226 26 230 28 232 33" stroke="#e8c152" strokeWidth="0.9" strokeOpacity="0.7" strokeLinecap="round" />

      {/* Center crescent moon */}
      <path
        d="M178 4 C164 6 154 18 156 32 C158 45 170 53 183 51 C193 49 201 42 204 33 C198 41 186 45 175 41 C163 36 160 22 167 12 C170 8 174 5.5 178 4 Z"
        fill="url(#aqk-crescent-gold)"
      />

      {/* 8-point center star inside crescent */}
      <path
        d="M188 12 L190 19 L197 16 L193 22 L200 24 L193 26 L197 32 L190 29 L188 36 L186 29 L179 32 L183 26 L176 24 L183 22 L179 16 L186 19 Z"
        fill="#fff2bd"
      />

      {/* Small accent stars */}
      <path
        d="M144 20 L145.6 24 L149.6 25.6 L145.6 27.2 L144 31.2 L142.4 27.2 L138.4 25.6 L142.4 24 Z"
        fill="#f8df87"
      />
      <path
        d="M214 22 L215.3 25.2 L218.5 26.5 L215.3 27.8 L214 31 L212.7 27.8 L209.5 26.5 L212.7 25.2 Z"
        fill="#f8df87"
      />
      <circle cx="132" cy="14" r="1.2" fill="#fff0b3" fillOpacity="0.8" />
      <circle cx="226" cy="15" r="1.1" fill="#fff0b3" fillOpacity="0.75" />
    </svg>
  );
}

function DiamondDivider({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${wide ? 'w-[72%]' : 'w-[58%]'} max-w-[280px]`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d8b34d]/65 to-[#f3d473]" />
      <svg viewBox="0 0 36 12" className="h-2.5 w-7 shrink-0" fill="none">
        <path d="M18 1 L23 6 L18 11 L13 6 Z" fill="#f3d473" fillOpacity="0.9" />
        <path d="M18 3.2 L20.8 6 L18 8.8 L15.2 6 Z" fill="#063826" />
        <circle cx="18" cy="6" r="1.1" fill="#fff0b3" />
        <path d="M2 6 Q7 2 11 6 Q7 10 2 6 Z" stroke="#e3bc50" strokeWidth="0.9" strokeOpacity="0.75" />
        <path d="M34 6 Q29 2 25 6 Q29 10 34 6 Z" stroke="#e3bc50" strokeWidth="0.9" strokeOpacity="0.75" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#d8b34d]/65 to-[#f3d473]" />
    </div>
  );
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const onFinishRef = useRef(onFinish);
  const finishedRef = useRef(false);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const finishNow = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      onFinishRef.current();
    } catch {
      // ignore unexpected callback errors
    }
  }, []);

  useEffect(() => {
    const startMs = Date.now();
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 2650);
    const doneTimer = window.setTimeout(finishNow, 3000);
    const failsafeTimer = window.setTimeout(finishNow, 3000);
    const guardInterval = window.setInterval(() => {
      if (Date.now() - startMs >= 3000) {
        finishNow();
      }
    }, 500);
    const onVisibility = () => {
      if (Date.now() - startMs >= 3000) {
        finishNow();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.clearTimeout(failsafeTimer);
      window.clearInterval(guardInterval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [finishNow]);

  return (
    <div
      role="status"
      aria-label="Al-Quran Kareem"
      onClick={finishNow}
      className={`fixed inset-0 z-[100] flex h-dvh w-full cursor-pointer select-none flex-col items-center justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#0b5037_0%,#042e20_48%,#011810_100%)] px-4 pt-[max(env(safe-area-inset-top,0px),12px)] pb-[max(env(safe-area-inset-bottom,0px),12px)] text-center transition-opacity duration-350 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle gold ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[43%] h-[68vw] max-h-[380px] w-[68vw] max-w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(235,193,76,0.16)_0%,rgba(235,193,76,0.04)_48%,transparent_72%)]"
      />

      {/* Four Islamic gold corner filigree ornaments */}
      <CornerOrnament className="pointer-events-none absolute left-0 top-0 h-[clamp(5rem,14dvh,7.5rem)] w-[clamp(5rem,14dvh,7.5rem)]" />
      <CornerOrnament className="pointer-events-none absolute right-0 top-0 h-[clamp(5rem,14dvh,7.5rem)] w-[clamp(5rem,14dvh,7.5rem)] -scale-x-100" />
      <CornerOrnament className="pointer-events-none absolute bottom-0 left-0 h-[clamp(5rem,14dvh,7.5rem)] w-[clamp(5rem,14dvh,7.5rem)] -scale-y-100" />
      <CornerOrnament className="pointer-events-none absolute bottom-0 right-0 h-[clamp(5rem,14dvh,7.5rem)] w-[clamp(5rem,14dvh,7.5rem)] -scale-x-100 -scale-y-100" />

      {/* Subtle gold dust speckles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_24%,rgba(248,223,135,0.45)_0,transparent_1.5px),radial-gradient(circle_at_86%_20%,rgba(248,223,135,0.4)_0,transparent_1.5px),radial-gradient(circle_at_18%_76%,rgba(248,223,135,0.35)_0,transparent_1.5px),radial-gradient(circle_at_84%_74%,rgba(248,223,135,0.4)_0,transparent_1.5px),radial-gradient(circle_at_9%_46%,rgba(248,223,135,0.32)_0,transparent_1.2px),radial-gradient(circle_at_91%_49%,rgba(248,223,135,0.32)_0,transparent_1.2px),radial-gradient(circle_at_26%_90%,rgba(248,223,135,0.35)_0,transparent_1.5px),radial-gradient(circle_at_76%_88%,rgba(248,223,135,0.35)_0,transparent_1.5px)]"
      />

      {/* Top Section: Crescent Ornament + Bismillah + Verse */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-[clamp(1px,0.5dvh,6px)]">
        <CrescentHeaderOrnament />

        <p
          dir="rtl"
          lang="ar"
          className={`font-[family-name:var(--font-arabic)] py-0.5 text-[clamp(1.65rem,4.5dvh,2.7rem)] leading-[1.48] font-normal drop-shadow-[0_2px_10px_rgba(232,193,82,0.28)] ${GOLD_GRADIENT_TEXT}`}
        >
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
        </p>

        <DiamondDivider />

        <p
          dir="rtl"
          lang="ar"
          className="font-[family-name:var(--font-arabic)] text-[clamp(0.92rem,2.25dvh,1.28rem)] leading-[1.55] text-[#efd072] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]"
        >
          هُدًى لِّلنَّاسِ وَبَيِّنَاتٍ مِّنَ الْهُدَىٰ وَالْفُرْقَانِ
        </p>
      </div>

      {/* Center Section: Glowing Quran on Rehal inside Ornate Gold Frame */}
      <div className="relative z-10 my-[clamp(1px,0.6dvh,8px)] flex min-h-0 flex-1 items-center justify-center">
        <img
          src="/splash-quran-frame.png"
          alt="Quran Kareem on Rehal"
          loading="eager"
          decoding="sync"
          className="aspect-square h-full max-h-[clamp(10.5rem,30dvh,18.5rem)] w-auto max-w-[82vw] rounded-[22px] object-contain [mask-image:radial-gradient(closest-side,#000_82%,transparent_100%)] drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
        />
      </div>

      {/* Lower Content Section: Ayah, Hadith, Urdu, App Title, Author, Bottom Tagline */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-[clamp(1px,0.5dvh,6px)]">
        <p
          dir="rtl"
          lang="ar"
          className={`font-[family-name:var(--font-arabic)] text-[clamp(1.2rem,3dvh,1.75rem)] leading-[1.45] drop-shadow-[0_1px_8px_rgba(232,193,82,0.22)] ${GOLD_GRADIENT_TEXT}`}
        >
          وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
        </p>

        <DiamondDivider />

        <p
          dir="rtl"
          lang="ar"
          className="font-[family-name:var(--font-arabic)] text-[clamp(0.98rem,2.35dvh,1.35rem)] leading-[1.48] text-[#f2d478] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]"
        >
          خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
        </p>

        <p
          dir="rtl"
          lang="ur"
          className="font-[family-name:var(--font-urdu)] py-0.5 text-[clamp(0.88rem,2.05dvh,1.16rem)] leading-[1.65] text-[#ebd07d]"
        >
          تم میں بہترین وہ ہے جو قرآن سیکھے اور سکھائے
        </p>

        <DiamondDivider wide />

        <h1 className="mt-[clamp(1px,0.25dvh,4px)] font-serif text-[clamp(1.7rem,4.3dvh,2.45rem)] leading-[1.1] font-semibold tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
          <span className="text-white">Al-Quran</span>{' '}
          <span className={GOLD_GRADIENT_TEXT}>Kareem</span>
        </h1>

        <p className="font-serif text-[clamp(0.74rem,1.7dvh,0.92rem)] font-medium tracking-[0.14em] text-[#e8c662]">
          Made by Rehan Ali Rush
        </p>

        <p
          dir="rtl"
          lang="ur"
          className="font-[family-name:var(--font-urdu)] py-0.5 text-[clamp(0.92rem,2.15dvh,1.18rem)] leading-[1.6] text-[#efd072]"
        >
          ریحان علی رش نے بنایا
        </p>

        {/* Bottom ornament bar */}
        <div className="mt-[clamp(1px,0.45dvh,6px)] flex w-full items-center justify-center gap-2 pt-0.5">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d8b34d]/80" />
          <p className="whitespace-nowrap font-serif text-[clamp(0.68rem,1.5dvh,0.82rem)] tracking-[0.04em] text-[#eed175]">
            114 Surah <span className="mx-1 text-[#f7dc84]">•</span> Urdu Tarjuma{' '}
            <span className="mx-1 text-[#f7dc84]">•</span> Tilawat
          </p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d8b34d]/80" />
        </div>
      </div>
    </div>
  );
}
