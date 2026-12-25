import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { getVerseEntry, type VerseBank, type VerseEntry } from '../lib/verses';
import type { ReadingLeaf, SundayCycle, VigilOTReading } from '../types/lectionary';

interface ReadingBlockProps {
  reading: ReadingLeaf;
  sundayCycle?: SundayCycle;
  vigilOTReadings?: VigilOTReading[];
  verseBank?: VerseBank | null;
  versesLoading?: boolean;
  showVerses?: boolean;
}

interface VerseTextDisplayProps {
  entry: VerseEntry | null;
  loading?: boolean;
  compact?: boolean;
}

export const VerseTextDisplay: React.FC<VerseTextDisplayProps> = ({
  entry,
  loading,
  compact,
}) => {
  if (loading) {
    return (
      <div className="mt-3 space-y-2 animate-pulse" aria-hidden="true">
        <div className="h-3.5 bg-[#EFECE5] rounded w-11/12" />
        <div className="h-3.5 bg-[#EFECE5] rounded w-4/5" />
      </div>
    );
  }
  if (!entry) return null;

  if (entry.s === 'DEUTERO' && entry.v.length === 0) {
    return (
      <p className="mt-2.5 text-xs italic text-[#78716C] leading-relaxed">
        Kitabu cha Deuterokanoniki ({entry.d || 'Agano la Kale la Kikatoliki'}) — hakipo katika
        tafsiri ya Swahili Union Version (vitabu 66). Tafadhali rejea Biblia Takatifu ya Kikatoliki.
      </p>
    );
  }

  if (entry.v.length === 0) return null;

  return (
    <div className={compact ? 'mt-2.5' : 'mt-3.5'}>
      <div
        className={`font-serif text-[#292524] leading-[1.82] max-w-[70ch] ${
          compact ? 'text-[16px]' : 'text-[18px] sm:text-[19px]'
        }`}
      >
        {entry.v.map((item, idx) => {
          const prev = idx > 0 ? entry.v[idx - 1] : null;
          const chapterChanged = prev && (prev.c !== item.c || prev.b !== item.b);
          const verseSkipped = prev && prev.c === item.c && item.v > prev.v + 1;
          return (
            <React.Fragment key={`${item.b}-${item.c}-${item.v}`}>
              {chapterChanged && (
                <span className="inline-block mx-1.5 font-sans text-[11px] font-semibold text-[#78716C]">
                  [{item.b} {item.c}]
                </span>
              )}
              {verseSkipped && (
                <span className="text-[#A8A29E] mx-1" aria-hidden="true">
                  …
                </span>
              )}
              <sup className="font-mono text-[10px] font-medium text-[#78716C] mr-1 ml-0.5 tabular-nums select-none">
                {item.v}
              </sup>
              <span>{item.t} </span>
            </React.Fragment>
          );
        })}
      </div>
      {entry.note && (
        <p className="mt-2 text-xs text-[#78716C] italic">{entry.note}</p>
      )}
      {entry.d && (
        <p className="mt-1.5 text-xs text-[#78716C] italic">
          Sehemu ya {entry.d} (Deuterokanoniki) haipo katika SUV.
        </p>
      )}
    </div>
  );
};

interface ReadingRowProps {
  label: string;
  citation: string;
  note?: string;
  isPrimary?: boolean;
  verseEntry?: VerseEntry | null;
  versesLoading?: boolean;
  showVerses?: boolean;
}

const ReadingRow: React.FC<ReadingRowProps> = ({
  label,
  citation,
  note,
  isPrimary,
  verseEntry,
  versesLoading,
  showVerses = true,
}) => {
  const isPlaceholder = citation === '[hakuna mstari maalum]';
  const isRubricBracket = !isPlaceholder && citation.startsWith('[') && citation.endsWith(']');
  const displayCitation = isPlaceholder
    ? 'Hakuna mstari maalum wa Shangilio katika Kitabu cha Misa.'
    : isRubricBracket
      ? citation.slice(1, -1)
      : citation;

  // Long readings (e.g. full Passion narrative) can collapse/expand cleanly
  const isVeryLong = (verseEntry?.v.length || 0) > 35;
  const [expanded, setExpanded] = useState(!isVeryLong);

  return (
    <div className="py-6 border-b border-[#E5E0D6] last:border-b-0">
      <div className="flex items-start justify-between gap-4">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B] mb-2">
          {label}
        </div>
        {showVerses && isVeryLong && verseEntry && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {expanded ? 'Kunja mistari' : `Soma mistari yote (${verseEntry.v.length})`}
          </button>
        )}
      </div>

      <div
        className={`font-serif leading-snug ${
          isPlaceholder || isRubricBracket
            ? 'text-lg italic text-[#7C756C]'
            : isPrimary
              ? 'text-[26px] sm:text-[30px] font-semibold text-[#1C1917]'
              : 'text-[22px] sm:text-[25px] font-medium text-[#1C1917]'
        }`}
      >
        {displayCitation}
      </div>

      {note && <p className="mt-1.5 text-sm text-[#6B645B] leading-relaxed">{note}</p>}

      {showVerses && !isPlaceholder && !isRubricBracket && (expanded || !isVeryLong) && (
        <VerseTextDisplay entry={verseEntry || null} loading={versesLoading} />
      )}
    </div>
  );
};

export const ReadingBlock: React.FC<ReadingBlockProps> = ({
  reading,
  sundayCycle = 'A',
  vigilOTReadings,
  verseBank = null,
  versesLoading = false,
  showVerses = true,
}) => {
  const [showAllVigilOT, setShowAllVigilOT] = useState(true);
  const [showPentecostAlt, setShowPentecostAlt] = useState<'primary' | 'B' | 'C'>('primary');

  const hasDualPalmGospel = Boolean(reading.INJILI_MSAFARA && reading.INJILI_MISA_YA_MATESO);
  const hasPentecostAlts = Boolean(
    reading.SOMO_LA_PILI_hiari_mwaka_B || reading.SOMO_LA_PILI_hiari_mwaka_C
  );

  const secondReading =
    hasPentecostAlts && showPentecostAlt === 'B' && reading.SOMO_LA_PILI_hiari_mwaka_B
      ? reading.SOMO_LA_PILI_hiari_mwaka_B
      : hasPentecostAlts && showPentecostAlt === 'C' && reading.SOMO_LA_PILI_hiari_mwaka_C
        ? reading.SOMO_LA_PILI_hiari_mwaka_C
        : reading.SOMO_LA_PILI;

  const gospel =
    hasPentecostAlts && showPentecostAlt === 'B' && reading.INJILI_hiari_mwaka_B
      ? reading.INJILI_hiari_mwaka_B
      : hasPentecostAlts && showPentecostAlt === 'C' && reading.INJILI_hiari_mwaka_C
        ? reading.INJILI_hiari_mwaka_C
        : reading.INJILI ||
          (reading[`INJILI_mwaka_${sundayCycle}` as keyof ReadingLeaf] as string | undefined);

  const acclamation =
    reading.SHANGILIO ||
    (reading[`SHANGILIO_mwaka_${sundayCycle}` as keyof ReadingLeaf] as string | undefined);

  return (
    <div className="bg-white border border-[#E5E0D6] rounded-lg px-6 sm:px-9 py-2">
      {/* Palm Sunday Procession Gospel */}
      {hasDualPalmGospel && reading.INJILI_MSAFARA && (
        <ReadingRow
          label="Injili ya Msafara (Kabla ya Misa)"
          citation={reading.INJILI_MSAFARA}
          note="Husomwa wakati wa kubariki matawi na maandamano ya kuingia kanisani."
          isPrimary
          verseEntry={getVerseEntry(verseBank, reading.INJILI_MSAFARA)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {/* Pentecost alternate reading selector */}
      {hasPentecostAlts && (
        <div className="py-4 border-b border-[#E5E0D6] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#6B645B]">
            Chagua chaguo la Somo la Pili na Injili la Pentekoste:
          </span>
          <div className="inline-flex items-center gap-1 p-1 bg-[#F3F0EA] rounded-md">
            {(
              [
                { id: 'primary', label: 'Msingi (A/B/C)' },
                { id: 'B', label: 'Hiari B' },
                { id: 'C', label: 'Hiari C' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShowPentecostAlt(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showPentecostAlt === opt.id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#6B645B] hover:text-[#1C1917]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Easter Vigil 7 Old Testament readings */}
      {vigilOTReadings && vigilOTReadings.length > 0 && (
        <div className="py-6 border-b border-[#E5E0D6]">
          <button
            type="button"
            onClick={() => setShowAllVigilOT((prev) => !prev)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B]">
                Masomo ya Agano la Kale ({vigilOTReadings.length})
              </div>
              <div className="font-serif text-xl font-medium text-[#1C1917] mt-1">
                Masomo Saba ya Vigilia ya Pasaka
              </div>
            </div>
            {showAllVigilOT ? (
              <ChevronUp className="w-5 h-5 text-[#6B645B] shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#6B645B] shrink-0" />
            )}
          </button>

          {showAllVigilOT && (
            <div className="mt-5 divide-y divide-[#EFECE5]">
              {vigilOTReadings.map((ot) => (
                <div key={ot.namba} className="py-4">
                  <div className="text-xs font-mono tabular-nums text-[#6B645B]">
                    Somo {ot.namba}
                  </div>
                  <div className="font-serif text-lg font-medium text-[#1C1917] mt-0.5">
                    {ot.SOMO}
                  </div>
                  {showVerses && (
                    <VerseTextDisplay
                      entry={getVerseEntry(verseBank, ot.SOMO)}
                      loading={versesLoading}
                      compact
                    />
                  )}
                  <div className="text-sm text-[#6B645B] mt-3 font-medium">
                    Wimbo: {ot.WIMBO}
                  </div>
                  {showVerses && (
                    <VerseTextDisplay
                      entry={getVerseEntry(verseBank, ot.WIMBO)}
                      loading={versesLoading}
                      compact
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Standard Reading 1 */}
      <ReadingRow
        label={vigilOTReadings ? 'Somo la Kwanza (Muhtasari)' : 'Somo la Kwanza'}
        citation={reading.SOMO_LA_KWANZA}
        verseEntry={getVerseEntry(verseBank, reading.SOMO_LA_KWANZA)}
        versesLoading={versesLoading}
        showVerses={showVerses}
      />

      {/* Pentecost Vigil alternate OT choices */}
      {reading.SOMO_LA_KWANZA_machaguo_mengine &&
        reading.SOMO_LA_KWANZA_machaguo_mengine.length > 0 && (
          <div className="py-5 border-b border-[#E5E0D6]">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B] mb-2.5">
              Machaguo Mengine ya Somo la Kwanza (Vigilia ya Pentekoste)
            </div>
            <ul className="space-y-2">
              {reading.SOMO_LA_KWANZA_machaguo_mengine.map((choice, idx) => (
                <li key={idx} className="text-sm text-[#44403C] font-serif text-[17px]">
                  <span className="font-mono text-xs text-[#6B645B] mr-2 tabular-nums">
                    {idx + 1}.
                  </span>
                  {choice}
                </li>
              ))}
            </ul>
          </div>
        )}

      {/* Responsorial Psalm */}
      <ReadingRow
        label="Wimbo wa Katikati"
        citation={reading.WIMBO_WA_KATIKATI}
        verseEntry={getVerseEntry(verseBank, reading.WIMBO_WA_KATIKATI)}
        versesLoading={versesLoading}
        showVerses={showVerses}
      />

      {/* Second Reading */}
      {secondReading && (
        <ReadingRow
          label="Somo la Pili"
          citation={secondReading}
          verseEntry={getVerseEntry(verseBank, secondReading)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {/* Gospel Acclamation */}
      {acclamation && (
        <ReadingRow
          label="Shangilio la Injili"
          citation={acclamation}
          verseEntry={getVerseEntry(verseBank, acclamation)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {/* Gospel / Passion Gospel */}
      {hasDualPalmGospel && reading.INJILI_MISA_YA_MATESO ? (
        <ReadingRow
          label="Injili ya Misa ya Mateso"
          citation={reading.INJILI_MISA_YA_MATESO}
          note="Masimulizi kamili ya Mateso ya Bwana wakati wa Liturujia ya Neno."
          isPrimary
          verseEntry={getVerseEntry(verseBank, reading.INJILI_MISA_YA_MATESO)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      ) : gospel ? (
        <ReadingRow
          label="Injili"
          citation={gospel}
          isPrimary
          verseEntry={getVerseEntry(verseBank, gospel)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      ) : null}

      {showVerses && verseBank && (
        <div className="py-3.5 border-t border-[#EFECE5] text-[11px] text-[#78716C]">
          Mistari ya vitabu 66 imetoka katika Swahili Union Version (SUV, 1997) na imepatanishwa
          na namba za Leksionari ya Kikatoliki (Zaburi 62 na vifungu vya Agano la Kale). Vitabu
          vya Deuterokanoniki vinatumia World English Bible (WEB, Public Domain) kama maandishi
          halisi ya muda hadi tafsiri ya wazi ya Kiswahili ipatikane.
        </div>
      )}
    </div>
  );
};
