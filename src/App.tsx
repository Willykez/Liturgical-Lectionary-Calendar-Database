import React, { useEffect, useMemo, useState } from 'react';
import { CalendarView } from './components/CalendarView';
import { DailyView } from './components/DailyView';
import { ExplorerView } from './components/ExplorerView';
import { ReferenceView } from './components/ReferenceView';
import { SaintsView } from './components/SaintsView';
import { NavTab, TopBar } from './components/TopBar';
import { normalizeDate, resolveLiturgicalDay } from './lib/liturgy';
import type { LiturgicalConfig } from './types/lectionary';

const CONFIG_STORAGE_KEY = 'kalenda-liturujia-config-v1';

const DEFAULT_CONFIG: LiturgicalConfig = {
  keepThursdaySolemnities: false,
  fixedEpiphanyJan6: false,
};

function loadConfig(): LiturgicalConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      keepThursdaySolemnities: Boolean(parsed.keepThursdaySolemnities),
      fixedEpiphanyJan6: Boolean(parsed.fixedEpiphanyJan6),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function App() {
  const today = useMemo(() => normalizeDate(new Date()), []);
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [activeTab, setActiveTab] = useState<NavTab>('leo');
  const [config, setConfig] = useState<LiturgicalConfig>(loadConfig);

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota / iframe restrictions
    }
  }, [config]);

  const resolvedDay = useMemo(
    () => resolveLiturgicalDay(selectedDate, config),
    [selectedDate, config]
  );

  const handleSelectDateAndView = (date: Date) => {
    setSelectedDate(normalizeDate(date));
    setActiveTab('leo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToday = () => {
    setSelectedDate(today);
    setActiveTab('leo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onJumpToday={handleJumpToday}
      />

      <main className="flex-1">
        {activeTab === 'leo' && (
          <DailyView
            day={resolvedDay}
            config={config}
            onChangeDate={setSelectedDate}
            onChangeConfig={setConfig}
            onOpenReference={() => {
              setActiveTab('rejea');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCalendar={() => {
              setActiveTab('kalenda');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'kalenda' && (
          <CalendarView
            selectedDate={selectedDate}
            today={today}
            config={config}
            onSelectDate={handleSelectDateAndView}
          />
        )}

        {activeTab === 'watakatifu' && (
          <SaintsView
            activeYear={selectedDate.getFullYear()}
            config={config}
            onSelectDate={handleSelectDateAndView}
          />
        )}

        {activeTab === 'maktaba' && <ExplorerView />}

        {activeTab === 'rejea' && <ReferenceView />}
      </main>

      <footer className="mt-16 border-t border-hairline bg-surface-subtle">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <div>
            Kalenda ya Liturujia · Hazina ya masomo ya Biblia Takatifu kwa Kiswahili
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveTab('rejea');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-ink transition-colors whitespace-nowrap"
            >
              Rejea &amp; Uhakiki wa Data
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
