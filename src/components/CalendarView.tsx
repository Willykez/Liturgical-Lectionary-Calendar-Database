import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  COLOR_META,
  computeAnchors,
  formatSwahiliFullDate,
  getLiturgicalYear,
  getMonthDays,
  getSundayCycle,
  getWeekdayCycle,
  isSameDay,
  makeDate,
  resolveLiturgicalDay,
  SWAHILI_MONTHS,
  SWAHILI_WEEKDAYS_SHORT,
} from '../lib/liturgy';
import type { LiturgicalColorKey, LiturgicalConfig } from '../types/lectionary';

interface CalendarViewProps {
  selectedDate: Date;
  today: Date;
  config: LiturgicalConfig;
  onSelectDate: (date: Date) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  selectedDate,
  today,
  config,
  onSelectDate,
}) => {
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
  const [mode, setMode] = useState<'month' | 'anchors'>('month');

  const monthCells = useMemo(() => getMonthDays(viewYear, viewMonth), [viewYear, viewMonth]);
  const anchors = useMemo(() => computeAnchors(viewYear, config), [viewYear, config]);

  const resolvedMonth = useMemo(
    () =>
      monthCells.map((d) => (d ? resolveLiturgicalDay(d, config) : null)),
    [monthCells, config]
  );

  const cycleForYear = useMemo(() => {
    const mid = makeDate(viewYear, viewMonth, 15);
    const ly = getLiturgicalYear(mid, anchors);
    return {
      sundayCycle: getSundayCycle(ly),
      weekdayCycle: getWeekdayCycle(viewYear),
    };
  }, [viewYear, viewMonth, anchors]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const anchorRows: { label: string; date: Date; color: LiturgicalColorKey; note?: string }[] = [
    { label: 'Epifania (Tokeo la Bwana)', date: anchors.epiphany, color: 'nyeupe' as const },
    { label: 'Ubatizo wa Bwana', date: anchors.baptismOfLord, color: 'nyeupe' as const },
    { label: 'Jumatano ya Majivu', date: anchors.ashWednesday, color: 'zambarau' as const },
    { label: 'Jumapili ya Matawi', date: anchors.palmSunday, color: 'nyekundu' as const },
    { label: 'Alhamisi Kuu', date: anchors.holyThursday, color: 'nyeupe' as const },
    { label: 'Ijumaa Kuu', date: anchors.goodFriday, color: 'nyekundu' as const },
    { label: 'Vigilia ya Pasaka', date: anchors.easterVigil, color: 'nyeupe' as const },
    { label: 'Jumapili ya Pasaka (Ufufuo)', date: anchors.easterSunday, color: 'nyeupe' as const },
    {
      label: 'Kupaa kwa Bwana',
      date: anchors.ascension,
      color: 'nyeupe' as const,
      note: config.keepThursdaySolemnities ? 'Alhamisi' : 'Imehamishiwa Jumapili',
    },
    { label: 'Pentekoste', date: anchors.pentecost, color: 'nyekundu' as const },
    {
      label: 'Bikira Maria, Mama wa Kanisa',
      date: anchors.maryMotherOfChurch,
      color: 'nyeupe' as const,
      note: 'Kumbukumbu ya Lazima (Jumatatu baada ya Pentekoste)',
    },
    { label: 'Utatu Mtakatifu', date: anchors.trinitySunday, color: 'nyeupe' as const },
    {
      label: 'Mwili na Damu ya Kristo',
      date: anchors.corpusChristi,
      color: 'nyeupe' as const,
      note: config.keepThursdaySolemnities ? 'Alhamisi' : 'Imehamishiwa Jumapili',
    },
    { label: 'Moyo Mtakatifu wa Yesu', date: anchors.sacredHeart, color: 'nyeupe' as const },
    {
      label: 'Moyo Safi wa Bikira Maria',
      date: anchors.immaculateHeart,
      color: 'nyeupe' as const,
      note: 'Kumbukumbu ya Lazima (Jumamosi baada ya Moyo Mtakatifu)',
    },
    { label: 'Kristo Mfalme wa Ulimwengu', date: anchors.christTheKing, color: 'nyeupe' as const },
    { label: 'Jumapili ya 1 ya Majilio', date: anchors.firstSundayAdvent, color: 'zambarau' as const },
    { label: 'Familia Takatifu', date: anchors.holyFamily, color: 'nyeupe' as const },
    ...anchors.transferredFeasts.map((tf) => ({
      label: tf.title,
      date: tf.actualDate,
      color: tf.color,
      note: tf.reason,
    })),
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E5E0D6]">
        <div>
          <div className="text-xs font-medium tracking-wide text-[#6B645B] tabular-nums">
            Mwaka {cycleForYear.sundayCycle} · Mzunguko {cycleForYear.weekdayCycle}
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            {mode === 'month'
              ? `${SWAHILI_MONTHS[viewMonth]} ${viewYear}`
              : `Sikukuu Zinazohama — ${viewYear}`}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented mode toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-[#F3F0EA] border border-[#E5E0D6] rounded-md">
            <button
              type="button"
              onClick={() => setMode('month')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'month'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#6B645B] hover:text-[#1C1917]'
              }`}
            >
              Mwezi
            </button>
            <button
              type="button"
              onClick={() => setMode('anchors')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'anchors'
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#6B645B] hover:text-[#1C1917]'
              }`}
            >
              Computus ({viewYear})
            </button>
          </div>

          {/* Prev/Next controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => (mode === 'month' ? goPrevMonth() : setViewYear((y) => y - 1))}
              aria-label={mode === 'month' ? 'Mwezi uliopita' : 'Mwaka uliopita'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#E5E0D6] bg-white text-[#1C1917] hover:bg-[#F3F0EA] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="number"
              aria-label="Mwaka"
              min={1583}
              max={2400}
              value={viewYear}
              onChange={(e) => {
                const y = parseInt(e.target.value, 10);
                if (!Number.isNaN(y) && y >= 1583 && y <= 2400) setViewYear(y);
              }}
              className="w-20 h-9 px-2 text-center text-sm font-mono tabular-nums bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917]"
            />
            <button
              type="button"
              onClick={() => (mode === 'month' ? goNextMonth() : setViewYear((y) => y + 1))}
              aria-label={mode === 'month' ? 'Mwezi unaofuata' : 'Mwaka unaofuata'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#E5E0D6] bg-white text-[#1C1917] hover:bg-[#F3F0EA] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {mode === 'month' ? (
        <>
          {/* Weekday header row */}
          <div className="mt-6 grid grid-cols-7 border-b border-[#E5E0D6]">
            {SWAHILI_WEEKDAYS_SHORT.map((lbl, idx) => (
              <div
                key={lbl}
                className={`py-2.5 px-2 text-[11px] font-medium uppercase tracking-[0.1em] ${
                  idx === 0 ? 'text-[#8C1D24]' : 'text-[#6B645B]'
                }`}
              >
                {lbl}
              </div>
            ))}
          </div>

          {/* Calendar cells */}
          <div className="grid grid-cols-7 border-l border-[#E5E0D6]">
            {resolvedMonth.map((entry, idx) => {
              if (!entry) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[96px] sm:min-h-[118px] bg-[#F6F3ED] border-r border-b border-[#E5E0D6]"
                  />
                );
              }
              const colorMeta = COLOR_META[entry.color] || COLOR_META.kijani;
              const isToday = isSameDay(entry.date, today);
              const isSelected = isSameDay(entry.date, selectedDate);
              const isImportant = entry.isSunday || entry.rankNgazi <= 4;

              return (
                <button
                  key={entry.dateKey}
                  type="button"
                  onClick={() => onSelectDate(entry.date)}
                  className={`group text-left min-h-[96px] sm:min-h-[118px] p-2 sm:p-2.5 border-r border-b border-[#E5E0D6] flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1C1917] ${
                    isSelected
                      ? 'bg-[#EFECE5]'
                      : isImportant
                        ? 'bg-white hover:bg-[#F7F4EE]'
                        : 'bg-[#FCFBF8] hover:bg-[#F7F4EE]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 w-full">
                    <span
                      className={`font-mono text-xs sm:text-sm tabular-nums ${
                        isToday
                          ? 'font-bold text-[#FAF8F4] bg-[#1C1917] px-1.5 py-0.5 rounded'
                          : entry.isSunday
                            ? 'font-semibold text-[#8C1D24]'
                            : 'text-[#1C1917]'
                      }`}
                    >
                      {entry.date.getDate()}
                    </span>
                    <span
                      title={colorMeta.label}
                      className="w-2.5 h-2.5 rounded-[2px] border border-black/15 shrink-0 mt-1"
                      style={{ backgroundColor: colorMeta.hex }}
                    />
                  </div>

                  <div className="mt-1.5">
                    <div
                      className={`text-[11px] sm:text-xs leading-snug line-clamp-2 ${
                        isImportant ? 'font-semibold text-[#1C1917]' : 'text-[#57534E]'
                      }`}
                    >
                      {entry.title}
                    </div>
                    <div className="hidden sm:block mt-1 text-[10px] text-[#78716C] truncate">
                      {entry.saint && !entry.saintOverridesWeekday
                        ? entry.saint.jina
                        : entry.seasonLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Color legend */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6B645B]">
            {(['nyeupe', 'nyekundu', 'kijani', 'zambarau', 'waridi'] as const).map((key) => (
              <div key={key} className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-[2px] border border-black/15"
                  style={{ backgroundColor: COLOR_META[key].hex }}
                />
                <span>{COLOR_META[key].label}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* Annual Computus Movable Feasts table */
        <div className="mt-6 bg-white border border-[#E5E0D6] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5E0D6] bg-[#F6F3ED] text-xs text-[#57534E]">
            Tarehe zote zinazohama huhesabiwa kutoka Jumapili ya Pasaka kwa kanuni ya Gregory
            (Meeus Computus). Bofya mstari wowote kufungua masomo ya siku hiyo.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E0D6] text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B645B]">
                  <th className="py-3 px-6">Sikukuu / Tukio</th>
                  <th className="py-3 px-6">Tarehe</th>
                  <th className="py-3 px-6">Rangi</th>
                  <th className="py-3 px-6">Maelezo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5] text-sm">
                {anchorRows.map((row) => {
                  const cm = COLOR_META[row.color];
                  return (
                    <tr
                      key={row.label}
                      onClick={() => onSelectDate(row.date)}
                      className="hover:bg-[#FAF8F4] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-6 font-medium text-[#1C1917]">{row.label}</td>
                      <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-[#44403C]">
                        {formatSwahiliFullDate(row.date)}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#57534E]">
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-[2px] border border-black/15"
                            style={{ backgroundColor: cm.hex }}
                          />
                          {cm.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-xs text-[#6B645B]">{row.note || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
