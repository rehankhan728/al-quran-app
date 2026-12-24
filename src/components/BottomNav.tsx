import { BookOpen, CircleDot, Clock, HeartHandshake, Home, Moon } from 'lucide-react';
import type { ComponentType } from 'react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'quran', label: 'Quran', icon: BookOpen },
  { id: 'duas', label: 'Duas', icon: HeartHandshake },
  { id: 'tasbeeh', label: 'Tasbeeh', icon: CircleDot },
  { id: 'prayer', label: 'Prayer', icon: Clock },
  { id: 'ramzan', label: 'Ramzan', icon: Moon },
];

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#d4af37]/75 bg-gradient-to-b from-[#083022] via-[#052318] to-[#031710] pb-safe shadow-[0_-6px_26px_rgba(3,23,16,0.48)] backdrop-blur-md"
    >
      {/* Subtle inner golden filigree top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#f6df8f]/75 to-transparent"
      />
      <div className="mx-auto grid max-w-4xl grid-cols-6">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 py-2 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#f0cf6e] ${
                isActive
                  ? 'text-[#f8dc82]'
                  : 'text-[#cfa94b]/80 hover:text-[#f2d479]'
              }`}
            >
              {isActive && (
                <>
                  {/* Glowing golden active-tab bar */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[3px] w-11 -translate-x-1/2 rounded-b-full bg-gradient-to-r from-[#c89d2c] via-[#fff0ad] to-[#c89d2c] shadow-[0_0_12px_rgba(248,220,130,0.95),0_2px_8px_rgba(212,175,55,0.75)]"
                  />
                  {/* Soft golden aura behind active icon */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1.5 inset-y-1.5 rounded-xl border border-[#d4af37]/30 bg-gradient-to-b from-[#d4af37]/20 to-transparent"
                  />
                </>
              )}
              <Icon
                className={`relative z-10 h-5 w-5 transition-transform duration-200 ${
                  isActive
                    ? 'scale-105 stroke-[2.2] drop-shadow-[0_0_8px_rgba(248,220,130,0.7)]'
                    : 'stroke-[1.8]'
                }`}
                aria-hidden="true"
              />
              <span
                className={`relative z-10 text-[10px] sm:text-[11px] leading-none whitespace-nowrap tracking-wide ${
                  isActive ? 'font-bold text-[#fae497]' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
