import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Globe, Loader2, MapPin, Target } from 'lucide-react';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  findNearestCity,
  formatCoordinates,
  getDirectionName,
  LAHORE_DEFAULT,
  normalizeAngleDelta,
} from '../utils/qibla';

interface QiblaViewProps {
  onBack: () => void;
}

interface QiblaLocation {
  city: string;
  country: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

type OrientationEventWithWebkit = DeviceOrientationEvent & {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

type DeviceOrientationStatic = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

const COMPASS_LABELS: { deg: number; text: string }[] = [
  { deg: 0, text: '0°' },
  { deg: 30, text: '30°' },
  { deg: 120, text: '120°' },
  { deg: 150, text: '150°' },
  { deg: 180, text: '180°' },
  { deg: 210, text: '210°' },
  { deg: 270, text: '270°' },
  { deg: 330, text: '330°' },
];

const CARDINAL_LABELS: { deg: number; text: string }[] = [
  { deg: 0, text: 'N' },
  { deg: 90, text: 'E' },
  { deg: 180, text: 'S' },
  { deg: 270, text: 'W' },
];

function Kaaba3DIcon({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="kaabaLeft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#262a2d" />
          <stop offset="100%" stopColor="#090b0c" />
        </linearGradient>
        <linearGradient id="kaabaRight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#141719" />
          <stop offset="100%" stopColor="#040506" />
        </linearGradient>
        <linearGradient id="kaabaTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3a4044" />
          <stop offset="100%" stopColor="#181c1f" />
        </linearGradient>
        <linearGradient id="kaabaGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f4d87e" />
          <stop offset="50%" stopColor="#e5c158" />
          <stop offset="100%" stopColor="#b8902a" />
        </linearGradient>
      </defs>
      {/* Subtle ground shadow */}
      <ellipse cx="32" cy="57" rx="22" ry="4.5" fill="rgba(0,0,0,0.45)" />
      {/* Top isometric face */}
      <polygon points="32,8 55,20 32,32 9,20" fill="url(#kaabaTop)" stroke="#e5c158" strokeOpacity="0.45" strokeWidth="1" />
      {/* Left isometric face */}
      <polygon points="9,20 32,32 32,56 9,44" fill="url(#kaabaLeft)" stroke="#e5c158" strokeOpacity="0.35" strokeWidth="1" />
      {/* Right isometric face */}
      <polygon points="55,20 32,32 32,56 55,44" fill="url(#kaabaRight)" stroke="#e5c158" strokeOpacity="0.35" strokeWidth="1" />
      {/* Golden Kiswah Hizam band */}
      <polygon points="9,27 32,39 32,43.5 9,31.5" fill="url(#kaabaGold)" />
      <polygon points="55,27 32,39 32,43.5 55,31.5" fill="#d4ab3f" />
      {/* Decorative small gold arches along Kiswah */}
      <line x1="15" y1="30" x2="15" y2="34.5" stroke="#5d4206" strokeWidth="0.9" strokeOpacity="0.55" />
      <line x1="21" y1="33" x2="21" y2="37.5" stroke="#5d4206" strokeWidth="0.9" strokeOpacity="0.55" />
      <line x1="27" y1="36" x2="27" y2="40.5" stroke="#5d4206" strokeWidth="0.9" strokeOpacity="0.55" />
      <line x1="38" y1="36" x2="38" y2="40.5" stroke="#5d4206" strokeWidth="0.9" strokeOpacity="0.55" />
      <line x1="44" y1="33" x2="44" y2="37.5" stroke="#5d4206" strokeWidth="0.9" strokeOpacity="0.55" />
      <line x1="50" y1="30" x2="50" y2="34.5" stroke="#5d4206" strokeWidth="0.9" strokeOpacity="0.55" />
      {/* Golden Kaaba Door (Multazam) */}
      <polygon points="39,40 46,36.4 46,48.5 39,52.2" fill="url(#kaabaGold)" stroke="#6d4f0a" strokeWidth="0.8" />
    </svg>
  );
}

function MosqueSilhouette({ className = 'h-12 w-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 68" className={className} aria-hidden="true" fill="none">
      {/* Left minaret */}
      <path d="M12 62V26l4-10 4 10v36H12z" fill="#e5c158" fillOpacity="0.28" stroke="#e5c158" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M16 12v4" stroke="#f0cd6e" strokeWidth="1.2" strokeLinecap="round" />
      {/* Right minaret */}
      <path d="M100 62V26l4-10 4 10v36h-8z" fill="#e5c158" fillOpacity="0.28" stroke="#e5c158" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M104 12v4" stroke="#f0cd6e" strokeWidth="1.2" strokeLinecap="round" />
      {/* Side domes */}
      <path d="M24 62V44c0-7 6-12 12-12s12 5 12 12v18H24z" fill="#e5c158" fillOpacity="0.22" />
      <path d="M72 62V44c0-7 6-12 12-12s12 5 12 12v18H72z" fill="#e5c158" fillOpacity="0.22" />
      {/* Central grand dome */}
      <path
        d="M39 62V40c0-13 10-22 21-26 11 4 21 13 21 26v22H39z"
        fill="#e5c158"
        fillOpacity="0.32"
        stroke="#f0cd6e"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      {/* Crescent finial */}
      <circle cx="60" cy="9" r="3.2" stroke="#f0cd6e" strokeWidth="1.3" />
      <path d="M60 12v3" stroke="#f0cd6e" strokeWidth="1.2" />
      {/* Central archway */}
      <path d="M53 62V50c0-5 7-9 7-9s7 4 7 9v12H53z" fill="#062017" fillOpacity="0.85" />
      {/* Base line */}
      <line x1="6" y1="62" x2="114" y2="62" stroke="#f0cd6e" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function getPolarPoint(radius: number, angleDeg: number, cx = 180, cy = 180) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export function QiblaView({ onBack }: QiblaViewProps) {
  const [loc, setLoc] = useState<QiblaLocation>({
    city: LAHORE_DEFAULT.city,
    country: LAHORE_DEFAULT.country,
    lat: LAHORE_DEFAULT.lat,
    lng: LAHORE_DEFAULT.lng,
    isDefault: true,
  });
  const [locLoading, setLocLoading] = useState(true);
  const [locNote, setLocNote] = useState<string | null>(null);

  const [rawHeading, setRawHeading] = useState<number | null>(null);
  const [smoothHeading, setSmoothHeading] = useState<number>(0);
  const lastSmoothRef = useRef<number | null>(null);
  const [needsCompassPermission, setNeedsCompassPermission] = useState(false);
  const [compassDenied, setCompassDenied] = useState(false);
  const wasAlignedRef = useRef(false);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(loc.lat, loc.lng),
    [loc.lat, loc.lng]
  );
  const roundedBearing = Math.round(qiblaBearing);
  const directionName = useMemo(() => getDirectionName(qiblaBearing), [qiblaBearing]);
  const distanceKm = useMemo(
    () => Math.round(calculateDistanceToKaabaKm(loc.lat, loc.lng)),
    [loc.lat, loc.lng]
  );
  const coordsLabel = useMemo(() => formatCoordinates(loc.lat, loc.lng), [loc.lat, loc.lng]);

  const isAligned = useMemo(() => {
    if (rawHeading === null) return false;
    const diff = normalizeAngleDelta(rawHeading, qiblaBearing);
    return Math.abs(diff) <= 5;
  }, [rawHeading, qiblaBearing]);

  // Vibrate once each time phone newly aligns with exact Qibla
  useEffect(() => {
    if (isAligned && !wasAlignedRef.current) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(120);
        } catch {
          // ignore vibrate restrictions
        }
      }
    }
    wasAlignedRef.current = isAligned;
  }, [isAligned]);

  // Reverse-geocode GPS coordinates to real city/country (falls back silently to nearest bundled city offline)
  const resolveCityName = useCallback(async (lat: number, lng: number) => {
    const nearest = findNearestCity(lat, lng);
    // Start with offline nearest city if within 120 km
    if (nearest.distanceKm <= 120) {
      setLoc({
        city: nearest.city.name,
        country: nearest.city.country,
        lat,
        lng,
        isDefault: false,
      });
    } else {
      setLoc({
        city: 'Aapki Location',
        country: nearest.city.country,
        lat,
        lng,
        isDefault: false,
      });
    }

    // Attempt lightweight reverse geocoding when online
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3500);
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
          { signal: controller.signal }
        );
        window.clearTimeout(timer);
        if (res.ok) {
          const data = (await res.json()) as {
            city?: string;
            locality?: string;
            principalSubdivision?: string;
            countryName?: string;
          };
          const cityName =
            data.city || data.locality || data.principalSubdivision || nearest.city.name;
          const countryName = data.countryName || nearest.city.country;
          setLoc({
            city: cityName,
            country: countryName,
            lat,
            lng,
            isDefault: false,
          });
        }
      } catch {
        // Keep offline resolved city cleanly
      }
    }
  }, []);

  const fetchGPSLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLoc({
        city: LAHORE_DEFAULT.city,
        country: LAHORE_DEFAULT.country,
        lat: LAHORE_DEFAULT.lat,
        lng: LAHORE_DEFAULT.lng,
        isDefault: true,
      });
      setLocNote('GPS available nahi hai — default Lahore, Pakistan dikhaya ja raha hai.');
      setLocLoading(false);
      return;
    }

    setLocLoading(true);
    setLocNote(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setLocLoading(false);
        setLocNote(null);
        void resolveCityName(lat, lng);
      },
      () => {
        setLoc({
          city: LAHORE_DEFAULT.city,
          country: LAHORE_DEFAULT.country,
          lat: LAHORE_DEFAULT.lat,
          lng: LAHORE_DEFAULT.lng,
          isDefault: true,
        });
        setLocNote('Location permission nahi mili — default Lahore, Pakistan set hai.');
        setLocLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60_000 }
    );
  }, [resolveCityName]);

  // Request real GPS on mount
  useEffect(() => {
    fetchGPSLocation();
  }, [fetchGPSLocation]);

  // Process incoming DeviceOrientation reading smoothly
  const handleOrientation = useCallback((event: Event) => {
    const e = event as OrientationEventWithWebkit;
    let heading: number | null = null;

    if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) {
      heading = e.webkitCompassHeading;
    } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
      const screenAngle =
        typeof window.screen?.orientation?.angle === 'number'
          ? window.screen.orientation.angle
          : 0;
      heading = (360 - e.alpha + screenAngle) % 360;
    }

    if (heading === null) return;
    const normalized = ((heading % 360) + 360) % 360;
    setRawHeading(normalized);

    const prev = lastSmoothRef.current;
    if (prev === null) {
      lastSmoothRef.current = normalized;
      setSmoothHeading(normalized);
    } else {
      const currentMod = ((prev % 360) + 360) % 360;
      let delta = normalized - currentMod;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      const nextSmooth = prev + delta;
      lastSmoothRef.current = nextSmooth;
      setSmoothHeading(nextSmooth);
    }
  }, []);

  const attachOrientationListeners = useCallback(() => {
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
  }, [handleOrientation]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return;
    }

    const DOE = DeviceOrientationEvent as DeviceOrientationStatic;
    if (typeof DOE.requestPermission === 'function') {
      setNeedsCompassPermission(true);
      return;
    }

    attachOrientationListeners();
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [attachOrientationListeners, handleOrientation]);

  const requestCompassPermission = useCallback(async () => {
    const DOE = DeviceOrientationEvent as DeviceOrientationStatic;
    if (typeof DOE.requestPermission !== 'function') {
      attachOrientationListeners();
      setNeedsCompassPermission(false);
      return;
    }
    try {
      const res = await DOE.requestPermission();
      if (res === 'granted') {
        setNeedsCompassPermission(false);
        setCompassDenied(false);
        attachOrientationListeners();
      } else {
        setCompassDenied(true);
      }
    } catch {
      setCompassDenied(true);
    }
  }, [attachOrientationListeners]);

  const handleTargetClick = () => {
    fetchGPSLocation();
    if (needsCompassPermission) {
      void requestCompassPermission();
    }
  };

  // Precompute compass tick marks (every 5°)
  const ticks = useMemo(() => {
    const items: { deg: number; x1: number; y1: number; x2: number; y2: number; major: boolean; mid: boolean }[] = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const major = deg % 30 === 0;
      const mid = deg % 15 === 0 && !major;
      const outerR = 160;
      const innerR = major ? 145 : mid ? 150 : 154;
      const p1 = getPolarPoint(outerR, deg);
      const p2 = getPolarPoint(innerR, deg);
      items.push({ deg, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, major, mid });
    }
    return items;
  }, []);

  // Qibla marker position along the compass rim
  const qiblaRimAngle = qiblaBearing;
  const qiblaEdgePos = getPolarPoint(162, qiblaRimAngle);
  const dialRotation = rawHeading !== null ? -smoothHeading : 0;
  const uprightCounterRotation = -dialRotation;

  return (
    <div className="fixed inset-x-0 top-0 bottom-[60px] z-[35] overflow-y-auto bg-gradient-to-b from-[#062017] via-[#092b1f] to-[#051a12] text-[#f3f6f4]">
      {/* Decorative subtle golden radial glow & corner ornaments */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(229,193,88,0.16),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-2 left-2 h-16 w-16 rounded-tl-2xl border-t-2 border-l-2 border-[#e5c158]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-2 right-2 h-16 w-16 rounded-tr-2xl border-t-2 border-r-2 border-[#e5c158]/35"
      />

      <div className="relative mx-auto flex min-h-full w-full max-w-md flex-col px-4 pt-4 pb-6">
        {/* Top bar: Back arrow left, Target button right */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Prayer page"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e5c158]/45 bg-[#0b3124]/90 text-[#f0cd6e] shadow-sm transition-colors hover:border-[#f0cd6e] hover:bg-[#114231] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleTargetClick}
            aria-label="Refresh GPS location and calibrate compass"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e5c158]/45 bg-[#0b3124]/90 text-[#f0cd6e] shadow-sm transition-colors hover:border-[#f0cd6e] hover:bg-[#114231] cursor-pointer"
          >
            {locLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Target className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Center Heading */}
        <div className="mt-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm">
            Qibla Direction
          </h1>
          <p className="font-urdu mt-1 text-xl font-medium text-[#f0cd6e]">
            قبلہ کی سمت
          </p>
        </div>

        {/* Location Card */}
        <div className="mt-4 rounded-2xl border border-[#e5c158]/50 bg-[#0b3124]/90 px-4 py-3 shadow-[0_6px_24px_rgba(0,0,0,0.28)]">
          <div className="flex items-center justify-center gap-2.5">
            <MapPin className="h-5 w-5 shrink-0 text-[#f0cd6e]" aria-hidden="true" />
            <div className="text-center min-w-0">
              <div className="truncate text-base font-bold text-white">
                {locLoading ? 'Location dhoondi ja rahi hai...' : `${loc.city}, ${loc.country}`}
              </div>
              <div className="text-xs font-medium tracking-wide text-[#f0cd6e]/90 tabular-nums">
                {coordsLabel}
              </div>
            </div>
          </div>
          {locNote && (
            <p className="mt-2 rounded-lg bg-[#e5c158]/12 px-2.5 py-1 text-center text-[11px] font-medium text-[#f4d87e]">
              {locNote}
            </p>
          )}
        </div>

        {/* Big Ornate Golden Compass Dial */}
        <div className="relative my-5 flex flex-1 items-center justify-center">
          <div
            className={`relative aspect-square w-full max-w-[332px] select-none transition-shadow duration-300 ${
              isAligned
                ? 'drop-shadow-[0_0_28px_rgba(52,211,153,0.65)]'
                : 'drop-shadow-[0_12px_32px_rgba(0,0,0,0.5)]'
            }`}
          >
            {/* Fixed top golden indicator notch (direction top of phone is facing) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
            >
              <svg width="26" height="18" viewBox="0 0 26 18">
                <polygon
                  points="13,17 2,2 24,2"
                  fill={isAligned ? '#34d399' : '#f0cd6e'}
                  stroke="#062017"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Rotating Dial SVG */}
            <div
              className="h-full w-full transition-transform duration-150 ease-out will-change-transform"
              style={{ transform: `rotate(${dialRotation}deg)` }}
            >
              <svg viewBox="0 0 360 360" className="h-full w-full">
                <defs>
                  <radialGradient id="dialFace" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#124534" />
                    <stop offset="65%" stopColor="#08291e" />
                    <stop offset="100%" stopColor="#051911" />
                  </radialGradient>
                  <linearGradient id="goldBezel" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f8e396" />
                    <stop offset="35%" stopColor="#d9b243" />
                    <stop offset="70%" stopColor="#f0cd6e" />
                    <stop offset="100%" stopColor="#9f781e" />
                  </linearGradient>
                  <linearGradient id="starGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fae8a3" />
                    <stop offset="50%" stopColor="#e5c158" />
                    <stop offset="100%" stopColor="#b08622" />
                  </linearGradient>
                </defs>

                {/* Outer golden bezel ring */}
                <circle
                  cx="180"
                  cy="180"
                  r="174"
                  fill="none"
                  stroke={isAligned ? '#34d399' : 'url(#goldBezel)'}
                  strokeWidth="4.5"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="166"
                  fill="url(#dialFace)"
                  stroke="#e5c158"
                  strokeOpacity="0.65"
                  strokeWidth="1.5"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="142"
                  fill="none"
                  stroke="#e5c158"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="98"
                  fill="none"
                  stroke="#e5c158"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="64"
                  fill="#062017"
                  fillOpacity="0.55"
                  stroke="#e5c158"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />

                {/* Tick marks every 5° */}
                {ticks.map((t) => (
                  <line
                    key={t.deg}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke={t.major ? '#f0cd6e' : '#e5c158'}
                    strokeOpacity={t.major ? 0.95 : t.mid ? 0.6 : 0.35}
                    strokeWidth={t.major ? 2 : t.mid ? 1.3 : 1}
                    strokeLinecap="round"
                  />
                ))}

                {/* Requested degree numbers: 0°, 30°, 120°, 150°, 180°, 210°, 270°, 330° */}
                {COMPASS_LABELS.map(({ deg, text }) => {
                  const pt = getPolarPoint(130, deg);
                  return (
                    <g
                      key={deg}
                      transform={`translate(${pt.x}, ${pt.y}) rotate(${uprightCounterRotation})`}
                    >
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#f0cd6e"
                        fillOpacity="0.92"
                        fontSize="12.5"
                        fontWeight="700"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {text}
                      </text>
                    </g>
                  );
                })}

                {/* Cardinal Letters N, E, S, W */}
                {CARDINAL_LABELS.map(({ deg, text }) => {
                  const pt = getPolarPoint(108, deg);
                  const isNorth = text === 'N';
                  return (
                    <g
                      key={text}
                      transform={`translate(${pt.x}, ${pt.y}) rotate(${uprightCounterRotation})`}
                    >
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={isNorth ? '#fde68a' : '#f0cd6e'}
                        fontSize={isNorth ? '22' : '18'}
                        fontWeight="800"
                      >
                        {text}
                      </text>
                    </g>
                  );
                })}

                {/* Subtle crosshairs behind star */}
                <line x1="180" y1="88" x2="180" y2="272" stroke="#e5c158" strokeOpacity="0.2" strokeWidth="1" />
                <line x1="88" y1="180" x2="272" y2="180" stroke="#e5c158" strokeOpacity="0.2" strokeWidth="1" />

                {/* Center golden 8-pointed Islamic star (Rub el Hizb) */}
                <g transform="translate(180, 180)">
                  <rect
                    x="-34"
                    y="-34"
                    width="68"
                    height="68"
                    fill="#0b3124"
                    stroke="url(#starGold)"
                    strokeWidth="2.4"
                    rx="2"
                  />
                  <rect
                    x="-34"
                    y="-34"
                    width="68"
                    height="68"
                    fill="#0b3124"
                    fillOpacity="0.88"
                    stroke="url(#starGold)"
                    strokeWidth="2.4"
                    rx="2"
                    transform="rotate(45)"
                  />
                  <circle cx="0" cy="0" r="21" fill="none" stroke="#f0cd6e" strokeOpacity="0.65" strokeWidth="1.2" />
                  <circle cx="0" cy="0" r="7" fill="url(#starGold)" />
                  <circle cx="0" cy="0" r="3" fill="#062017" />
                </g>

                {/* Golden Qibla Needle pointing from center toward exact Qibla angle */}
                <g transform={`rotate(${qiblaRimAngle} 180 180)`}>
                  <line
                    x1="180"
                    y1="180"
                    x2="180"
                    y2="34"
                    stroke={isAligned ? '#34d399' : '#f0cd6e'}
                    strokeWidth={isAligned ? '4.5' : '3.5'}
                    strokeLinecap="round"
                  />
                  {/* Golden arrowhead */}
                  <polygon
                    points="180,14 169,39 180,33 191,39"
                    fill={isAligned ? '#34d399' : 'url(#starGold)'}
                    stroke="#062017"
                    strokeWidth="1.2"
                  />
                  {/* Glowing center halo when aligned */}
                  {isAligned && (
                    <circle cx="180" cy="180" r="14" fill="#34d399" fillOpacity="0.28" />
                  )}
                </g>
              </svg>

              {/* 3D Kaaba icon + degree badge placed on compass edge at exact Qibla angle */}
              <div
                className="pointer-events-none absolute z-10 flex flex-col items-center"
                style={{
                  left: `${(qiblaEdgePos.x / 360) * 100}%`,
                  top: `${(qiblaEdgePos.y / 360) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${uprightCounterRotation}deg)`,
                }}
              >
                <div
                  className={`rounded-xl border p-1 transition-all duration-300 ${
                    isAligned
                      ? 'border-emerald-300 bg-emerald-900/95 shadow-[0_0_20px_rgba(52,211,153,0.9)]'
                      : 'border-[#e5c158]/80 bg-[#062017]/95 shadow-[0_4px_14px_rgba(0,0,0,0.55)]'
                  }`}
                >
                  <Kaaba3DIcon className="h-8 w-8" />
                </div>
                <span
                  className={`mt-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold leading-none tabular-nums shadow-sm ${
                    isAligned
                      ? 'border-emerald-300 bg-emerald-600 text-white'
                      : 'border-[#e5c158]/70 bg-[#062017] text-[#f0cd6e]'
                  }`}
                >
                  {roundedBearing}°
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* iOS permission prompt button when required */}
        {needsCompassPermission && (
          <button
            type="button"
            onClick={() => void requestCompassPermission()}
            className="mb-3 w-full rounded-xl border border-[#e5c158] bg-[#e5c158]/20 px-4 py-2.5 text-sm font-bold text-[#f4d87e] transition-colors hover:bg-[#e5c158]/30 cursor-pointer"
          >
            Compass Sensor Enable Karein
          </button>
        )}
        {compassDenied && (
          <p className="mb-3 text-center text-xs text-amber-300">
            Compass sensor permission nahi mili. Settings se allow karein.
          </p>
        )}

        {/* Qibla Angle & Direction Card */}
        <div
          className={`rounded-2xl border px-4 py-3.5 shadow-[0_6px_24px_rgba(0,0,0,0.28)] transition-colors ${
            isAligned
              ? 'border-emerald-400/80 bg-[#0e3f2d]'
              : 'border-[#e5c158]/50 bg-[#0b3124]/90'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Kaaba3DIcon className="h-10 w-10 shrink-0" />
              <div className="text-2xl font-extrabold tracking-tight text-white tabular-nums">
                Qibla: <span className="text-[#f0cd6e]">{roundedBearing}°</span>
              </div>
            </div>
            <div className="text-right text-sm font-bold text-[#f0cd6e] shrink-0">
              {directionName}
            </div>
          </div>
        </div>

        {/* Distance to Makkah Card */}
        <div className="mt-3 rounded-2xl border border-[#e5c158]/50 bg-[#0b3124]/90 px-4 py-3 shadow-[0_6px_24px_rgba(0,0,0,0.28)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5c158]/35 bg-[#062017]">
                <Globe className="h-5 w-5 text-[#f0cd6e]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-emerald-100/85">
                  Makkah se faasla:
                </div>
                <div className="text-2xl font-extrabold leading-tight text-[#f0cd6e] tabular-nums">
                  {distanceKm.toLocaleString('en-US')} km
                </div>
              </div>
            </div>
            <MosqueSilhouette className="h-12 w-20 shrink-0" />
          </div>
        </div>

        {/* Glowing Green Alignment Button — shown ONLY when phone faces exact Qibla */}
        {isAligned && (
          <div className="mt-3.5">
            <div
              role="status"
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 px-5 py-3.5 text-center text-base font-extrabold text-white shadow-[0_0_24px_rgba(52,211,153,0.75)]"
            >
              <span className="sr-only">Aligned:</span>
              <span>✅ Aap Qibla ki taraf hain</span>
            </div>
          </div>
        )}

        {/* Bottom calibration instruction */}
        <p className="mt-4 text-center text-xs font-medium text-[#f0cd6e]/80">
          Compass ko flat rakhein aur phone ko ghumayein
        </p>
      </div>
    </div>
  );
}
