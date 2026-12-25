import React, { useEffect, useState } from 'react';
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
import { formatVersesPlainText, getVerseEntry, useVerseBank } from '../lib/verses';
import type { LiturgicalConfig, ResolvedLiturgicalDay } from '../types/lectionary';
import { ReadingBlock } from './ReadingBlock';

interface DailyViewProps {
  day: ResolvedLiturgicalDay;
  config: LiturgicalConfig;
  onChangeDate: (date: Date) => void;
  onChangeConfig: (config: LiturgicalConfig) => void;
  onOpenReference: () => void;
  onOpenCalendar: () => void;
}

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
  const [showVerses, setShowVerses] = useState(true);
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

  const handleCopyCitations = async () => {
    if (!activeReading) return;
    const formatSection = (label: string, ref?: string | null) => {
      if (!ref) return '';
      const entry = showVerses ? getVerseEntry(verseBank, ref) : null;
      const text = formatVersesPlainText(entry);
      return text ? `${label}: ${ref}\n${text}\n` : `${label}: ${ref}`;
    };

    const gospelRef =
      activeReading.INJILI_MISA_YA_MATESO ||
      activeReading.INJILI ||
      (activeReading[`INJILI_mwaka_${day.sundayCycle}` as keyof typeof activeReading] as string | undefined);

    const lines = [
      `${day.title}`,
      `${formatSwahiliFullDate(day.date)} · ${day.seasonLabel} · ${day.activeCycleLabel}`,
      '',
      activeReading.INJILI_MSAFARA ? formatSection('Injili ya Msafara', activeReading.INJILI_MSAFARA) : '',
      formatSection('Somo la Kwanza', activeReading.SOMO_LA_KWANZA),
      formatSection('Wimbo wa Katikati', activeReading.WIMBO_WA_KATIKATI),
      activeReading.SOMO_LA_PILI ? formatSection('Somo la Pili', activeReading.SOMO_LA_PILI) : '',
      activeReading.SHANGILIO ? formatSection('Shangilio', activeReading.SHANGILIO) : '',
      formatSection(
        activeReading.INJILI_MISA_YA_MATESO ? 'Injili ya Mateso' : 'Injili',
        gospelRef
      ),
    ].filter((line, idx, arr) => line !== '' || arr[idx - 1] !== '');

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored cleanly inside restricted iframes
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
      {/* Subtle liturgical color band & date navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5E0D6]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeDate(addDays(day.date, -1))}
            aria-label="Siku iliyopita"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E5E0D6] bg-white text-[#1C1917] hover:bg-[#F3F0EA] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <label className="relative inline-flex items-center">
            <span className="sr-only">Chagua tarehe</span>
            <input
              type="date"
              value={formatDateKey(day.date)}
              onChange={(e) => {
                if (e.target.value) onChangeDate(parseDateKey(e.target.value));
              }}
              className="h-9 px-3 text-sm font-mono tabular-nums bg-white border border-[#E5E0D6] rounded-md text-[#1C1917] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={() => onChangeDate(addDays(day.date, 1))}
            aria-label="Siku inayofuata"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E5E0D6] bg-white text-[#1C1917] hover:bg-[#F3F0EA] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#44403C] bg-white border border-[#E5E0D6] rounded-md hover:bg-[#F3F0EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Mipangilio ya Jimbo
          </button>

          <button
            type="button"
            onClick={onOpenCalendar}
            className="inline-flex items-center px-3 py-2 text-xs font-medium text-[#44403C] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tazama Mwezi
          </button>
        </div>
      </div>

      {/* Collapsible diocese configuration drawer */}
      {showSettings && (
        <div className="mt-4 p-5 bg-[#F3F0EA] border border-[#E5E0D6] rounded-lg grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.keepThursdaySolemnities}
              onChange={(e) =>
                onChangeConfig({ ...config, keepThursdaySolemnities: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-[#1C1917] cursor-pointer"
            />
            <div>
              <div className="text-sm font-medium text-[#1C1917]">
                Baki na Alhamisi kwa Kupaa na Ekaristi (Corpus Christi)
              </div>
              <p className="text-xs text-[#6B645B] mt-0.5 leading-relaxed">
                Ikizimwa (chaguo-msingi), sikukuu hizi huhamishiwa Jumapili inayofuata kama
                inavyofanywa katika majimbo mengi.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.fixedEpiphanyJan6}
              onChange={(e) =>
                onChangeConfig({ ...config, fixedEpiphanyJan6: e.target.checked })
              }
              className="mt-1 h-4 w-4 accent-[#1C1917] cursor-pointer"
            />
            <div>
              <div className="text-sm font-medium text-[#1C1917]">
                Epifania ya tarehe ya kudumu (Januari 6)
              </div>
              <p className="text-xs text-[#6B645B] mt-0.5 leading-relaxed">
                Ikizimwa, Epifania huadhimishwa Jumapili kati ya Januari 2–8. Ikibaki Januari 6,
                Jumapili ya Pili baada ya Noeli inaweza kutokea.
              </p>
            </div>
          </label>
        </div>
      )}

      {/* Editorial Broadsheet Masthead for the Selected Day */}
      <section className="pt-8 pb-8 border-b border-[#E5E0D6]">
        {/* Unboxed quiet metadata line with typographic separators */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-[#6B645B]">
          <span className="inline-flex items-center gap-2 text-[#1C1917]">
            <span
              aria-hidden="true"
              className="inline-block w-3 h-3 rounded-[2px] border border-black/15"
              style={{ backgroundColor: colorMeta.hex }}
            />
            <span>Rangi: {colorMeta.label}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatSwahiliFullDate(day.date)}</span>
          <span aria-hidden="true">·</span>
          <span>{day.seasonLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Mwaka {day.sundayCycle} / Mzunguko {day.weekdayCycle}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Ngazi {day.rankNgazi}</span>
        </div>

        <h1 className="mt-4 font-serif text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1917] max-w-4xl text-balance">
          {day.title}
        </h1>

        {day.subtitle && (
          <p className="mt-3 text-base sm:text-lg text-[#57534E] max-w-3xl leading-relaxed">
            {day.subtitle}
          </p>
        )}

        {/* Mass variant tabs when applicable (Christmas 4 Masses, Assumption Vigil/Day, etc.) */}
        {day.variants && day.variants.length > 1 && (
          <div className="mt-6 flex flex-wrap items-center gap-1 p-1 bg-[#F3F0EA] border border-[#E5E0D6] rounded-lg w-fit">
            {day.variants.map((variant) => {
              const isActive = variant.id === selectedVariantId;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#6B645B] hover:text-[#1C1917]'
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Asymmetric 70/30 Editorial Reading Canvas */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Main Column: Readings */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              {activeVariant ? `Masomo — ${activeVariant.label}` : 'Masomo ya Misa'}
            </h2>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-0.5 p-0.5 bg-[#F3F0EA] border border-[#E5E0D6] rounded-md">
                <button
                  type="button"
                  onClick={() => setShowVerses(true)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showVerses ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B645B] hover:text-[#1C1917]'
                  }`}
                >
                  Mistari
                </button>
                <button
                  type="button"
                  onClick={() => setShowVerses(false)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !showVerses ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#6B645B] hover:text-[#1C1917]'
                  }`}
                >
                  Nukuu Pekee
                </button>
              </div>

              {activeReading && (
                <button
                  type="button"
                  onClick={handleCopyCitations}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#44403C] hover:text-[#1C1917] border border-[#E5E0D6] bg-white rounded-md hover:bg-[#F3F0EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#1F5C3B]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Imenakiliwa' : showVerses ? 'Nakili na Mistari' : 'Nakili Nukuu'}
                </button>
              )}
            </div>
          </div>

          {activeReading ? (
            <ReadingBlock
              reading={activeReading}
              sundayCycle={day.sundayCycle}
              vigilOTReadings={day.vigilOTReadings}
              verseBank={verseBank}
              versesLoading={versesLoading}
              showVerses={showVerses}
            />
          ) : (
            <div className="bg-white border border-[#E5E0D6] rounded-lg p-8 text-[#6B645B]">
              <p className="font-serif text-xl text-[#1C1917]">
                Hakuna masomo yaliyopatikana kwa siku hii katika hazina ya sasa.
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                Unaweza kuvinjari masomo yote ya misimu kwenye sehemu ya Maktaba au kubadilisha
                mipangilio ya Epifania na Kupaa hapo juu.
              </p>
            </div>
          )}

          {/* Contextual liturgical notes */}
          {day.notes && day.notes.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[#E5E0D6] space-y-2.5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B]">
                Maelezo ya Liturujia
              </div>
              {day.notes.map((note, idx) => (
                <p key={idx} className="text-sm text-[#57534E] leading-relaxed">
                  {note}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Margin Rail: Saint, Preface, Color & Precedence */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Saint of the Day */}
          <div className="bg-[#F3F0EA] border border-[#E5E0D6] rounded-lg p-6">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B]">
              Mtakatifu wa Siku ({day.swahiliDate})
            </div>

            {day.saint ? (
              <>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917] leading-snug">
                  {day.saint.jina}
                </h3>
                <div className="mt-1.5 text-xs text-[#6B645B]">
                  {day.saint.daraja} · Rangi: {day.saint.rangi}
                  {day.commonReading ? ` · ${day.commonReading.jina}` : ''}
                </div>
                <p className="mt-4 text-sm text-[#292524] leading-[1.7]">{day.saint.wasifu}</p>
                {day.saintIsOptional && (
                  <p className="mt-3 pt-3 border-t border-[#E5E0D6] text-xs text-[#6B645B] leading-relaxed">
                    Kumbukumbu ya Hiari: masomo ya siku ya wiki yanabaki chaguo-msingi, na unaweza
                    kuchagua tabo ya &ldquo;Hiari ya Mtakatifu&rdquo; kwa masomo ya kawaida.
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm text-[#6B645B] leading-relaxed">
                Hakuna mtakatifu maalum aliyeorodheshwa kwa {day.swahiliDate} katika orodha hii ya
                watakatifu 100 wa Kalenda Kuu ya Kirumi.
              </p>
            )}
          </div>

          {/* Applicable Preface */}
          {day.preface && (
            <div className="border-t border-[#E5E0D6] pt-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B]">
                Prefasi Inayotumika
              </div>
              <div className="mt-1.5 font-serif text-xl font-semibold text-[#1C1917]">
                {day.preface.prefasi}
              </div>
              <p className="mt-1 text-sm text-[#57534E] leading-relaxed">{day.preface.tukio}</p>
              <p className="mt-2 text-xs text-[#6B645B] leading-relaxed">
                Inaonyesha jina na tukio pekee; maandishi kamili ya sala hupatikana katika Kitabu
                rasmi cha Misa.
              </p>
            </div>
          )}

          {/* Liturgical Color Meaning */}
          <div className="border-t border-[#E5E0D6] pt-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B]">
              Rangi ya Liturujia
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-[3px] border border-black/15 shrink-0"
                style={{ backgroundColor: colorMeta.hex }}
              />
              <span className="font-medium text-sm text-[#1C1917]">{colorMeta.label}</span>
            </div>
            <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">{day.colorMeaning}</p>
          </div>

          {/* Precedence Rule */}
          <div className="border-t border-[#E5E0D6] pt-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B]">
                Kiwango cha Kipaumbele
              </span>
              <span className="font-mono text-xs tabular-nums text-[#1C1917]">
                Ngazi {day.rankNgazi} / 9
              </span>
            </div>
            <div className="mt-1.5 text-sm font-medium text-[#1C1917]">{day.rankLabel}</div>
            <p className="mt-1 text-xs text-[#6B645B] leading-relaxed">{day.rankNote}</p>
            <button
              type="button"
              onClick={onOpenReference}
              className="mt-3 text-xs font-medium text-[#1C1917] underline underline-offset-4 hover:text-[#6B645B] transition-colors cursor-pointer"
            >
              Soma jedwali kamili la kipaumbele
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
