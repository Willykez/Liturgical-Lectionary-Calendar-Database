import React from 'react';
import { Menu, X } from 'lucide-react';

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
    <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5E0D6]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('leo')}
          className="font-serif text-[22px] font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1C1917]"
        >
          Kalenda ya Liturujia
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Urambazaji mkuu"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B645B]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1C1917] ${
                  isActive
                    ? 'text-[#1C1917] font-semibold'
                    : 'hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#1C1917]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onJumpToday();
              setMobileOpen(false);
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium tracking-wide text-[#FAF8F4] bg-[#1C1917] rounded-md hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
          >
            Siku ya Leo
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Funga menyu' : 'Fungua menyu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1C1917] rounded-md hover:bg-[#EFECE5] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Urambazaji wa simu"
          className="md:hidden border-t border-[#E5E0D6] bg-[#FAF8F4] px-5 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EFECE5] text-[#1C1917] font-semibold'
                    : 'text-[#6B645B] hover:text-[#1C1917] hover:bg-[#F3F0EA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              onJumpToday();
              setMobileOpen(false);
            }}
            className="mt-2 w-full px-4 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#1C1917] rounded-md hover:bg-[#332E2A] transition-colors cursor-pointer"
          >
            Siku ya Leo
          </button>
        </nav>
      )}
    </header>
  );
};
