import { type ComponentType, type MutableRefObject, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock,
  HeartHandshake,
  Home,
  Loader2,
  MapPin,
  Moon,
  Search,
  X,
} from 'lucide-react';
import {
  CITIES_LIST,
  getCitySubtitle,
  getProvinceLocations,
  ISLAMABAD_LOCATION,
  matchesLocationQuery,
  type PakistanProvince,
  PROVINCES_META,
  ROUNDU_PLACES,
} from '../data/cities';
import type { AzanTradition, CityLocation, TabId } from '../types';

type DrillView =
  | { level: 'provinces' }
  | { level: 'province'; province: PakistanProvince }
  | { level: 'roundu' };

interface LocationSelectorScreenProps {
  open: boolean;
  location: CityLocation;
  activeTab: TabId;
  tradition?: AzanTradition;
  onSelectLocation: (city: CityLocation) => void;
  onClose: () => void;
  onNavigateTab: (tab: TabId) => void;
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
}

const BOTTOM_NAV_ITEMS: { id: TabId; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'quran', label: 'Quran', icon: BookOpen },
  { id: 'duas', label: 'Duas', icon: HeartHandshake },
  { id: 'tasbeeh', label: 'Tasbeeh', icon: CircleDot },
  { id: 'prayer', label: 'Prayer', icon: Clock },
  { id: 'ramzan', label: 'Ramzan', icon: Moon },
];

export function LocationSelectorScreen({
  open,
  location,
  activeTab,
  tradition = 'sunni',
  onSelectLocation,
  onClose,
  onNavigateTab,
  backHandlerRef,
}: LocationSelectorScreenProps) {
  const [view, setView] = useState<DrillView>({ level: 'provinces' });
  const [search, setSearch] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setView({ level: 'provinces' });
      setSearch('');
      setGpsMsg(null);
    }
  }, [open]);

  // Handle back step: Roundu -> GB -> Provinces -> Close
  const handleBack = () => {
    if (search.trim().length > 0) {
      setSearch('');
      return;
    }
    if (view.level === 'roundu') {
      setView({ level: 'province', province: 'Gilgit-Baltistan' });
      return;
    }
    if (view.level === 'province') {
      setView({ level: 'provinces' });
      return;
    }
    onClose();
  };

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (!open) return false;
      handleBack();
      return true;
    };
    return () => {
      backHandlerRef.current = null;
    };
  });

  const isSelectedCityInProvince = (prov: PakistanProvince) => {
    return location.province === prov;
  };

  const isSelectedCityInRoundu = () => {
    return location.parentRegion === 'Roundu' || location.id === 'roundu';
  };

  const searchQuery = search.trim();

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    const q = searchQuery.toLowerCase();
    // Filter all selectable cities + Roundu villages so typing "Stak" or "Istak" finds "Stak Nala (Istak)"
    const matches = CITIES_LIST.filter((c) => matchesLocationQuery(c, q));
    // Put exact/startsWith matches first for instant clarity
    return [...matches].sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aStarts = aName.startsWith(q) ? 0 : aName.includes(q) ? 1 : 2;
      const bStarts = bName.startsWith(q) ? 0 : bName.includes(q) ? 1 : 2;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.name.localeCompare(b.name);
    });
  }, [searchQuery]);

  const currentList = useMemo(() => {
    if (view.level === 'province') {
      return getProvinceLocations(view.province);
    }
    if (view.level === 'roundu') {
      return ROUNDU_PLACES;
    }
    return [];
  }, [view]);

  const handleUseGPS = () => {
    if (!('geolocation' in navigator)) {
      setGpsMsg('GPS available nahi hai. List se select karein.');
      return;
    }
    setGpsLoading(true);
    setGpsMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const gpsCity: CityLocation = {
          id: 'gps-current',
          name: `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
          country: 'Current Location',
          lat,
          lng,
          defaultMethod: tradition === 'shia' ? 'Tehran' : 'Karachi',
        };
        setGpsLoading(false);
        onSelectLocation(gpsCity);
        onClose();
      },
      () => {
        setGpsLoading(false);
        setGpsMsg('Location permission nahi mili. Suba ya zila select karein.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  if (!open) return null;

  const headerKicker =
    view.level === 'provinces'
      ? 'SELECT YOUR'
      : view.level === 'roundu'
        ? 'GILGIT-BALTISTAN'
        : view.province.toUpperCase();

  const headerTitle =
    view.level === 'provinces'
      ? 'Location'
      : view.level === 'roundu'
        ? 'Roundu'
        : view.province;

  const headerSubtitle =
    view.level === 'provinces'
      ? 'Pehle Suba Chunen'
      : view.level === 'roundu'
        ? '15 Ilaqe · Apna Gaon Chunen'
        : view.province === 'Gilgit-Baltistan'
          ? '17 Ilaqe Chunen'
          : `${currentList.length} Zila · A se Z`;

  const headerCaption =
    view.level === 'provinces'
      ? 'Apna suba / ilaqa select karein'
      : view.level === 'roundu'
        ? 'Namaz ke auqaat usi ilaqe ke mutabiq aayenge'
        : view.province === 'Gilgit-Baltistan'
          ? 'Roundu par tap karke 15 gaon dekhein'
          : 'Apna zila select karein';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Location"
      className="fixed inset-0 z-[60] flex flex-col bg-[#060605] text-[#f9f2dc]"
    >
      {/* Ambient Obsidian & Gold Starry Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#2a2008_0%,#0f0c05_42%,#050504_100%)]" />
        {/* Delicate gold stars */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_12%,rgba(246,216,120,0.65)_0,transparent_1.5px),radial-gradient(circle_at_28%_22%,rgba(246,216,120,0.35)_0,transparent_1px),radial-gradient(circle_at_72%_9%,rgba(246,216,120,0.55)_0,transparent_1.4px),radial-gradient(circle_at_88%_18%,rgba(246,216,120,0.45)_0,transparent_1.2px),radial-gradient(circle_at_6%_35%,rgba(246,216,120,0.3)_0,transparent_1px),radial-gradient(circle_at_94%_36%,rgba(246,216,120,0.32)_0,transparent_1.1px),radial-gradient(circle_at_52%_6%,rgba(246,216,120,0.5)_0,transparent_1.3px)]" />
        {/* Subtle gold geometric circle behind header */}
        <svg
          viewBox="0 0 220 220"
          fill="none"
          className="absolute left-1/2 -top-12 h-72 w-72 -translate-x-1/2 opacity-[0.09]"
        >
          <g stroke="#d4af37" strokeWidth="1">
            <circle cx="110" cy="110" r="102" />
            <circle cx="110" cy="110" r="78" />
            <rect x="46" y="46" width="128" height="128" />
            <rect x="46" y="46" width="128" height="128" transform="rotate(45 110 110)" />
          </g>
        </svg>
        {/* Soft golden crescent moon accent top right */}
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="absolute right-14 top-4 h-12 w-12 opacity-65 drop-shadow-[0_0_12px_rgba(242,207,102,0.55)]"
        >
          <defs>
            <linearGradient id="loc-gold-moon" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff4c4" />
              <stop offset="55%" stopColor="#e5c158" />
              <stop offset="100%" stopColor="#9f7719" />
            </linearGradient>
          </defs>
          <path
            d="M36 8 C20 11 11 26 14 41 C17 55 31 62 46 58 C51 57 55 54 58 51 C46 55 33 50 28 39 C24 28 28 15 38 9 Z"
            fill="url(#loc-gold-moon)"
          />
        </svg>
      </div>

      {/* Scrollable Main Body */}
      <div className="relative z-10 flex-1 overflow-y-auto pb-24">
        <div className="mx-auto max-w-lg px-4 pt-[max(env(safe-area-inset-top,0px),14px)]">
          {/* Top Header Row: Left < Circle | Center Headings | Right Pin Circle */}
          <header className="relative flex items-start justify-between gap-2 pb-2">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Wapas jayein"
              className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/75 bg-[#0e0c08]/95 text-[#f2cf66] shadow-[0_0_12px_rgba(212,175,55,0.2)] transition-transform active:scale-95 hover:border-[#f6d878] hover:bg-[#1a1509] cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.4} />
            </button>

            <div className="min-w-0 flex-1 px-1 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#d4af37]">
                {headerKicker}
              </p>
              <h1 className="mt-0.5 font-serif text-3xl font-bold leading-tight tracking-tight text-[#f6d878] drop-shadow-[0_2px_10px_rgba(212,175,55,0.32)] sm:text-[34px]">
                {headerTitle}
              </h1>
              <p className="mt-0.5 font-serif text-[15px] italic font-medium text-[#e5c158]">
                {headerSubtitle}
              </p>
              <p className="mt-1 text-[11px] text-[#c7b687]/90">
                {headerCaption}
              </p>
            </div>

            <button
              type="button"
              onClick={handleUseGPS}
              disabled={gpsLoading}
              aria-label="Live GPS location use karein"
              title="Live GPS Location"
              className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/75 bg-[#0e0c08]/95 text-[#f2cf66] shadow-[0_0_12px_rgba(212,175,55,0.2)] transition-transform active:scale-95 hover:border-[#f6d878] hover:bg-[#1a1509] disabled:opacity-60 cursor-pointer"
            >
              {gpsLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <MapPin className="h-5 w-5" strokeWidth={2.1} />
              )}
            </button>
          </header>

          {/* Ornamental Gold Divider */}
          <div aria-hidden="true" className="mb-3.5 flex items-center justify-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/45 to-[#d4af37]/80" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#f2cf66] shadow-[0_0_8px_rgba(242,207,102,0.8)]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#d4af37]/45 to-[#d4af37]/80" />
          </div>

          {/* Currently Selected Location Strip */}
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#d4af37]/30 bg-[#100d07]/90 px-3.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f2cf66]" aria-hidden="true" />
              <span className="truncate text-xs text-[#cbb883]">
                Abhi selected:{' '}
                <strong className="font-semibold text-[#fbf2d3]">
                  {location.name}
                  {location.parentRegion ? ` · ${location.parentRegion}` : location.province ? `, ${location.province}` : ''}
                </strong>
              </span>
            </div>
            <span className="shrink-0 rounded-full border border-[#d4af37]/40 bg-[#1d1709] px-2 py-0.5 text-[10px] font-bold text-[#f2cf66]">
              Saved
            </span>
          </div>

          {gpsMsg && (
            <p className="mb-3 rounded-xl border border-[#d4af37]/40 bg-[#1a1407] px-3 py-2 text-center text-xs font-medium text-[#f2cf66]">
              {gpsMsg}
            </p>
          )}

          {/* Global Kala + Sunehra Search Bar */}
          <div className="relative mb-4">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#e5c158]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Suba, zila ya ilaqa talash karein (Stak, Istak...)"
              className="h-12 w-full rounded-full border border-[#d4af37]/60 bg-[#0d0b07] pl-11 pr-10 text-sm text-[#fff6db] placeholder:text-[#a8986b]/80 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65)] focus:border-[#f6d878] focus:outline-none focus:ring-2 focus:ring-[#d4af37]/25"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#e5c158] hover:bg-[#1f190b] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* ---------- SEARCH RESULTS (Global across all provinces, districts & Roundu) ---------- */}
          {searchQuery ? (
            <div className="space-y-2.5">
              <div className="px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#d4af37]">
                Talash ke nataij ({searchResults.length})
              </div>
              {searchResults.length > 0 ? (
                searchResults.map((city) => {
                  const isSelected = city.id === location.id;
                  const isRounduHub = city.id === 'roundu';
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        if (isRounduHub) {
                          setSearch('');
                          setView({ level: 'roundu' });
                          return;
                        }
                        onSelectLocation(city);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all active:scale-[0.99] cursor-pointer ${
                        isSelected
                          ? 'border-[#f6d878] bg-gradient-to-r from-[#221b09] via-[#171207] to-[#201908] shadow-[0_0_18px_rgba(229,193,88,0.28)]'
                          : 'border-[#d4af37]/35 bg-gradient-to-r from-[#110f0a] to-[#15120b] hover:border-[#e5c158]/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[15px] font-bold text-[#fff8e4]">
                          {city.name}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#c7b278]">
                          {getCitySubtitle(city)}
                        </div>
                      </div>
                      {isRounduHub ? (
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="flex h-8 min-w-[38px] items-center justify-center rounded-lg bg-gradient-to-br from-[#f6d878] via-[#d9b23d] to-[#aa8018] px-2 text-xs font-extrabold text-[#0b0905]">
                            15
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/65 bg-[#0c0a06] text-[#f2cf66]">
                            <ChevronRight className="h-4 w-4" />
                          </span>
                        </div>
                      ) : isSelected ? (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f6d878] to-[#b88b1e] text-[#090805] shadow-[0_0_12px_rgba(242,207,102,0.55)]">
                          <Check className="h-4 w-4 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/40 text-[#d4af37]/80">
                          <ChevronRight className="h-4 w-4" />
                        </span>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-[#d4af37]/25 bg-[#100e09] px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-[#f2cf66]">Koi jagah nahi mili</p>
                  <p className="mt-1 text-xs text-[#b8a572]">
                    Doosra naam likh kar search karein (jaise Stak, Istak, Lahore, Skardu).
                  </p>
                </div>
              )}
            </div>
          ) : view.level === 'provinces' ? (
            /* ---------- LEVEL 1: 7 PROVINCE CARDS (KALA + SUNEHRA) ---------- */
            <div className="space-y-3">
              {PROVINCES_META.map((prov) => {
                const activeProvince = isSelectedCityInProvince(prov.id);
                const isIslamabadSelected = prov.isDirectSelect && location.id === ISLAMABAD_LOCATION.id;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => {
                      if (prov.isDirectSelect) {
                        onSelectLocation(ISLAMABAD_LOCATION);
                        onClose();
                      } else {
                        setView({ level: 'province', province: prov.id });
                      }
                    }}
                    className={`group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border p-3 text-left transition-all active:scale-[0.99] cursor-pointer ${
                      activeProvince
                        ? 'border-[#f6d878] bg-gradient-to-r from-[#1d1708] via-[#131008] to-[#1e1708] shadow-[0_0_20px_rgba(229,193,88,0.28)]'
                        : 'border-[#d4af37]/50 bg-gradient-to-r from-[#110f0a] via-[#0c0a07] to-[#16120a] shadow-[0_6px_18px_rgba(0,0,0,0.55)] hover:border-[#f2cf66]'
                    }`}
                  >
                    {/* Subtle golden inner corner shimmer */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[3px] rounded-[13px] border border-[#d4af37]/15"
                    />

                    {/* Left Circular Emblem Image */}
                    <div className="relative flex shrink-0 items-center">
                      <div
                        className={`h-[64px] w-[64px] sm:h-[70px] sm:w-[70px] overflow-hidden rounded-full border-2 bg-[#050504] shadow-[0_0_16px_rgba(212,175,55,0.28)] ${
                          activeProvince ? 'border-[#f6d878]' : 'border-[#d4af37]/80'
                        }`}
                      >
                        <img
                          src={prov.image}
                          alt={prov.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    </div>

                    {/* Center Province Name & Count Subtitle */}
                    <div className="relative min-w-0 flex-1 pl-0.5">
                      <div className="flex items-center gap-1.5">
                        <h2 className="truncate font-serif text-[18px] sm:text-[20px] font-bold leading-snug text-[#fff6dc]">
                          {prov.name}
                        </h2>
                        {isIslamabadSelected && (
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f6d878] to-[#b88b1e] text-[#090805]">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-medium tracking-wide text-[#d6c289]">
                        {prov.subtitle}
                      </p>
                    </div>

                    {/* Right Golden Number Box + Circular > Button */}
                    <div className="relative flex shrink-0 items-center gap-2">
                      <div className="flex h-11 min-w-[46px] flex-col items-center justify-center rounded-xl border border-[#ffe699]/60 bg-gradient-to-br from-[#f7dc84] via-[#d7ae3a] to-[#a67c16] px-2 text-[#090805] shadow-[0_4px_12px_rgba(212,175,55,0.35)]">
                        <span
                          className={`font-serif font-extrabold leading-none tabular-nums ${
                            prov.countBadge.length > 2 ? 'text-[14px] tracking-wider' : 'text-[20px]'
                          }`}
                        >
                          {prov.countBadge}
                        </span>
                      </div>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/70 bg-[#0b0905] text-[#f2cf66] transition-transform group-hover:translate-x-0.5">
                        <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* ---------- LEVEL 2 & 3: PROVINCE DISTRICTS / GB 17 / ROUNDU 15 ---------- */
            <div className="space-y-2.5">
              {currentList.map((city, idx) => {
                const isRounduCard = view.level === 'province' && view.province === 'Gilgit-Baltistan' && city.id === 'roundu';
                const isSelected = isRounduCard
                  ? isSelectedCityInRoundu()
                  : city.id === location.id;

                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      if (isRounduCard) {
                        setView({ level: 'roundu' });
                        return;
                      }
                      onSelectLocation(city);
                      onClose();
                    }}
                    className={`group flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all active:scale-[0.99] cursor-pointer ${
                      isSelected
                        ? 'border-[#f6d878] bg-gradient-to-r from-[#221b09] via-[#171207] to-[#201908] shadow-[0_0_18px_rgba(229,193,88,0.3)]'
                        : 'border-[#d4af37]/35 bg-gradient-to-r from-[#110f0a] to-[#15120b] hover:border-[#e5c158]/75'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums ${
                          isSelected
                            ? 'border-[#f6d878] bg-gradient-to-br from-[#f6d878] to-[#b88b1e] text-[#090805]'
                            : 'border-[#d4af37]/40 bg-[#0b0905] text-[#e5c158]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[15px] font-bold text-[#fff8e4]">
                          {city.name}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#c7b278]">
                          {isRounduCard
                            ? '15 Ilaqe · Tap karke kholein'
                            : getCitySubtitle(city)}
                        </div>
                      </div>
                    </div>

                    {isRounduCard ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="flex h-9 min-w-[40px] items-center justify-center rounded-xl border border-[#ffe699]/55 bg-gradient-to-br from-[#f7dc84] via-[#d7ae3a] to-[#a67c16] px-2 font-serif text-base font-extrabold text-[#090805] tabular-nums">
                          15
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/70 bg-[#0b0905] text-[#f2cf66]">
                          <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
                        </span>
                      </div>
                    ) : isSelected ? (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f6d878] to-[#b88b1e] text-[#090805] shadow-[0_0_12px_rgba(242,207,102,0.55)]">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/30 text-[#d4af37]/70 group-hover:border-[#e5c158]">
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Kala + Sunehra 6-Tab Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-20 border-t border-[#d4af37]/45 bg-[#070604]/95 pb-safe shadow-[0_-6px_26px_rgba(0,0,0,0.75)] backdrop-blur-md"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#f6d878]/80 to-transparent"
        />
        <div className="mx-auto grid max-w-4xl grid-cols-6">
          {BOTTOM_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateTab(id);
                }}
                className="relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 transition-all cursor-pointer"
                style={{ color: isActive ? '#f6d878' : '#a8996e' }}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[2.5px] w-10 -translate-x-1/2 rounded-b-full bg-gradient-to-r from-[#a67c16] via-[#f6d878] to-[#a67c16] shadow-[0_0_10px_rgba(242,207,102,0.75)]"
                  />
                )}
                <Icon
                  className={`h-5 w-5 ${
                    isActive
                      ? 'stroke-[2.2] drop-shadow-[0_0_8px_rgba(246,216,120,0.55)]'
                      : 'stroke-[1.75]'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[10px] sm:text-[11px] leading-none whitespace-nowrap tracking-wide ${
                    isActive ? 'font-bold text-[#f6d878]' : 'font-medium text-[#b3a47a]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
