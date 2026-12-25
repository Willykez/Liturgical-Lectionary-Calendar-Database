import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { getAllIndexedReadings, SEASON_LABELS } from '../lib/liturgy';
import type { SeasonKey } from '../types/lectionary';

const SEASONS: { key: SeasonKey | 'all'; label: string }[] = [
  { key: 'all', label: 'Misimu Yote' },
  { key: 'majilio', label: 'Majilio' },
  { key: 'noeli', label: 'Noeli' },
  { key: 'kwaresima', label: 'Kwaresima' },
  { key: 'pasaka', label: 'Pasaka' },
  { key: 'muda_wa_kawaida', label: 'Muda wa Kawaida' },
  { key: 'sikukuu_maalum', label: 'Sikukuu Maalum' },
];

export const ExplorerView: React.FC = () => {
  const [season, setSeason] = useState<SeasonKey | 'all'>('all');
  const [cycleFilter, setCycleFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(40);

  const allItems = useMemo(() => getAllIndexedReadings(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (season !== 'all' && item.season !== season) return false;
      if (cycleFilter !== 'all' && item.cycle !== cycleFilter) return false;
      if (q && !item.searchText.includes(q)) return false;
      return true;
    });
  }, [allItems, season, cycleFilter, query]);

  const visible = filtered.slice(0, limit);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
      <div className="pb-6 border-b border-[#E5E0D6]">
        <div className="text-xs font-medium text-[#6B645B] tabular-nums">
          Rekodi {allItems.length} za masomo · Utafutaji wa maandiko yote
        </div>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
          Maktaba ya Leksionari
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#57534E] max-w-2xl leading-relaxed">
          Tafuta nukuu yoyote ya Biblia (k.m. &ldquo;Yohana 3:16&rdquo;, &ldquo;Isaya 53&rdquo;,
          &ldquo;Zaburi 23&rdquo;) au vinjari masomo yote kwa msimu na mzunguko wa mwaka.
        </p>
      </div>

      {/* Season filter tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-1 p-1 bg-[#F3F0EA] border border-[#E5E0D6] rounded-lg w-fit">
        {SEASONS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => {
              setSeason(s.key);
              setLimit(40);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              season === s.key
                ? 'bg-white text-[#1C1917] shadow-xs'
                : 'text-[#6B645B] hover:text-[#1C1917]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Search + Cycle filter */}
      <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(40);
            }}
            placeholder="Tafuta kitabu, sura, au tukio (mf. Marko 1, Zaburi 91)..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917]"
          />
        </div>

        <select
          aria-label="Chuja kwa mzunguko"
          value={cycleFilter}
          onChange={(e) => {
            setCycleFilter(e.target.value);
            setLimit(40);
          }}
          className="h-10 px-3 text-sm bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] cursor-pointer"
        >
          <option value="all">Mizunguko yote</option>
          <option value="A">Mwaka A (Dominika)</option>
          <option value="B">Mwaka B (Dominika)</option>
          <option value="C">Mwaka C (Dominika)</option>
          <option value="I">Mzunguko I (Siku za Wiki)</option>
          <option value="II">Mzunguko II (Siku za Wiki)</option>
        </select>
      </div>

      <div className="mt-5 text-xs text-[#6B645B] tabular-nums">
        Inaonyesha matokeo {visible.length} kati ya {filtered.length}
      </div>

      {/* Results table */}
      {visible.length === 0 ? (
        <div className="mt-4 bg-white border border-[#E5E0D6] rounded-lg p-10 text-center text-[#6B645B]">
          Hakuna masomo yaliyopatikana kwa utafutaji huo.
        </div>
      ) : (
        <div className="mt-4 bg-white border border-[#E5E0D6] rounded-lg divide-y divide-[#E5E0D6]">
          {visible.map((item) => {
            const r = item.reading;
            const gospelText =
              r.INJILI ||
              r.INJILI_MISA_YA_MATESO ||
              (r.INJILI_mwaka_A ? `A: ${r.INJILI_mwaka_A} / B: ${r.INJILI_mwaka_B} / C: ${r.INJILI_mwaka_C}` : '');

            return (
              <div key={item.id} className="p-5 hover:bg-[#FCFBF8] transition-colors">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B645B]">
                  <span className="font-medium text-[#1C1917]">{SEASON_LABELS[item.season]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{item.entryLabel}</span>
                  {item.cycle && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">Mwaka/Mzunguko {item.cycle}</span>
                    </>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                      Somo la 1
                    </div>
                    <div className="font-serif text-[17px] text-[#1C1917] mt-0.5">
                      {r.SOMO_LA_KWANZA}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                      Wimbo
                    </div>
                    <div className="font-serif text-[17px] text-[#1C1917] mt-0.5">
                      {r.WIMBO_WA_KATIKATI}
                    </div>
                  </div>
                  {r.SOMO_LA_PILI && (
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                        Somo la 2
                      </div>
                      <div className="font-serif text-[17px] text-[#1C1917] mt-0.5">
                        {r.SOMO_LA_PILI}
                      </div>
                    </div>
                  )}
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]">
                      Injili
                    </div>
                    <div className="font-serif text-[17px] font-medium text-[#1C1917] mt-0.5">
                      {r.INJILI_MSAFARA ? `Msafara: ${r.INJILI_MSAFARA} · Mateso: ${gospelText}` : gospelText}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > limit && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + 40)}
            className="px-5 py-2.5 text-sm font-medium text-[#1C1917] bg-white border border-[#E5E0D6] rounded-md hover:bg-[#F3F0EA] transition-colors cursor-pointer"
          >
            Onyesha Zaidi ({filtered.length - limit} zimebaki)
          </button>
        </div>
      )}
    </div>
  );
};
