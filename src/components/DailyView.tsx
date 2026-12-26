import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  SlidersHorizontal,
} from 'lucide-react';
import {
  addDays,
  COLOR_META,
  formatDateKey,
  formatSwahiliFullDate,
  parseDateKey,
} from '../lib/liturgy';
import { formatEnhancedBulletinDocument, useVerseBank } from '../lib/verses';
import type { LiturgicalConfig, ResolvedLiturgicalDay } from '../types/lectionary';
import { ReadingBlock } from './ReadingBlock';
import {
  Button,
  EmptyState,
  FOCUS_RING,
  LiturgicalSwatch,
  PageContainer,
  SectionLabel,
  SegmentedControl,
  Surface,
} from './ui';

interface DailyViewProps {
  day: ResolvedLiturgicalDay;
  config: LiturgicalConfig;
  onChangeDate: (date: Date) => void;
  onChangeConfig: (config: LiturgicalConfig) => void;
  onOpenReference: () => void;
  onOpenCalendar: () => void;
}

type ReadingViewMode = 'formatted' | 'refs' | 'text';

export const DailyView: React.FC<DailyViewProps> = ({
  day,
  config,
  onChangeDate,
  onChangeConfig,
  onOpenReference,
  onOpenCalendar,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [viewMode, setViewMode] = useState<ReadingViewMode>('formatted');
  const { bank: verseBank, loading: versesLoading } = useVerseBank();

  // Reset variant tab when date changes
  useEffect(() => {
    if (day.variants && day.variants.length > 0) {
      const preferredId = day.saintOverridesWeekday
        ? 'common'
        : day.saintIsOptional
          ? 'weekday'
          : undefined;
      const defaultTab =
        (preferredId ? day.variants.find((v) => v.id === preferredId) : undefined) ||
        day.variants.find((v) => v.id === 'mchana' || v.id === 'siku' || v.id === 'karamu') ||
        day.variants[0];
      setSelectedVariantId(defaultTab.id);
    } else {
      setSelectedVariantId(null);
    }
    setCopied(false);
  }, [day.dateKey, day.variants, day.saintOverridesWeekday, day.saintIsOptional]);

  const activeVariant = day.variants?.find((v) => v.id === selectedVariantId);
  const activeReading = activeVariant ? activeVariant.reading : day.reading;
  const colorMeta = COLOR_META[day.color] || COLOR_META.kijani;
  const fullDateLabel = formatSwahiliFullDate(day.date);

  const bulletinText = useMemo(() => {
    if (!activeReading) return '';
    return formatEnhancedBulletinDocument(
      day,
      activeReading,
      verseBank,
      viewMode !== 'refs'
    );
  }, [day, activeReading, verseBank, viewMode]);

  const handleCopyBulletin = async () => {
    if (!bulletinText) return;
    try {
      await navigator.clipboard.writeText(bulletinText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored cleanly inside restricted iframes
    }
  };

  return (
    <PageContainer>
      {/* Unified date navigation & diocesan settings toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-hairline">
        <div className="flex items-center gap-2">
          <Button
            variant="icon"
            onClick={() => onChangeDate(addDays(day.date, -1))}
            aria-label="Siku iliyopita"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <label className="relative inline-flex items-center">
            <span className="sr-only">Chagua tarehe</span>
            <input
              type="date"
              value={formatDateKey(day.date)}
              onChange={(e) => {
                if (e.target.value) onChangeDate(parseDateKey(e.target.value));
              }}
              className={`h-9 px-3 text-sm font-mono tabular-nums bg-surface border border-hairline rounded-md text-ink ${FOCUS_RING}`}
            />
          </label>

          <Button
            variant="icon"
            onClick={() => onChangeDate(addDays(day.date, 1))}
            aria-label="Siku inayofuata"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setShowSettings((prev) => !prev)}>
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Mipangilio ya Jimbo
          </Button>
          <Button variant="ghost" onClick={onOpenCalendar}>
            Tazama Mwezi
          </Button>
        </div>
      </div>

      {/* Collapsible diocese configuration drawer */}
      {showSettings && (
        <Surface tone="muted" className="mt-4 p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={config.keepThursdaySolemnities}
              onChange={(e) =>
                onChangeConfig({ ...config, keepThursdaySolemnities: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-ink"
            />
            <div>
              <div className="text-sm font-medium text-ink">
                Baki na Alhamisi kwa Kupaa na Ekaristi (Corpus Christi)
              </div>
              <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                Ikizimwa (chaguo-msingi), sikukuu hizi huhamishiwa Jumapili inayofuata kama
                inavyofanywa katika majimbo mengi.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={config.fixedEpiphanyJan6}
              onChange={(e) =>
                onChangeConfig({ ...config, fixedEpiphanyJan6: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-ink"
            />
            <div>
              <div className="text-sm font-medium text-ink">
                Epifania ya tarehe ya kudumu (Januari 6)
              </div>
              <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                Ikizimwa, Epifania huadhimishwa Jumapili kati ya Januari 2–8. Ikibaki Januari 6,
                Jumapili ya Pili baada ya Noeli inaweza kutokea.
              </p>
            </div>
          </label>
        </Surface>
      )}

      {/* Enhanced Parish Bulletin Masthead */}
      <section className="pt-8 pb-8 border-b border-hairline">
        <h1 className="font-serif text-[clamp(1.85rem,3.6vw,3rem)] font-semibold uppercase leading-[1.12] tracking-wide text-ink max-w-4xl text-balance">
          {day.isSunday
            ? `MASOMO YA MISA ${day.title.toUpperCase()} YA MWAKA "${day.sundayCycle}" WA KANISA`
            : `MASOMO YA MISA ${day.title.toUpperCase()}`}
        </h1>

        <div className="mt-2.5 text-base sm:text-lg font-medium text-ink-body">
          {fullDateLabel}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-medium text-ink-muted">
          <span className="inline-flex items-center gap-2 text-ink">
            <LiturgicalSwatch color={day.color} size="md" />
            <span>Rangi ya Liturujia: {colorMeta.label.split('/')[0].trim()}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Mwaka {day.sundayCycle}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Mzunguko {day.weekdayCycle}</span>
          <span aria-hidden="true">·</span>
          <span>{day.seasonLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Ngazi {day.rankNgazi}</span>
        </div>

        {day.subtitle && (
          <p className="mt-2.5 text-sm text-ink-tertiary max-w-3xl leading-relaxed">
            {day.subtitle}
          </p>
        )}

        {day.variants && day.variants.length > 1 && (
          <SegmentedControl
            className="mt-6"
            ariaLabel="Chaguo la Misa"
            value={selectedVariantId || day.variants[0].id}
            onChange={setSelectedVariantId}
            options={day.variants.map((v) => ({ id: v.id, label: v.label }))}
          />
        )}
      </section>

      {/* Asymmetric 8/4 Editorial Reading Canvas */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {activeVariant ? `Masomo — ${activeVariant.label}` : 'Masomo ya Misa'}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <SegmentedControl
                size="sm"
                ariaLabel="Mwonekano wa maandiko"
                value={viewMode}
                onChange={setViewMode}
                options={[
                  { id: 'formatted', label: 'Mistari' },
                  { id: 'refs', label: 'Nukuu' },
                  { id: 'text', label: 'Maandishi' },
                ]}
              />

              {activeReading && (
                <Button variant="secondary" size="sm" onClick={handleCopyBulletin}>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-accent-forest" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? 'Imenakiliwa' : 'Nakili'}
                </Button>
              )}
            </div>
          </div>

          {activeReading ? (
            viewMode === 'text' ? (
              <Surface className="p-6 sm:p-8 overflow-x-auto">
                <pre className="font-mono text-xs sm:text-[13px] leading-[1.7] text-ink-body whitespace-pre-wrap select-all m-0">
                  {bulletinText}
                </pre>
              </Surface>
            ) : (
              <ReadingBlock
                reading={activeReading}
                season={day.season}
                sundayCycle={day.sundayCycle}
                vigilOTReadings={day.vigilOTReadings}
                verseBank={verseBank}
                versesLoading={versesLoading}
                showVerses={viewMode === 'formatted'}
              />
            )
          ) : (
            <EmptyState
              title="Hakuna masomo yaliyopatikana kwa siku hii katika hazina ya sasa."
              description="Unaweza kuvinjari masomo yote ya misimu kwenye sehemu ya Maktaba au kubadilisha mipangilio ya Epifania na Kupaa hapo juu."
            />
          )}

          {day.notes && day.notes.length > 0 && (
            <div className="mt-6 pt-5 border-t border-hairline space-y-2.5">
              <SectionLabel>Maelezo ya Liturujia</SectionLabel>
              {day.notes.map((note, idx) => (
                <p key={idx} className="text-sm text-ink-tertiary leading-relaxed">
                  {note}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Margin Rail: Saint, Preface, Color & Precedence */}
        <aside className="lg:col-span-4 space-y-6">
          <Surface tone="muted" className="p-6">
            <SectionLabel>Mtakatifu wa Siku ({day.swahiliDate})</SectionLabel>

            {day.saint ? (
              <>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-ink leading-snug">
                  {day.saint.jina}
                </h3>
                <div className="mt-1.5 text-xs text-ink-muted">
                  {day.saint.daraja} · Rangi: {day.saint.rangi}
                  {day.commonReading ? ` · ${day.commonReading.jina}` : ''}
                </div>
                <p className="mt-4 text-sm text-ink-body leading-[1.7]">{day.saint.wasifu}</p>
                {day.saintIsOptional && (
                  <p className="mt-3 pt-3 border-t border-hairline text-xs text-ink-muted leading-relaxed">
                    Kumbukumbu ya Hiari: masomo ya siku ya wiki yanabaki chaguo-msingi, na unaweza
                    kuchagua tabo ya &ldquo;Hiari ya Mtakatifu&rdquo; kwa masomo ya kawaida.
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Hakuna mtakatifu maalum aliyeorodheshwa kwa {day.swahiliDate} katika orodha hii ya
                watakatifu 100 wa Kalenda Kuu ya Kirumi.
              </p>
            )}
          </Surface>

          {day.preface && (
            <div className="border-t border-hairline pt-5">
              <SectionLabel>Prefasi Inayotumika</SectionLabel>
              <div className="mt-1.5 font-serif text-xl font-semibold text-ink">
                {day.preface.prefasi}
              </div>
              <p className="mt-1 text-sm text-ink-tertiary leading-relaxed">{day.preface.tukio}</p>
              <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                Inaonyesha jina na tukio pekee; maandishi kamili ya sala hupatikana katika Kitabu
                rasmi cha Misa.
              </p>
            </div>
          )}

          <div className="border-t border-hairline pt-5">
            <SectionLabel>Rangi ya Liturujia</SectionLabel>
            <div className="mt-2 flex items-center gap-2.5">
              <LiturgicalSwatch color={day.color} size="lg" />
              <span className="font-medium text-sm text-ink">{colorMeta.label}</span>
            </div>
            <p className="mt-1.5 text-sm text-ink-tertiary leading-relaxed">{day.colorMeaning}</p>
          </div>

          <div className="border-t border-hairline pt-5">
            <div className="flex items-center justify-between">
              <SectionLabel>Kiwango cha Kipaumbele</SectionLabel>
              <span className="font-mono text-xs tabular-nums text-ink">
                Ngazi {day.rankNgazi} / 9
              </span>
            </div>
            <div className="mt-1.5 text-sm font-medium text-ink">{day.rankLabel}</div>
            <p className="mt-1 text-xs text-ink-muted leading-relaxed">{day.rankNote}</p>
            <button
              type="button"
              onClick={onOpenReference}
              className={`mt-3 text-xs font-medium text-ink underline underline-offset-4 hover:text-ink-muted transition-colors rounded-sm ${FOCUS_RING}`}
            >
              Soma jedwali kamili la kipaumbele
            </button>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
};
