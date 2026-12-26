import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getAllIndexedReadings, SEASON_LABELS } from '../lib/liturgy';
import { formatShortCitation, getVerseEntry, useVerseBank } from '../lib/verses';
import type { SeasonKey } from '../types/lectionary';
import { VerseTextDisplay } from './ReadingBlock';
import {
  Button,
  EmptyState,
  FOCUS_RING,
  PageContainer,
  PageHeader,
  SearchInput,
  SectionLabel,
  SegmentedControl,
  SelectField,
  Surface,
} from './ui';

const SEASONS: { id: SeasonKey | 'all'; label: string }[] = [
  { id: 'all', label: 'Misimu Yote' },
  { id: 'majilio', label: 'Majilio' },
  { id: 'noeli', label: 'Noeli' },
  { id: 'kwaresima', label: 'Kwaresima' },
  { id: 'pasaka', label: 'Pasaka' },
  { id: 'muda_wa_kawaida', label: 'Muda wa Kawaida' },
  { id: 'sikukuu_maalum', label: 'Sikukuu Maalum' },
];

export const ExplorerView: React.FC = () => {
  const [season, setSeason] = useState<SeasonKey | 'all'>('all');
  const [cycleFilter, setCycleFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(40);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { bank: verseBank, loading: versesLoading } = useVerseBank();
  const allItems = useMemo(() => getAllIndexedReadings(), []);

  // Precompute a compact lowercase plain-text lookup per reference for fast full-text verse search
  const verseTextByRef = useMemo(() => {
    const map = new Map<string, string>();
    if (!verseBank) return map;
    for (const [ref, entry] of Object.entries(verseBank)) {
      if (entry.v && entry.v.length > 0) {
        map.set(ref, entry.v.map((v) => v.t).join(' ').toLowerCase());
      }
    }
    return map;
  }, [verseBank]);

  const { filtered, verseMatchIds } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const verseHits = new Set<string>();

    const out = allItems.filter((item) => {
      if (season !== 'all' && item.season !== season) return false;
      if (cycleFilter !== 'all' && item.cycle !== cycleFilter) return false;
      if (!q) return true;
      if (item.searchText.includes(q)) return true;

      if (q.length >= 3 && verseTextByRef.size > 0) {
        const r = item.reading;
        const refs = [
          r.WIMBO_WA_MWANZO,
          r.SOMO_LA_KWANZA,
          r.WIMBO_WA_KATIKATI,
          r.SOMO_LA_PILI,
          r.SHANGILIO,
          r.INJILI,
          r.INJILI_mwaka_A,
          r.INJILI_mwaka_B,
          r.INJILI_mwaka_C,
          r.INJILI_MSAFARA,
          r.INJILI_MISA_YA_MATESO,
        ];
        for (const ref of refs) {
          if (!ref) continue;
          const text = verseTextByRef.get(ref.trim());
          if (text && text.includes(q)) {
            verseHits.add(item.id);
            return true;
          }
        }
      }
      return false;
    });

    return { filtered: out, verseMatchIds: verseHits };
  }, [allItems, season, cycleFilter, query, verseTextByRef]);

  const visible = filtered.slice(0, limit);

  return (
    <PageContainer>
      <PageHeader
        kicker={`Rekodi ${allItems.length} za masomo · Bofya “Soma mistari” kufungua maandiko`}
        title="Maktaba ya Leksionari"
        description="Tafuta kwa nukuu (k.m. “2Sam 7”, “Yn 3:16”, “Zab 23”) au kwa neno ndani ya mistari ya Biblia (k.m. “fadhili”, “upendo”, “mwokozi”)."
      />

      <SegmentedControl
        className="mt-6"
        ariaLabel="Chuja kwa msimu"
        value={season}
        onChange={(next) => {
          setSeason(next);
          setLimit(40);
        }}
        options={SEASONS}
      />

      <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <SearchInput
          wrapperClassName="flex-1 max-w-lg"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(40);
          }}
          placeholder="Tafuta nukuu (Yn 3:16, 2Sam 7) au neno la mstari (fadhili, amani)..."
        />

        <SelectField
          aria-label="Chuja kwa mzunguko"
          value={cycleFilter}
          onChange={(e) => {
            setCycleFilter(e.target.value);
            setLimit(40);
          }}
        >
          <option value="all">Mizunguko yote</option>
          <option value="A">Mwaka A (Dominika)</option>
          <option value="B">Mwaka B (Dominika)</option>
          <option value="C">Mwaka C (Dominika)</option>
          <option value="I">Mzunguko I (Siku za Wiki)</option>
          <option value="II">Mzunguko II (Siku za Wiki)</option>
        </SelectField>
      </div>

      <div className="mt-5 text-xs text-ink-muted tabular-nums">
        Inaonyesha matokeo {visible.length} kati ya {filtered.length}
        {verseMatchIds.size > 0 && (
          <span className="ml-2 text-ink-subtle">
            · {verseMatchIds.size} yamepatikana ndani ya maandiko
          </span>
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState className="mt-4" title="Hakuna masomo yaliyopatikana kwa utafutaji huo." />
      ) : (
        <Surface className="mt-4 divide-y divide-hairline overflow-hidden">
          {visible.map((item) => {
            const r = item.reading;
            const isExpanded = expandedId === item.id;
            const isVerseHit = verseMatchIds.has(item.id);
            const primaryGospel = r.INJILI || r.INJILI_MISA_YA_MATESO || r.INJILI_mwaka_A || '';
            const gospelText =
              r.INJILI ||
              r.INJILI_MISA_YA_MATESO ||
              (r.INJILI_mwaka_A
                ? `A: ${formatShortCitation(r.INJILI_mwaka_A)} / B: ${formatShortCitation(r.INJILI_mwaka_B || '')} / C: ${formatShortCitation(r.INJILI_mwaka_C || '')}`
                : '');

            return (
              <div key={item.id} className="p-5 sm:p-6 hover:bg-surface-hover transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                    <span className="font-medium text-ink">{SEASON_LABELS[item.season]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{item.entryLabel}</span>
                    {item.cycle && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">Mwaka/Mzunguko {item.cycle}</span>
                      </>
                    )}
                    {isVerseHit && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-accent-forest font-medium">
                          Ndani ya maandiko
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className={`inline-flex items-center gap-1 text-xs font-medium text-ink hover:text-ink-muted transition-colors whitespace-nowrap shrink-0 rounded-sm ${FOCUS_RING}`}
                  >
                    {isExpanded ? (
                      <>
                        Ficha mistari <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Soma mistari <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {r.WIMBO_WA_MWANZO && (
                  <div className="mt-2.5 text-xs text-ink-tertiary">
                    <span className="uppercase tracking-wider text-[10px] text-ink-subtle mr-2">
                      Wimbo wa Mwanzo
                    </span>
                    <span className="font-serif text-[14px] text-ink-secondary">
                      {r.WIMBO_WA_MWANZO}
                    </span>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <SectionLabel className="text-[10px]">Somo la 1</SectionLabel>
                    <div className="font-serif text-[17px] text-ink mt-0.5">{r.SOMO_LA_KWANZA}</div>
                  </div>
                  <div>
                    <SectionLabel className="text-[10px]">Wimbo</SectionLabel>
                    <div className="font-serif text-[17px] text-ink mt-0.5">
                      {r.WIMBO_WA_KATIKATI}
                    </div>
                  </div>
                  {r.SOMO_LA_PILI && (
                    <div>
                      <SectionLabel className="text-[10px]">Somo la 2</SectionLabel>
                      <div className="font-serif text-[17px] text-ink mt-0.5">{r.SOMO_LA_PILI}</div>
                    </div>
                  )}
                  <div>
                    <SectionLabel className="text-[10px]">Injili</SectionLabel>
                    <div className="font-serif text-[17px] font-medium text-ink mt-0.5">
                      {r.INJILI_MSAFARA
                        ? `Msafara: ${r.INJILI_MSAFARA} · Mateso: ${gospelText}`
                        : gospelText}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-5 pt-4 border-t border-hairline-soft space-y-5">
                    {r.WIMBO_WA_MWANZO && (
                      <div>
                        <SectionLabel className="text-[10px]">
                          Wimbo wa Mwanzo — {formatShortCitation(r.WIMBO_WA_MWANZO)}
                        </SectionLabel>
                        <VerseTextDisplay
                          entry={getVerseEntry(verseBank, r.WIMBO_WA_MWANZO)}
                          loading={versesLoading}
                          compact
                        />
                      </div>
                    )}
                    <div>
                      <SectionLabel className="text-[10px]">
                        Somo la Kwanza — {formatShortCitation(r.SOMO_LA_KWANZA)}
                      </SectionLabel>
                      <VerseTextDisplay
                        entry={getVerseEntry(verseBank, r.SOMO_LA_KWANZA)}
                        loading={versesLoading}
                        compact
                      />
                    </div>
                    <div>
                      <SectionLabel className="text-[10px]">
                        Wimbo wa Katikati — {formatShortCitation(r.WIMBO_WA_KATIKATI)}
                      </SectionLabel>
                      <VerseTextDisplay
                        entry={getVerseEntry(verseBank, r.WIMBO_WA_KATIKATI)}
                        loading={versesLoading}
                        compact
                      />
                    </div>
                    {r.SOMO_LA_PILI && (
                      <div>
                        <SectionLabel className="text-[10px]">
                          Somo la Pili — {formatShortCitation(r.SOMO_LA_PILI)}
                        </SectionLabel>
                        <VerseTextDisplay
                          entry={getVerseEntry(verseBank, r.SOMO_LA_PILI)}
                          loading={versesLoading}
                          compact
                        />
                      </div>
                    )}
                    {r.INJILI_MSAFARA && (
                      <div>
                        <SectionLabel className="text-[10px]">
                          Injili ya Msafara — {formatShortCitation(r.INJILI_MSAFARA)}
                        </SectionLabel>
                        <VerseTextDisplay
                          entry={getVerseEntry(verseBank, r.INJILI_MSAFARA)}
                          loading={versesLoading}
                          compact
                        />
                      </div>
                    )}
                    {primaryGospel && (
                      <div>
                        <SectionLabel className="text-[10px]">
                          Injili — {formatShortCitation(primaryGospel)}
                        </SectionLabel>
                        <VerseTextDisplay
                          entry={getVerseEntry(verseBank, primaryGospel)}
                          loading={versesLoading}
                          compact
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </Surface>
      )}

      {filtered.length > limit && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={() => setLimit((l) => l + 40)}>
            Onyesha Zaidi ({filtered.length - limit} zimebaki)
          </Button>
        </div>
      )}
    </PageContainer>
  );
};
