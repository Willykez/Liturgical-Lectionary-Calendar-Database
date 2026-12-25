import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  COLOR_META,
  lectionary,
  parseSwahiliMonthDay,
  resolveYearForSaint,
  SWAHILI_MONTHS,
} from '../lib/liturgy';
import type { LiturgicalColorKey } from '../types/lectionary';

interface SaintsViewProps {
  activeYear: number;
  onSelectDate: (date: Date) => void;
}

const RANKS = ['Zote', 'Sikukuu Kuu', 'Sikukuu', 'Kumbukumbu', 'Kumbukumbu ya Hiari'] as const;

export const SaintsView: React.FC<SaintsViewProps> = ({ activeYear, onSelectDate }) => {
  const [query, setQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('Zote');
  const [selectedRank, setSelectedRank] = useState<string>('Zote');
  const [selectedCommon, setSelectedCommon] = useState<string>('Zote');

  const commonsMap = lectionary.misa_za_kawaida_za_watakatifu || {};
  const commonOptions = Object.entries(commonsMap);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lectionary.kalenda_ya_watakatifu.filter((saint) => {
      if (selectedMonth !== 'Zote' && !saint.tarehe.startsWith(selectedMonth)) return false;
      if (selectedRank !== 'Zote' && saint.daraja !== selectedRank) return false;
      if (selectedCommon !== 'Zote' && saint.common_key !== selectedCommon) return false;
      if (q) {
        const hay = `${saint.jina} ${saint.tarehe} ${saint.wasifu} ${saint.daraja}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, selectedMonth, selectedRank, selectedCommon]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const pa = parseSwahiliMonthDay(a.tarehe);
      const pb = parseSwahiliMonthDay(b.tarehe);
      if (!pa || !pb) return 0;
      if (pa.monthIndex0 !== pb.monthIndex0) return pa.monthIndex0 - pb.monthIndex0;
      return pa.day - pb.day;
    });
  }, [filtered]);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
      <div className="pb-6 border-b border-[#E5E0D6]">
        <div className="text-xs font-medium text-[#6B645B] tabular-nums">
          {lectionary.kalenda_ya_watakatifu.length} watakatifu · Kalenda Kuu ya Kirumi
        </div>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
          Kalenda ya Watakatifu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#57534E] max-w-2xl leading-relaxed">
          Mkusanyiko wa Sikukuu Kuu, Sikukuu, Kumbukumbu na Kumbukumbu za Hiari — kila mmoja
          akiwa ameunganishwa na Misa ya Kawaida ya Watakatifu inayomfaa.
        </p>
      </div>

      {/* Filters toolbar */}
      <div className="mt-6 flex flex-col xl:flex-row gap-4 xl:items-center xl:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tafuta jina la mtakatifu, tarehe, au wasifu..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Chuja kwa mwezi"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-10 px-3 text-sm bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] cursor-pointer"
          >
            <option value="Zote">Miezi yote</option>
            {SWAHILI_MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label="Chuja kwa daraja"
            value={selectedRank}
            onChange={(e) => setSelectedRank(e.target.value)}
            className="h-10 px-3 text-sm bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] cursor-pointer"
          >
            {RANKS.map((r) => (
              <option key={r} value={r}>
                {r === 'Zote' ? 'Madaraja yote' : r}
              </option>
            ))}
          </select>

          <select
            aria-label="Chuja kwa kundi la Misa ya Kawaida"
            value={selectedCommon}
            onChange={(e) => setSelectedCommon(e.target.value)}
            className="h-10 px-3 text-sm bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] cursor-pointer"
          >
            <option value="Zote">Misa zote za Kawaida</option>
            {commonOptions.map(([key, c]) => (
              <option key={key} value={key}>
                {c.jina.replace('Misa ya Kawaida ya ', '')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="mt-5 text-xs text-[#6B645B] tabular-nums">
        Inaonyesha watakatifu {sorted.length} kati ya {lectionary.kalenda_ya_watakatifu.length}
      </div>

      {/* Directory list */}
      {sorted.length === 0 ? (
        <div className="mt-6 bg-white border border-[#E5E0D6] rounded-lg p-10 text-center text-[#6B645B]">
          Hakuna mtakatifu aliyeendana na vichujio ulivyochagua.
        </div>
      ) : (
        <div className="mt-4 divide-y divide-[#E5E0D6] bg-white border border-[#E5E0D6] rounded-lg">
          {sorted.map((saint) => {
            const cm = COLOR_META[saint.rangi as LiturgicalColorKey] || COLOR_META.nyeupe;
            const targetDate = resolveYearForSaint(saint.tarehe, activeYear);
            const commonLabel = saint.common_key ? commonsMap[saint.common_key]?.jina : undefined;
            return (
              <article
                key={`${saint.tarehe}-${saint.jina}`}
                className="p-6 hover:bg-[#FCFBF8] transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-3">
                  <div className="font-mono text-xs tabular-nums text-[#6B645B]">
                    {saint.tarehe}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-[#44403C]">
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-[2px] border border-black/15 shrink-0"
                      style={{ backgroundColor: cm.hex }}
                    />
                    <span>{saint.daraja}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#78716C]">Rangi: {saint.rangi}</div>
                  {commonLabel && (
                    <div className="mt-1 text-xs text-[#6B645B]">
                      {commonLabel.replace('Misa ya Kawaida ya ', 'Kawaida: ')}
                    </div>
                  )}
                </div>

                <div className="md:col-span-7">
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917] leading-snug">
                    {saint.jina}
                  </h2>
                  <p className="mt-2 text-sm text-[#44403C] leading-[1.7] max-w-[68ch]">
                    {saint.wasifu}
                  </p>
                </div>

                <div className="md:col-span-2 flex md:justify-end">
                  {targetDate && (
                    <button
                      type="button"
                      onClick={() => onSelectDate(targetDate)}
                      className="px-3.5 py-2 text-xs font-medium text-[#1C1917] border border-[#E5E0D6] bg-[#FAF8F4] rounded-md hover:bg-[#EFECE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Fungua Masomo
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
