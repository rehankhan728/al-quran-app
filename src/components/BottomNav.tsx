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
      className="fixed bottom-0 left-0 right-0 z-40 border-t-2 dt-nav-bar pb-safe shadow-[0_-6px_26px_rgba(0,0,0,0.48)] backdrop-blur-md transition-colors"
    >
      {/* Subtle inner accent filigree top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--dt-accent-bright), transparent)',
          opacity: 0.72,
        }}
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
              className="relative flex min-h-[62px] flex-col items-center justify-center gap-1 px-1 py-2 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dt-accent-bright)]"
              style={{
                color: isActive ? 'var(--dt-accent-bright)' : 'var(--dt-text-muted)',
              }}
            >
              {isActive && (
                <>
                  {/* Glowing accent active-tab bar */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[3px] w-11 -translate-x-1/2 rounded-b-full"
                    style={{
                      background:
                        'linear-gradient(90deg, var(--dt-accent-deep), var(--dt-accent-bright), var(--dt-accent-deep))',
                      boxShadow: '0 0 12px var(--dt-glow), 0 2px 8px var(--dt-glow)',
                    }}
                  />
                  {/* Soft accent aura behind active icon */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1.5 inset-y-1.5 rounded-xl border"
                    style={{
                      borderColor: 'var(--dt-accent-border)',
                      background: 'linear-gradient(180deg, var(--dt-accent-soft), transparent)',
                    }}
                  />
                </>
              )}
              <Icon
                className={`relative z-10 h-5 w-5 transition-transform duration-200 ${
                  isActive
                    ? 'scale-105 stroke-[2.2] drop-shadow-[0_0_8px_rgba(255,230,148,0.5)]'
                    : 'stroke-[1.8]'
                }`}
                aria-hidden="true"
              />
              <span
                className={`relative z-10 text-[10px] sm:text-[11px] leading-none whitespace-nowrap tracking-wide ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
                style={{ color: isActive ? 'var(--dt-accent-bright)' : 'var(--dt-text-muted)' }}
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
