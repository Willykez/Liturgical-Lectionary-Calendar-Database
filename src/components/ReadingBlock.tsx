import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  extractPsalmRefrain,
  formatShortCitation,
  getAcclamationFraming,
  getReadingClosingText,
  getVerseEntry,
  groupVersesIntoParagraphs,
  groupVersesIntoStanzas,
  type ReadingRole,
  type VerseBank,
  type VerseEntry,
} from '../lib/verses';
import type { ReadingLeaf, SeasonKey, SundayCycle, VigilOTReading } from '../types/lectionary';
import { FOCUS_RING, SectionLabel, SegmentedControl, Surface } from './ui';

interface ReadingBlockProps {
  reading: ReadingLeaf;
  season?: SeasonKey;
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
  role?: ReadingRole;
  explicitRefrain?: string;
  isLent?: boolean;
}

/* Highlights quoted direct speech gently in editorial bold-italic serif */
function renderWithQuotedEmphasis(text: string): React.ReactNode {
  const parts = text.split(/("[^"]{3,}")/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    part.startsWith('"') && part.endsWith('"') ? (
      <strong key={idx} className="font-semibold text-ink">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export const VerseTextDisplay: React.FC<VerseTextDisplayProps> = ({
  entry,
  loading,
  compact,
  role = 'first',
  explicitRefrain,
  isLent = false,
}) => {
  if (loading) {
    return (
      <div className="mt-3 space-y-2 animate-pulse" aria-hidden="true">
        <div className="h-3.5 bg-surface-active rounded w-11/12" />
        <div className="h-3.5 bg-surface-active rounded w-4/5" />
      </div>
    );
  }
  if (!entry) return null;

  if (entry.s === 'DEUTERO' && entry.v.length === 0) {
    return (
      <p className="mt-2.5 text-xs italic text-ink-subtle leading-relaxed">
        Kitabu cha Deuterokanoniki ({entry.d || 'Agano la Kale la Kikatoliki'}) — hakipo katika
        tafsiri ya Swahili Union Version (vitabu 66). Tafadhali rejea Biblia Takatifu ya Kikatoliki.
      </p>
    );
  }

  if (role === 'psalm') {
    const stanzas = groupVersesIntoStanzas(entry);
    const refrain = extractPsalmRefrain(entry, explicitRefrain);
    if (stanzas.length === 0) return null;

    return (
      <div className={compact ? 'mt-3' : 'mt-4'}>
        <div
          className={`font-serif text-ink-body max-w-[68ch] space-y-5 ${
            compact ? 'text-[16px] leading-[1.68]' : 'text-[18px] sm:text-[19px] leading-[1.72]'
          }`}
        >
          {stanzas.map((lines, sIdx) => (
            <div key={sIdx} className="space-y-1">
              {lines.map((line, lIdx) => (
                <p key={lIdx} className="m-0">
                  {line}
                </p>
              ))}
              {refrain && (
                <p className="m-0 pt-1 text-ink">
                  <strong className="font-semibold">(K)</strong>{' '}
                  <em className="italic">{refrain}</em>
                </p>
              )}
            </div>
          ))}
        </div>
        {entry.note && <p className="mt-3 text-xs text-ink-subtle italic">{entry.note}</p>}
      </div>
    );
  }

  if (role === 'acclamation') {
    const prose = groupVersesIntoParagraphs(entry).join(' ');
    const frame = getAcclamationFraming(isLent);
    return (
      <div className={compact ? 'mt-3' : 'mt-4'}>
        <div
          className={`font-serif max-w-[68ch] space-y-1.5 ${
            compact ? 'text-[16px] leading-[1.68]' : 'text-[18px] sm:text-[19px] leading-[1.72]'
          }`}
        >
          <div className="font-semibold text-ink">{frame.open}</div>
          {prose && <p className="m-0 italic text-ink-body">{renderWithQuotedEmphasis(prose)}</p>}
          <div className="font-semibold text-ink">{frame.close}</div>
        </div>
        {entry.note && <p className="mt-3 text-xs text-ink-subtle italic">{entry.note}</p>}
      </div>
    );
  }

  const paragraphs = groupVersesIntoParagraphs(entry);
  if (paragraphs.length === 0) return null;

  return (
    <div className={compact ? 'mt-2.5' : 'mt-4'}>
      <div
        className={`font-serif text-ink-body max-w-[68ch] space-y-4 ${
          compact ? 'text-[16px] leading-[1.72]' : 'text-[18px] sm:text-[19px] leading-[1.82]'
        }`}
      >
        {paragraphs.map((p, idx) => (
          <p key={idx} className={`m-0 ${idx === 0 ? 'indent-7 sm:indent-9' : ''}`}>
            {renderWithQuotedEmphasis(p)}
          </p>
        ))}
      </div>
      {entry.note && <p className="mt-3 text-xs text-ink-subtle italic">{entry.note}</p>}
      {entry.d && (
        <p className="mt-1.5 text-xs text-ink-subtle italic">
          Sehemu ya {entry.d} (Deuterokanoniki) haipo katika SUV.
        </p>
      )}
    </div>
  );
};

interface ReadingRowProps {
  label: string;
  citation: string;
  role: ReadingRole;
  italicCitation?: boolean;
  explicitRefrain?: string;
  isLent?: boolean;
  note?: string;
  verseEntry?: VerseEntry | null;
  versesLoading?: boolean;
  showVerses?: boolean;
}

const ReadingRow: React.FC<ReadingRowProps> = ({
  label,
  citation,
  role,
  italicCitation = false,
  explicitRefrain,
  isLent = false,
  note,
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
      : formatShortCitation(citation);

  const isVeryLong = (verseEntry?.v.length || 0) > 35;
  const [expanded, setExpanded] = useState(!isVeryLong);
  const closing = !isPlaceholder && !isRubricBracket ? getReadingClosingText(role) : null;

  return (
    <section className="py-7 border-b border-hairline last:border-b-0">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-[21px] sm:text-[23px] font-semibold text-ink leading-snug">
            {label}
          </h3>
          <div
            className={`mt-0.5 text-[15px] sm:text-[16px] ${
              isPlaceholder || isRubricBracket
                ? 'italic text-ink-subtle font-serif'
                : italicCitation
                  ? 'italic font-semibold text-ink-secondary font-serif'
                  : 'font-semibold text-ink-secondary font-serif'
            }`}
          >
            {displayCitation}
          </div>
        </div>

        {showVerses && isVeryLong && verseEntry && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className={`text-xs font-medium text-ink-tertiary hover:text-ink transition-colors whitespace-nowrap shrink-0 rounded-sm mt-1 ${FOCUS_RING}`}
          >
            {expanded ? 'Kunja mistari' : `Soma yote (${verseEntry.v.length})`}
          </button>
        )}
      </div>

      {note && <p className="mt-2 text-xs text-ink-muted leading-relaxed">{note}</p>}

      {showVerses && !isPlaceholder && !isRubricBracket && (expanded || !isVeryLong) && (
        <>
          <VerseTextDisplay
            entry={verseEntry || null}
            loading={versesLoading}
            role={role}
            explicitRefrain={explicitRefrain}
            isLent={isLent}
          />
          {closing && (
            <p className="mt-5 m-0 font-serif text-[17px] sm:text-[18px] font-semibold italic text-ink">
              {closing}
            </p>
          )}
        </>
      )}
    </section>
  );
};

export const ReadingBlock: React.FC<ReadingBlockProps> = ({
  reading,
  season,
  sundayCycle = 'A',
  vigilOTReadings,
  verseBank = null,
  versesLoading = false,
  showVerses = true,
}) => {
  const [showAllVigilOT, setShowAllVigilOT] = useState(true);
  const [showPentecostAlt, setShowPentecostAlt] = useState<'primary' | 'B' | 'C'>('primary');
  const isLent = season === 'kwaresima';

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
    <Surface className="px-6 sm:px-10 py-2">
      {/* Optional Entrance Antiphon (rendered only when present in dataset) */}
      {reading.WIMBO_WA_MWANZO && (
        <ReadingRow
          label="Wimbo wa Mwanzo"
          citation={reading.WIMBO_WA_MWANZO}
          role="entrance"
          verseEntry={getVerseEntry(verseBank, reading.WIMBO_WA_MWANZO)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {/* Palm Sunday Procession Gospel */}
      {hasDualPalmGospel && reading.INJILI_MSAFARA && (
        <ReadingRow
          label="Somo la Injili ya Msafara"
          citation={reading.INJILI_MSAFARA}
          role="gospel"
          note="Husomwa wakati wa kubariki matawi na maandamano ya kuingia kanisani."
          verseEntry={getVerseEntry(verseBank, reading.INJILI_MSAFARA)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {/* Pentecost alternate reading selector */}
      {hasPentecostAlts && (
        <div className="py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-muted">
            Chagua chaguo la Somo la Pili na Injili la Pentekoste:
          </span>
          <SegmentedControl
            size="sm"
            ariaLabel="Chaguo la masomo ya Pentekoste"
            value={showPentecostAlt}
            onChange={setShowPentecostAlt}
            options={[
              { id: 'primary', label: 'Msingi (A/B/C)' },
              { id: 'B', label: 'Hiari B' },
              { id: 'C', label: 'Hiari C' },
            ]}
          />
        </div>
      )}

      {/* Easter Vigil 7 Old Testament readings */}
      {vigilOTReadings && vigilOTReadings.length > 0 && (
        <div className="py-6 border-b border-hairline">
          <button
            type="button"
            onClick={() => setShowAllVigilOT((prev) => !prev)}
            className={`w-full flex items-center justify-between text-left rounded-sm ${FOCUS_RING}`}
          >
            <div>
              <SectionLabel>Masomo ya Agano la Kale ({vigilOTReadings.length})</SectionLabel>
              <div className="font-serif text-xl font-medium text-ink mt-1">
                Masomo Saba ya Vigilia ya Pasaka
              </div>
            </div>
            {showAllVigilOT ? (
              <ChevronUp className="w-5 h-5 text-ink-muted shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-ink-muted shrink-0" />
            )}
          </button>

          {showAllVigilOT && (
            <div className="mt-5 divide-y divide-hairline-soft">
              {vigilOTReadings.map((ot) => (
                <div key={ot.namba} className="py-4">
                  <div className="text-xs font-mono tabular-nums text-ink-muted">
                    Somo {ot.namba}: {formatShortCitation(ot.SOMO)}
                  </div>
                  {showVerses && (
                    <VerseTextDisplay
                      entry={getVerseEntry(verseBank, ot.SOMO)}
                      loading={versesLoading}
                      role="first"
                      compact
                    />
                  )}
                  <div className="text-sm text-ink-muted mt-3 font-medium">
                    Wimbo: {formatShortCitation(ot.WIMBO)}
                  </div>
                  {showVerses && (
                    <VerseTextDisplay
                      entry={getVerseEntry(verseBank, ot.WIMBO)}
                      loading={versesLoading}
                      role="psalm"
                      compact
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ReadingRow
        label="Somo la Kwanza"
        citation={reading.SOMO_LA_KWANZA}
        role="first"
        verseEntry={getVerseEntry(verseBank, reading.SOMO_LA_KWANZA)}
        versesLoading={versesLoading}
        showVerses={showVerses}
      />

      {reading.SOMO_LA_KWANZA_machaguo_mengine &&
        reading.SOMO_LA_KWANZA_machaguo_mengine.length > 0 && (
          <div className="py-4 border-b border-hairline">
            <SectionLabel className="mb-2.5">
              Machaguo Mengine ya Somo la Kwanza (Vigilia ya Pentekoste)
            </SectionLabel>
            <ul className="space-y-2">
              {reading.SOMO_LA_KWANZA_machaguo_mengine.map((choice, idx) => (
                <li key={idx} className="text-ink-secondary font-serif text-[17px]">
                  <span className="font-mono text-xs text-ink-muted mr-2 tabular-nums">
                    {idx + 1}.
                  </span>
                  {choice}
                </li>
              ))}
            </ul>
          </div>
        )}

      <ReadingRow
        label="Wimbo wa Katikati"
        citation={reading.WIMBO_WA_KATIKATI}
        role="psalm"
        explicitRefrain={reading.KIITIKIO_WIMBO}
        verseEntry={getVerseEntry(verseBank, reading.WIMBO_WA_KATIKATI)}
        versesLoading={versesLoading}
        showVerses={showVerses}
      />

      {secondReading && (
        <ReadingRow
          label="Somo la Pili"
          citation={secondReading}
          role="second"
          italicCitation
          verseEntry={getVerseEntry(verseBank, secondReading)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {acclamation && (
        <ReadingRow
          label="Shangilio"
          citation={acclamation}
          role="acclamation"
          italicCitation
          isLent={isLent}
          verseEntry={getVerseEntry(verseBank, acclamation)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      )}

      {hasDualPalmGospel && reading.INJILI_MISA_YA_MATESO ? (
        <ReadingRow
          label="Somo la Injili ya Mateso"
          citation={reading.INJILI_MISA_YA_MATESO}
          role="gospel"
          note="Masimulizi kamili ya Mateso ya Bwana wakati wa Liturujia ya Neno."
          verseEntry={getVerseEntry(verseBank, reading.INJILI_MISA_YA_MATESO)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      ) : gospel ? (
        <ReadingRow
          label="Somo la Injili"
          citation={gospel}
          role="gospel"
          verseEntry={getVerseEntry(verseBank, gospel)}
          versesLoading={versesLoading}
          showVerses={showVerses}
        />
      ) : null}

      {showVerses && verseBank && (
        <div className="py-3.5 border-t border-hairline-soft text-[11px] text-ink-subtle leading-relaxed">
          Swahili Union Version (SUV, 1997) · Namba zimepatanishwa na Leksionari ya Kikatoliki ·
          Vitabu vya Deuterokanoniki vinatumia World English Bible (Public Domain).
        </div>
      )}
    </Surface>
  );
};
