import React from 'react';
import { Menu, X } from 'lucide-react';
import { Button, FOCUS_RING } from './ui';

export type NavTab = 'leo' | 'kalenda' | 'watakatifu' | 'maktaba' | 'rejea';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onJumpToday: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'leo', label: 'Leo' },
  { id: 'kalenda', label: 'Kalenda' },
  { id: 'watakatifu', label: 'Watakatifu' },
  { id: 'maktaba', label: 'Maktaba' },
  { id: 'rejea', label: 'Rejea' },
];

export const TopBar: React.FC<TopBarProps> = ({ activeTab, onSelectTab, onJumpToday }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('leo')}
          className={`font-serif text-[22px] font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 rounded-sm ${FOCUS_RING}`}
        >
          Kalenda ya Liturujia
        </button>

        {/* Zone 2: 5 clean single-line navigation links aligned to full header height */}
        <nav
          aria-label="Urambazaji mkuu"
          className="hidden md:flex items-stretch h-full gap-7 text-sm font-medium text-ink-muted"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`relative inline-flex items-center transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink ${
                  isActive ? 'text-ink font-semibold' : 'hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-ink"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="primary"
            onClick={() => {
              onJumpToday();
              setMobileOpen(false);
            }}
            className="hidden sm:inline-flex"
          >
            Siku ya Leo
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Funga menyu' : 'Fungua menyu'}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 text-ink rounded-md hover:bg-surface-active transition-colors ${FOCUS_RING}`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Urambazaji wa simu"
          className="md:hidden border-t border-hairline bg-canvas px-5 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors ${FOCUS_RING} ${
                  isActive
                    ? 'bg-surface-active text-ink font-semibold'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <Button
            variant="primary"
            onClick={() => {
              onJumpToday();
              setMobileOpen(false);
            }}
            className="mt-2 w-full h-10 text-sm"
          >
            Siku ya Leo
          </Button>
        </nav>
      )}
    </header>
  );
};
