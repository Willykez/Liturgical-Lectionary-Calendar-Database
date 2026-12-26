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
  getYearSolemnities,
  isSameDay,
  makeDate,
  resolveLiturgicalDay,
  SWAHILI_MONTHS,
  SWAHILI_WEEKDAYS_SHORT,
  type SolemnityCategory,
} from '../lib/liturgy';
import type { LiturgicalColorKey, LiturgicalConfig } from '../types/lectionary';
import {
  Button,
  FOCUS_RING,
  LiturgicalSwatch,
  PageContainer,
  PageHeader,
  SegmentedControl,
  Surface,
  TABLE_BODY_CLASS,
  TABLE_HEAD_ROW_CLASS,
} from './ui';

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
  const [mode, setMode] = useState<'month' | 'solemnities' | 'anchors'>('month');
  const [solemnityCategory, setSolemnityCategory] = useState<'Zote' | SolemnityCategory>('Zote');

  const monthCells = useMemo(() => getMonthDays(viewYear, viewMonth), [viewYear, viewMonth]);
  const anchors = useMemo(() => computeAnchors(viewYear, config), [viewYear, config]);
  const yearSolemnities = useMemo(() => getYearSolemnities(viewYear, config), [viewYear, config]);
  const filteredSolemnities = useMemo(
    () =>
      solemnityCategory === 'Zote'
        ? yearSolemnities
        : yearSolemnities.filter((item) => item.category === solemnityCategory),
    [yearSolemnities, solemnityCategory]
  );

  const resolvedMonth = useMemo(
    () => monthCells.map((d) => (d ? resolveLiturgicalDay(d, config) : null)),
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
    { label: 'Epifania (Tokeo la Bwana)', date: anchors.epiphany, color: 'nyeupe' },
    { label: 'Ubatizo wa Bwana', date: anchors.baptismOfLord, color: 'nyeupe' },
    { label: 'Jumatano ya Majivu', date: anchors.ashWednesday, color: 'zambarau' },
    { label: 'Jumapili ya Matawi', date: anchors.palmSunday, color: 'nyekundu' },
    { label: 'Alhamisi Kuu', date: anchors.holyThursday, color: 'nyeupe' },
    { label: 'Ijumaa Kuu', date: anchors.goodFriday, color: 'nyekundu' },
    { label: 'Vigilia ya Pasaka', date: anchors.easterVigil, color: 'nyeupe' },
    { label: 'Jumapili ya Pasaka (Ufufuo)', date: anchors.easterSunday, color: 'nyeupe' },
    {
      label: 'Kupaa kwa Bwana',
      date: anchors.ascension,
      color: 'nyeupe',
      note: config.keepThursdaySolemnities ? 'Alhamisi' : 'Imehamishiwa Jumapili',
    },
    { label: 'Pentekoste', date: anchors.pentecost, color: 'nyekundu' },
    {
      label: 'Bikira Maria, Mama wa Kanisa',
      date: anchors.maryMotherOfChurch,
      color: 'nyeupe',
      note: 'Kumbukumbu ya Lazima (Jumatatu baada ya Pentekoste)',
    },
    { label: 'Utatu Mtakatifu', date: anchors.trinitySunday, color: 'nyeupe' },
    {
      label: 'Mwili na Damu ya Kristo',
      date: anchors.corpusChristi,
      color: 'nyeupe',
      note: config.keepThursdaySolemnities ? 'Alhamisi' : 'Imehamishiwa Jumapili',
    },
    { label: 'Moyo Mtakatifu wa Yesu', date: anchors.sacredHeart, color: 'nyeupe' },
    {
      label: 'Moyo Safi wa Bikira Maria',
      date: anchors.immaculateHeart,
      color: 'nyeupe',
      note: 'Kumbukumbu ya Lazima (Jumamosi baada ya Moyo Mtakatifu)',
    },
    { label: 'Kristo Mfalme wa Ulimwengu', date: anchors.christTheKing, color: 'nyeupe' },
    { label: 'Jumapili ya 1 ya Majilio', date: anchors.firstSundayAdvent, color: 'zambarau' },
    { label: 'Familia Takatifu', date: anchors.holyFamily, color: 'nyeupe' },
    ...anchors.transferredFeasts.map((tf) => ({
      label: tf.title,
      date: tf.actualDate,
      color: tf.color,
      note: tf.reason,
    })),
  ];

  const pageTitle =
    mode === 'month'
      ? `${SWAHILI_MONTHS[viewMonth]} ${viewYear}`
      : mode === 'solemnities'
        ? `Sikukuu Kuu — ${viewYear}`
        : `Sikukuu Zinazohama — ${viewYear}`;

  return (
    <PageContainer>
      <PageHeader
        kicker={`Mwaka ${cycleForYear.sundayCycle} · Mzunguko ${cycleForYear.weekdayCycle}`}
        title={pageTitle}
        actions={
          <>
            <SegmentedControl
              ariaLabel="Mwonekano wa kalenda"
              value={mode}
              onChange={setMode}
              options={[
                { id: 'month', label: 'Mwezi' },
                { id: 'solemnities', label: 'Sikukuu Kuu' },
                { id: 'anchors', label: `Computus (${viewYear})` },
              ]}
            />

            <div className="flex items-center gap-1.5">
              <Button
                variant="icon"
                onClick={() => (mode === 'month' ? goPrevMonth() : setViewYear((y) => y - 1))}
                aria-label={mode === 'month' ? 'Mwezi uliopita' : 'Mwaka uliopita'}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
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
                className={`w-20 h-9 px-2 text-center text-sm font-mono tabular-nums bg-surface border border-hairline rounded-md text-ink ${FOCUS_RING}`}
              />
              <Button
                variant="icon"
                onClick={() => (mode === 'month' ? goNextMonth() : setViewYear((y) => y + 1))}
                aria-label={mode === 'month' ? 'Mwezi unaofuata' : 'Mwaka unaofuata'}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </>
        }
      />

      {mode === 'month' ? (
        <>
          <div className="mt-6 grid grid-cols-7 border-b border-hairline">
            {SWAHILI_WEEKDAYS_SHORT.map((lbl, idx) => (
              <div
                key={lbl}
                className={`py-2.5 px-2 text-[11px] font-medium uppercase tracking-[0.12em] ${
                  idx === 0 ? 'text-accent-crimson' : 'text-ink-muted'
                }`}
              >
                {lbl}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 border-l border-hairline">
            {resolvedMonth.map((entry, idx) => {
              if (!entry) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[96px] sm:min-h-[118px] bg-surface-subtle border-r border-b border-hairline"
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
                  className={`group text-left min-h-[96px] sm:min-h-[118px] p-2 sm:p-2.5 border-r border-b border-hairline flex flex-col justify-between transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink ${
                    isSelected
                      ? 'bg-surface-active'
                      : isImportant
                        ? 'bg-surface hover:bg-surface-subtle'
                        : 'bg-surface-hover hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 w-full">
                    <span
                      className={`font-mono text-xs sm:text-sm tabular-nums ${
                        isToday
                          ? 'font-bold text-canvas bg-ink px-1.5 py-0.5 rounded-sm'
                          : entry.isSunday
                            ? 'font-semibold text-accent-crimson'
                            : 'text-ink'
                      }`}
                    >
                      {entry.date.getDate()}
                    </span>
                    <LiturgicalSwatch color={entry.color} size="sm" title={colorMeta.label} className="mt-1" />
                  </div>

                  <div className="mt-1.5">
                    <div
                      className={`text-[11px] sm:text-xs leading-snug line-clamp-2 ${
                        isImportant ? 'font-semibold text-ink' : 'text-ink-tertiary'
                      }`}
                    >
                      {entry.title}
                    </div>
                    <div className="hidden sm:block mt-1 text-[10px] text-ink-subtle truncate">
                      {entry.saint && !entry.saintOverridesWeekday
                        ? entry.saint.jina
                        : entry.seasonLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
            {(['nyeupe', 'nyekundu', 'kijani', 'zambarau', 'waridi'] as const).map((key) => (
              <div key={key} className="inline-flex items-center gap-2">
                <LiturgicalSwatch color={key} size="sm" />
                <span>{COLOR_META[key].label}</span>
              </div>
            ))}
          </div>
        </>
      ) : mode === 'solemnities' ? (
        <Surface className="mt-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline bg-surface-subtle flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-ink-tertiary">
              Sikukuu Kuu zote {yearSolemnities.length} za Kalenda Kuu ya Kirumi kwa mwaka {viewYear}{' '}
              (pamoja na zilizohamishwa). Bofya kufungua masomo.
            </div>
            <SegmentedControl
              size="sm"
              tone="active"
              ariaLabel="Chuja aina ya Sikukuu Kuu"
              value={solemnityCategory}
              onChange={setSolemnityCategory}
              options={[
                { id: 'Zote', label: 'Zote' },
                { id: 'Bwana', label: 'Bwana' },
                { id: 'Bikira Maria', label: 'Bikira Maria' },
                { id: 'Watakatifu', label: 'Watakatifu' },
              ]}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-3 px-6">Sikukuu Kuu</th>
                  <th className="py-3 px-6">Tarehe</th>
                  <th className="py-3 px-6">Aina</th>
                  <th className="py-3 px-6">Injili</th>
                  <th className="py-3 px-6">Rangi</th>
                </tr>
              </thead>
              <tbody className={TABLE_BODY_CLASS}>
                {filteredSolemnities.map((item) => {
                  const cm = COLOR_META[item.color];
                  return (
                    <tr
                      key={item.key}
                      onClick={() => onSelectDate(item.date)}
                      className="hover:bg-canvas transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-6">
                        <div className="font-serif text-[17px] font-semibold text-ink leading-snug">
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-xs text-ink-muted">{item.note}</div>
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-ink-secondary whitespace-nowrap">
                        {formatSwahiliFullDate(item.date)}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-ink-tertiary whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-6 font-serif text-sm text-ink-secondary whitespace-nowrap">
                        {item.gospelRef || '—'}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-ink-tertiary whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <LiturgicalSwatch color={item.color} size="sm" />
                          {cm.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Surface>
      ) : (
        <Surface className="mt-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-hairline bg-surface-subtle text-xs text-ink-tertiary">
            Tarehe zote zinazohama huhesabiwa kutoka Jumapili ya Pasaka kwa kanuni ya Gregory
            (Meeus Computus). Bofya mstari wowote kufungua masomo ya siku hiyo.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={TABLE_HEAD_ROW_CLASS}>
                  <th className="py-3 px-6">Sikukuu / Tukio</th>
                  <th className="py-3 px-6">Tarehe</th>
                  <th className="py-3 px-6">Rangi</th>
                  <th className="py-3 px-6">Maelezo</th>
                </tr>
              </thead>
              <tbody className={TABLE_BODY_CLASS}>
                {anchorRows.map((row) => {
                  const cm = COLOR_META[row.color];
                  return (
                    <tr
                      key={row.label}
                      onClick={() => onSelectDate(row.date)}
                      className="hover:bg-canvas transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-6 font-medium text-ink">{row.label}</td>
                      <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-ink-secondary whitespace-nowrap">
                        {formatSwahiliFullDate(row.date)}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-ink-tertiary whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <LiturgicalSwatch color={row.color} size="sm" />
                          {cm.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-xs text-ink-muted">{row.note || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Surface>
      )}
    </PageContainer>
  );
};
