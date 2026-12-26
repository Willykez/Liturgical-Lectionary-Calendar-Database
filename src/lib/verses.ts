import { useEffect, useState } from 'react';
import type { ReadingLeaf, ResolvedLiturgicalDay } from '../types/lectionary';

export interface BibleVerseItem {
  b: string; // book name
  c: number; // chapter
  v: number; // verse
  t: string; // clean Swahili text
}

export interface VerseEntry {
  s: 'SUV' | 'WEB' | 'DEUTERO';
  v: BibleVerseItem[];
  d?: string;    // deuterocanonical book name if missing from 66-book SUV
  note?: string; // versification / translation note
}

export type VerseBank = Record<string, VerseEntry>;

let cachedBank: VerseBank | null = null;
let loadPromise: Promise<VerseBank> | null = null;

export function loadVerseBank(): Promise<VerseBank> {
  if (cachedBank) return Promise.resolve(cachedBank);
  if (!loadPromise) {
    loadPromise = fetch('/data/verses_suv.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<VerseBank>;
      })
      .then((data) => {
        cachedBank = data;
        return data;
      })
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
  }
  return loadPromise;
}

export function useVerseBank(): { bank: VerseBank | null; loading: boolean; error: string | null } {
  const [bank, setBank] = useState<VerseBank | null>(cachedBank);
  const [loading, setLoading] = useState<boolean>(!cachedBank);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedBank) {
      setBank(cachedBank);
      setLoading(false);
      return;
    }
    let active = true;
    loadVerseBank()
      .then((data) => {
        if (active) {
          setBank(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Imeshindwa kupakia mistari ya Biblia.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { bank, loading, error };
}

export function getVerseEntry(bank: VerseBank | null, ref: string | undefined | null): VerseEntry | null {
  if (!bank || !ref) return null;
  const trimmed = ref.trim();
  if (!trimmed || trimmed.startsWith('[')) return null;
  return bank[trimmed] || null;
}

/* Standard Swahili Catholic book abbreviations for bulletin / WhatsApp format */
const BOOK_ABBR: [string, string][] = [
  ['1 Mambo ya Nyakati', '1Nya'],
  ['2 Mambo ya Nyakati', '2Nya'],
  ['1 Wathesalonike', '1Thes'],
  ['2 Wathesalonike', '2Thes'],
  ['1 Wakorintho', '1Kor'],
  ['2 Wakorintho', '2Kor'],
  ['1 Wamakabayo', '1Mak'],
  ['2 Wamakabayo', '2Mak'],
  ['1 Timotheo', '1Tim'],
  ['2 Timotheo', '2Tim'],
  ['1 Samweli', '1Sam'],
  ['2 Samweli', '2Sam'],
  ['1 Wafalme', '1Fal'],
  ['2 Wafalme', '2Fal'],
  ['1 Petro', '1Pet'],
  ['2 Petro', '2Pet'],
  ['1 Yohana', '1Yn'],
  ['2 Yohana', '2Yn'],
  ['3 Yohana', '3Yn'],
  ['1 Yohane', '1Yn'],
  ['2 Yohane', '2Yn'],
  ['3 Yohane', '3Yn'],
  ['Kumbukumbu la Torati', 'Kum'],
  ['Matendo ya Mitume', 'Mdo'],
  ['Wimbo wa Nyimbo', 'Wim'],
  ['Maombolezo', 'Mao'],
  ['Mwanzo', 'Mwa'],
  ['Kutoka', 'Kut'],
  ['Walawi', 'Law'],
  ['Hesabu', 'Hes'],
  ['Yoshua', 'Yos'],
  ['Waamuzi', 'Amu'],
  ['Ruthu', 'Rut'],
  ['Ezra', 'Ezr'],
  ['Nehemia', 'Neh'],
  ['Esta', 'Est'],
  ['Tobiti', 'Tob'],
  ['Yudith', 'Yud'],
  ['Yudithi', 'Yud'],
  ['Ayubu', 'Ayu'],
  ['Zaburi', 'Zab'],
  ['Mithali', 'Mit'],
  ['Mhubiri', 'Mhu'],
  ['Hekima', 'Hek'],
  ['Sira', 'Sir'],
  ['Siraki', 'Sir'],
  ['Isaya', 'Isa'],
  ['Yeremia', 'Yer'],
  ['Baruku', 'Bar'],
  ['Ezekieli', 'Eze'],
  ['Danieli', 'Dan'],
  ['Hosea', 'Hos'],
  ['Yoeli', 'Yoe'],
  ['Amosi', 'Amo'],
  ['Obadia', 'Oba'],
  ['Yona', 'Yon'],
  ['Mika', 'Mik'],
  ['Nahumu', 'Nah'],
  ['Habakuki', 'Hab'],
  ['Sefania', 'Sef'],
  ['Hagai', 'Hag'],
  ['Zekaria', 'Zek'],
  ['Malaki', 'Mal'],
  ['Mathayo', 'Mt'],
  ['Marko', 'Mk'],
  ['Luka', 'Lk'],
  ['Yohana', 'Yn'],
  ['Yohane', 'Yn'],
  ['Warumi', 'Rum'],
  ['Wagalatia', 'Gal'],
  ['Waefeso', 'Efe'],
  ['Wafilipi', 'Flp'],
  ['Wakolosai', 'Kol'],
  ['Tito', 'Tit'],
  ['Filemoni', 'Flm'],
  ['Waebrania', 'Ebr'],
  ['Yakobo', 'Yak'],
  ['Yuda', 'Yda'],
  ['Ufunuo', 'Ufu'],
];

export function formatShortCitation(ref: string): string {
  const trimmed = ref.trim();
  for (const [full, abbr] of BOOK_ABBR) {
    if (trimmed.startsWith(`${full} `)) {
      return `${abbr} ${trimmed.slice(full.length + 1)}`;
    }
  }
  return trimmed;
}

/**
 * Splits a poetic verse string into natural proclamation lines
 * (breaking after semicolons so psalms and blessings breathe cleanly).
 */
export function splitProclamationLines(text: string): string[] {
  return text
    .split(/(?<=;)\s+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Groups verses into stanzas whenever chapter/book changes or verse numbers jump,
 * matching the printed Catholic Lectionary spacing.
 */
export function groupVersesIntoStanzas(entry: VerseEntry | null): string[][] {
  if (!entry || !entry.v || entry.v.length === 0) return [];
  const stanzas: string[][] = [];
  let current: string[] = [];

  for (let i = 0; i < entry.v.length; i++) {
    const item = entry.v[i];
    const prev = i > 0 ? entry.v[i - 1] : null;
    const shouldBreakStanza =
      prev !== null &&
      (prev.b !== item.b || prev.c !== item.c || item.v > prev.v + 1);

    if (shouldBreakStanza && current.length > 0) {
      stanzas.push(current);
      current = [];
    }

    const lines = splitProclamationLines(item.t);
    for (const line of lines) {
      current.push(line);
    }
  }

  if (current.length > 0) {
    stanzas.push(current);
  }
  return stanzas;
}

/**
 * Groups prose reading verses into smooth flowing paragraphs
 * (splitting only when chapter changes or verse numbering skips).
 */
export function groupVersesIntoParagraphs(entry: VerseEntry | null): string[] {
  if (!entry || !entry.v || entry.v.length === 0) return [];
  const paragraphs: string[] = [];
  let current: string[] = [];

  for (let i = 0; i < entry.v.length; i++) {
    const item = entry.v[i];
    const prev = i > 0 ? entry.v[i - 1] : null;
    const shouldBreak =
      prev !== null &&
      (prev.b !== item.b || prev.c !== item.c || item.v > prev.v + 1);

    if (shouldBreak && current.length > 0) {
      paragraphs.push(current.join(' '));
      current = [];
    }
    current.push(item.t.trim());
  }

  if (current.length > 0) {
    paragraphs.push(current.join(' '));
  }
  return paragraphs;
}

/**
 * Extracts a concise responsorial refrain (K) from an explicit refrain or
 * the actual opening line of the Psalm verses (zero fabrication).
 */
export function extractPsalmRefrain(
  entry: VerseEntry | null,
  explicitRefrain?: string
): string | null {
  if (explicitRefrain && explicitRefrain.trim()) {
    return explicitRefrain.trim();
  }
  if (!entry || entry.v.length === 0) return null;
  const firstText = entry.v[0].t.trim();
  if (!firstText) return null;
  const clause = firstText.split(/[;:.!?]/)[0]?.trim() || firstText;
  return clause.replace(/[,\s]+$/, '');
}

/**
 * Formats quoted speech cleanly in WhatsApp Markdown (*"..."*) without changing wording.
 */
function formatWhatsAppQuotes(text: string): string {
  return text.replace(/"([^"]{3,})"/g, '*"$1"*');
}

export function formatVersesPlainText(entry: VerseEntry | null): string {
  const stanzas = groupVersesIntoStanzas(entry);
  if (stanzas.length === 0) return '';
  return stanzas.map((lines) => lines.join('\n')).join('\n\n');
}

export type ReadingRole = 'entrance' | 'first' | 'psalm' | 'second' | 'acclamation' | 'gospel';

export function getReadingClosingText(role: ReadingRole): string | null {
  if (role === 'first' || role === 'second') {
    return 'Neno la Bwana, Tumshukuru Mungu';
  }
  if (role === 'gospel') {
    return 'Neno la Bwana, Sifa Kwako Ee Kristo';
  }
  return null;
}

export function getAcclamationFraming(isLent: boolean): { open: string; close: string } {
  if (isLent) {
    return {
      open: 'Sifa kwako Ee Kristo, Mfalme wa utukufu wa milele.',
      close: 'Sifa kwako Ee Kristo.',
    };
  }
  return {
    open: 'Aleluya aleluya',
    close: 'Aleluya',
  };
}

function buildProseSection(
  header: string,
  ref: string | undefined | null,
  role: ReadingRole,
  verseBank: VerseBank | null,
  includeVerses: boolean,
  italicRef = false
): string[] {
  if (!ref) return [];
  const trimmed = ref.trim();
  if (!trimmed || trimmed === '[hakuna mstari maalum]') return [];

  const isBracketRubric = trimmed.startsWith('[') && trimmed.endsWith(']');
  const shortRef = isBracketRubric ? trimmed.slice(1, -1) : formatShortCitation(trimmed);

  const lines: string[] = [
    `*${header}*`,
    italicRef ? `_*${shortRef}*_` : `*${shortRef}*`,
  ];

  if (includeVerses && !isBracketRubric) {
    const entry = getVerseEntry(verseBank, trimmed);
    const paragraphs = groupVersesIntoParagraphs(entry);
    if (paragraphs.length > 0) {
      lines.push('');
      paragraphs.forEach((p, idx) => {
        const prefix = idx === 0 ? '     ' : '';
        lines.push(`${prefix}${formatWhatsAppQuotes(p)}`);
      });
    }
    const closing = getReadingClosingText(role);
    if (closing) {
      lines.push('');
      lines.push(`_*${closing}*_`);
    }
  }

  return lines;
}

/**
 * Formats a complete Mass day into the enhanced WhatsApp / Parish Bulletin Swahili format:
 * *MASOMO YA MISA ...*
 * *🎼Wimbo wa Mwanzo* (when present)
 * *Somo la Kwanza* (prose paragraph + _*Neno la Bwana, Tumshukuru Mungu*_)
 * *🎼Wimbo wa Katikati* (stanzas + *(K) _refrain_*)
 * *Somo la Pili* (prose paragraph + _*Neno la Bwana, Tumshukuru Mungu*_)
 * *Shangilio* (*Aleluya aleluya* / _verse_ / *Aleluya*)
 * *Somo la Injili* (prose paragraph + _*Neno la Bwana, Sifa Kwako Ee Kristo*_)
 */
export function formatEnhancedBulletinDocument(
  day: ResolvedLiturgicalDay,
  reading: ReadingLeaf,
  verseBank: VerseBank | null,
  includeVerses = true
): string {
  const gospelRef =
    reading.INJILI_MISA_YA_MATESO ||
    reading.INJILI ||
    (reading[`INJILI_mwaka_${day.sundayCycle}` as keyof ReadingLeaf] as string | undefined);
  const acclamationRef =
    reading.SHANGILIO ||
    (reading[`SHANGILIO_mwaka_${day.sundayCycle}` as keyof ReadingLeaf] as string | undefined);

  const headerTitle = day.isSunday
    ? `*MASOMO YA MISA ${day.title.toUpperCase()} YA MWAKA "${day.sundayCycle}" WA KANISA*`
    : `*MASOMO YA MISA ${day.title.toUpperCase()} · MZUNGUKO ${day.weekdayCycle}*`;

  const blocks: string[][] = [[headerTitle]];

  // Optional Entrance Antiphon (only when real data exists on the leaf)
  if (reading.WIMBO_WA_MWANZO) {
    blocks.push(
      buildProseSection('🎼Wimbo wa Mwanzo', reading.WIMBO_WA_MWANZO, 'entrance', verseBank, includeVerses)
    );
  }

  // Optional Palm Sunday Procession Gospel
  if (reading.INJILI_MSAFARA) {
    blocks.push(
      buildProseSection(
        'Somo la Injili ya Msafara',
        reading.INJILI_MSAFARA,
        'gospel',
        verseBank,
        includeVerses
      )
    );
  }

  // First Reading
  blocks.push(
    buildProseSection('Somo la Kwanza', reading.SOMO_LA_KWANZA, 'first', verseBank, includeVerses)
  );

  // Responsorial Psalm with (K) refrain after each stanza
  if (reading.WIMBO_WA_KATIKATI) {
    const psalmRef = formatShortCitation(reading.WIMBO_WA_KATIKATI);
    const psalmLines: string[] = ['*🎼Wimbo wa Katikati*', `*${psalmRef}*`];
    if (includeVerses) {
      const entry = getVerseEntry(verseBank, reading.WIMBO_WA_KATIKATI);
      const stanzas = groupVersesIntoStanzas(entry);
      const refrain = extractPsalmRefrain(entry, reading.KIITIKIO_WIMBO);
      if (stanzas.length > 0) {
        psalmLines.push('');
        stanzas.forEach((stanza, idx) => {
          stanza.forEach((l) => psalmLines.push(l));
          if (refrain) {
            psalmLines.push(`*(K) _${refrain}_*`);
          }
          if (idx < stanzas.length - 1) {
            psalmLines.push('');
          }
        });
      }
    }
    blocks.push(psalmLines);
  }

  // Second Reading
  if (reading.SOMO_LA_PILI) {
    blocks.push(
      buildProseSection('Somo la Pili', reading.SOMO_LA_PILI, 'second', verseBank, includeVerses, true)
    );
  }

  // Gospel Acclamation (Aleluya or Lenten acclamation)
  if (acclamationRef && acclamationRef !== '[hakuna mstari maalum]') {
    const isBracket = acclamationRef.startsWith('[') && acclamationRef.endsWith(']');
    const shortAcc = isBracket
      ? acclamationRef.slice(1, -1)
      : formatShortCitation(acclamationRef);
    const accLines: string[] = ['*Shangilio*', `_*${shortAcc}*_`];
    if (includeVerses && !isBracket) {
      const entry = getVerseEntry(verseBank, acclamationRef);
      const prose = groupVersesIntoParagraphs(entry).join(' ');
      const frame = getAcclamationFraming(day.season === 'kwaresima');
      accLines.push('');
      accLines.push(`*${frame.open}*`);
      if (prose) {
        accLines.push(`_${prose}_`);
      }
      accLines.push(`*${frame.close}*`);
    }
    blocks.push(accLines);
  }

  // Gospel
  if (gospelRef) {
    blocks.push(
      buildProseSection(
        reading.INJILI_MISA_YA_MATESO ? 'Somo la Injili ya Mateso' : 'Somo la Injili',
        gospelRef,
        'gospel',
        verseBank,
        includeVerses
      )
    );
  }

  return blocks
    .filter((b) => b.length > 0)
    .map((b) => b.join('\n'))
    .join('\n\n\n');
}

export function getVerseBankStats(bank: VerseBank | null) {
  if (!bank) return { totalRefs: 0, matchedRefs: 0, suvRefs: 0, webRefs: 0, totalVerses: 0 };
  const entries = Object.values(bank);
  let matchedRefs = 0;
  let suvRefs = 0;
  let webRefs = 0;
  let totalVerses = 0;
  for (const e of entries) {
    if (e.v.length > 0) {
      matchedRefs++;
      totalVerses += e.v.length;
      if (e.s === 'SUV') suvRefs++;
      else if (e.s === 'WEB') webRefs++;
    }
  }
  return { totalRefs: entries.length, matchedRefs, suvRefs, webRefs, totalVerses };
}
