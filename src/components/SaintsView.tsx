import React, { useMemo, useState } from 'react';
import {
  formatSwahiliFullDate,
  getYearSolemnities,
  lectionary,
  parseSwahiliMonthDay,
  resolveYearForSaint,
  SWAHILI_MONTHS,
} from '../lib/liturgy';
import type { LiturgicalConfig } from '../types/lectionary';
import {
  Button,
  EmptyState,
  LiturgicalSwatch,
  PageContainer,
  PageHeader,
  SearchInput,
  SelectField,
  Surface,
} from './ui';

interface SaintsViewProps {
  activeYear: number;
  config?: LiturgicalConfig;
  onSelectDate: (date: Date) => void;
}

const RANKS = ['Zote', 'Sikukuu Kuu', 'Sikukuu', 'Kumbukumbu', 'Kumbukumbu ya Hiari'] as const;

export const SaintsView: React.FC<SaintsViewProps> = ({ activeYear, config, onSelectDate }) => {
  const [query, setQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('Zote');
  const [selectedRank, setSelectedRank] = useState<string>('Zote');
  const [selectedCommon, setSelectedCommon] = useState<string>('Zote');

  const solemnities = useMemo(
    () => getYearSolemnities(activeYear, config),
    [activeYear, config]
  );

  const filteredSolemnities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return solemnities.filter((item) => {
      if (selectedMonth !== 'Zote' && !item.swahiliDate.startsWith(selectedMonth)) return false;
      if (q) {
        const hay =
          `${item.title} ${item.swahiliDate} ${item.note} ${item.category} ${item.gospelRef || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [solemnities, query, selectedMonth]);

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
    <PageContainer>
      <PageHeader
        kicker={`${lectionary.kalenda_ya_watakatifu.length} watakatifu · ${solemnities.length} Sikukuu Kuu · Kalenda Kuu ya Kirumi`}
        title="Kalenda ya Watakatifu"
        description="Mkusanyiko wa Sikukuu Kuu, Sikukuu, Kumbukumbu na Kumbukumbu za Hiari — kila mmoja akiwa ameunganishwa na Misa ya Kawaida ya Watakatifu inayomfaa."
      />

      {/* Unified Filters toolbar */}
      <div className="mt-6 flex flex-col xl:flex-row gap-3.5 xl:items-center xl:justify-between">
        <SearchInput
          wrapperClassName="flex-1 max-w-md"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tafuta jina la mtakatifu, tarehe, au wasifu..."
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <SelectField
            aria-label="Chuja kwa mwezi"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            <option value="Zote">Miezi yote</option>
            {SWAHILI_MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </SelectField>

          <SelectField
            aria-label="Chuja kwa daraja"
            value={selectedRank}
            onChange={(e) => setSelectedRank(e.target.value)}
          >
            {RANKS.map((r) => (
              <option key={r} value={r}>
                {r === 'Zote' ? 'Madaraja yote' : r}
              </option>
            ))}
          </SelectField>

          <SelectField
            aria-label="Chuja kwa kundi la Misa ya Kawaida"
            value={selectedCommon}
            disabled={selectedRank === 'Sikukuu Kuu'}
            onChange={(e) => setSelectedCommon(e.target.value)}
          >
            <option value="Zote">Misa zote za Kawaida</option>
            {commonOptions.map(([key, c]) => (
              <option key={key} value={key}>
                {c.jina.replace('Misa ya Kawaida ya ', '')}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      <div className="mt-5 text-xs text-ink-muted tabular-nums">
        {selectedRank === 'Sikukuu Kuu'
          ? `Inaonyesha Sikukuu Kuu ${filteredSolemnities.length} kati ya ${solemnities.length} za mwaka ${activeYear}`
          : `Inaonyesha watakatifu ${sorted.length} kati ya ${lectionary.kalenda_ya_watakatifu.length}`}
      </div>

      {selectedRank === 'Sikukuu Kuu' ? (
        filteredSolemnities.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="Hakuna Sikukuu Kuu iliyoendana na vichujio ulivyochagua."
          />
        ) : (
          <Surface className="mt-4 divide-y divide-hairline overflow-hidden">
            {filteredSolemnities.map((item) => (
              <article
                key={item.key}
                className="p-6 hover:bg-surface-hover transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-3">
                  <div className="font-mono text-xs tabular-nums text-ink-muted">
                    {formatSwahiliFullDate(item.date)}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-secondary">
                    <LiturgicalSwatch color={item.color} size="sm" />
                    <span>Sikukuu Kuu · {item.category}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-ink-subtle">Rangi: {item.color}</div>
                  {item.gospelRef && (
                    <div className="mt-1 text-xs text-ink-muted">Injili: {item.gospelRef}</div>
                  )}
                </div>

                <div className="md:col-span-7">
                  <h2 className="font-serif text-2xl font-semibold text-ink leading-snug">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-ink-secondary leading-[1.7] max-w-[68ch]">
                    {item.note}
                  </p>
                </div>

                <div className="md:col-span-2 flex md:justify-end">
                  <Button variant="secondary" onClick={() => onSelectDate(item.date)}>
                    Fungua Masomo
                  </Button>
                </div>
              </article>
            ))}
          </Surface>
        )
      ) : sorted.length === 0 ? (
        <EmptyState
          className="mt-4"
          title="Hakuna mtakatifu aliyeendana na vichujio ulivyochagua."
        />
      ) : (
        <Surface className="mt-4 divide-y divide-hairline overflow-hidden">
          {sorted.map((saint) => {
            const targetDate = resolveYearForSaint(saint.tarehe, activeYear);
            const commonLabel = saint.common_key ? commonsMap[saint.common_key]?.jina : undefined;
            return (
              <article
                key={`${saint.tarehe}-${saint.jina}`}
                className="p-6 hover:bg-surface-hover transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-3">
                  <div className="font-mono text-xs tabular-nums text-ink-muted">
                    {saint.tarehe}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-secondary">
                    <LiturgicalSwatch color={saint.rangi} size="sm" />
                    <span>{saint.daraja}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-ink-subtle">Rangi: {saint.rangi}</div>
                  {commonLabel && (
                    <div className="mt-1 text-xs text-ink-muted">
                      {commonLabel.replace('Misa ya Kawaida ya ', 'Kawaida: ')}
                    </div>
                  )}
                </div>

                <div className="md:col-span-7">
                  <h2 className="font-serif text-2xl font-semibold text-ink leading-snug">
                    {saint.jina}
                  </h2>
                  <p className="mt-2 text-sm text-ink-secondary leading-[1.7] max-w-[68ch]">
                    {saint.wasifu}
                  </p>
                </div>

                <div className="md:col-span-2 flex md:justify-end">
                  {targetDate && (
                    <Button variant="secondary" onClick={() => onSelectDate(targetDate)}>
                      Fungua Masomo
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </Surface>
      )}
    </PageContainer>
  );
};
