import { getAllIndexedReadings, getYearSolemnities, lectionary, SEASON_LABELS } from './liturgy';
import { runDataValidation } from './validate';
import type { SeasonKey } from '../types/lectionary';
import type { VerseBank } from './verses';

function sqlVal(v: string | number | null | undefined): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

/**
 * Normalizes known book-name aliases in the verse bank so Android Room migrations
 * do not create duplicate book rows (specifically Sirach and additions to Daniel/Esther).
 */
export const BOOK_ALIAS_MAP: Record<string, string> = {
  Sira: 'Yoshua bin Sira',
  Siraki: 'Yoshua bin Sira',
  'Yoshua bin Sira': 'Yoshua bin Sira',
};

const DEUTEROCANON_BOOKS = new Set([
  'Tobiti',
  'Yudithi',
  '1 Wamakabayo',
  '2 Wamakabayo',
  'Hekima',
  'Yoshua bin Sira',
  'Baruku',
  'Esta C',
  'Danieli 3',
  'Danieli 13',
  'Danieli 14',
]);

export function canonicalBookName(raw: string): string {
  const trimmed = raw.trim();
  return BOOK_ALIAS_MAP[trimmed] || trimmed;
}

export function isDeuterocanonBook(canonicalName: string): boolean {
  return DEUTEROCANON_BOOKS.has(canonicalName);
}

export interface MissaleAuditReport {
  generatedAt: string;
  sourceVersion: string;
  sourceUpdated: string;
  validation: {
    pass: number;
    warn: number;
    fail: number;
  };
  inventory: {
    indexedReadings: number;
    easterVigilOtReadings: number;
    saints: number;
    commonsOfSaints: number;
    solemnities: number;
    prefaces: number;
    precedenceRules: number;
    yearCycleCount: number;
    yearRange: string;
    entranceAntiphons: number;
  };
  scriptureCoverage: {
    uniqueLectionaryRefs: number;
    verseBankKeys: number;
    matchedScriptureRefs: number;
    unmatchedNonScripturalEntries: string[];
    totalVerses: number;
    bySource: Record<string, number>;
    canonicalBookCount: number;
    deuterocanonBooksPresent: string[];
    normalizedAliases: Record<string, string>;
  };
  calendarConfigAudit: {
    currentDefaults: {
      keepThursdaySolemnities: boolean;
      fixedEpiphanyJan6: boolean;
    };
    tanzaniaVerificationRequired: boolean;
    note: string;
  };
  roomDatabaseMapping: {
    database: string;
    tables: string[];
    purpose: string;
  }[];
  knownNotes: string[];
}

function collectAllLectionaryRefs(): { refs: Set<string>; vigilOtCount: number } {
  const refs = new Set<string>();
  const collect = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(collect);
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (
        typeof v === 'string' &&
        /^(WIMBO_WA_MWANZO|SOMO_LA_KWANZA|WIMBO_WA_KATIKATI|SOMO_LA_PILI|SHANGILIO|INJILI)/.test(k)
      ) {
        refs.add(v.trim());
      } else if (v && typeof v === 'object') {
        collect(v);
      }
    }
  };

  for (const s of [
    'majilio',
    'noeli',
    'kwaresima',
    'pasaka',
    'muda_wa_kawaida',
    'sikukuu_maalum',
    'misa_za_kawaida_za_watakatifu',
  ] as const) {
    collect((lectionary as any)[s]);
  }

  const vigilList: any[] =
    (lectionary.pasaka.juma_kuu_takatifu.vigilia_ya_pasaka as any).masomo_ya_agano_la_kale || [];
  for (const item of vigilList) {
    if (typeof item.SOMO === 'string') refs.add(item.SOMO.trim());
    if (typeof item.WIMBO === 'string') refs.add(item.WIMBO.trim());
  }

  return { refs, vigilOtCount: vigilList.length };
}

export function buildMissaleAuditReport(verseBank: VerseBank | null): MissaleAuditReport {
  const validation = runDataValidation();
  const indexed = getAllIndexedReadings();
  const { refs, vigilOtCount } = collectAllLectionaryRefs();
  const years = Object.keys(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika).sort(
    (a, b) => Number(a) - Number(b)
  );
  const entranceCount = indexed.filter((i) => Boolean(i.reading.WIMBO_WA_MWANZO)).length;

  const bySource: Record<string, number> = {};
  const canonicalBooks = new Set<string>();
  const deuteroBooks = new Set<string>();
  let totalVerses = 0;

  if (verseBank) {
    for (const entry of Object.values(verseBank)) {
      bySource[entry.s] = (bySource[entry.s] || 0) + 1;
      for (const v of entry.v || []) {
        totalVerses += 1;
        const canonical = canonicalBookName(v.b);
        canonicalBooks.add(canonical);
        if (isDeuterocanonBook(canonical)) deuteroBooks.add(canonical);
      }
    }
  }

  const matchedRefs = verseBank ? [...refs].filter((r) => Boolean(verseBank[r])).length : 0;
  const unmatched = verseBank ? [...refs].filter((r) => !verseBank[r]) : [];

  return {
    generatedAt: new Date().toISOString(),
    sourceVersion: lectionary.metadata_toleo?.toleo || '2.2.0',
    sourceUpdated: lectionary.metadata_toleo?.tarehe_ya_sasisho || '2026-12-26',
    validation: {
      pass: validation.passCount,
      warn: validation.warnCount,
      fail: validation.failCount,
    },
    inventory: {
      indexedReadings: indexed.length,
      easterVigilOtReadings: vigilOtCount,
      saints: lectionary.kalenda_ya_watakatifu.length,
      commonsOfSaints: Object.keys(lectionary.misa_za_kawaida_za_watakatifu || {}).length,
      solemnities: getYearSolemnities(new Date().getFullYear()).length,
      prefaces: lectionary.prefasi_za_liturujia.length,
      precedenceRules: lectionary.daraja_precedence.length,
      yearCycleCount: years.length,
      yearRange: `${years[0]}–${years[years.length - 1]}`,
      entranceAntiphons: entranceCount,
    },
    scriptureCoverage: {
      uniqueLectionaryRefs: refs.size,
      verseBankKeys: verseBank ? Object.keys(verseBank).length : 0,
      matchedScriptureRefs: matchedRefs,
      unmatchedNonScripturalEntries: unmatched,
      totalVerses,
      bySource,
      canonicalBookCount: canonicalBooks.size,
      deuterocanonBooksPresent: [...deuteroBooks].sort(),
      normalizedAliases: BOOK_ALIAS_MAP,
    },
    calendarConfigAudit: {
      currentDefaults: {
        keepThursdaySolemnities: false,
        fixedEpiphanyJan6: false,
      },
      tanzaniaVerificationRequired: true,
      note: 'Verify Ascension, Corpus Christi, and Epiphany transfer decrees against the official Tanzania Episcopal Conference (TEC) Ordo before locking Android defaults.',
    },
    roomDatabaseMapping: [
      {
        database: 'missale_core.db',
        tables: [
          'seasons',
          'reading_assignments',
          'easter_vigil_readings',
          'solemnities',
          'year_cycles',
          'precedence_rules',
          'liturgical_colors',
        ],
        purpose: 'Calendar rules, seasons, reading assignments, Vigil OT readings, solemnities, and cycles.',
      },
      {
        database: 'missale_scripture.db',
        tables: ['bible_books', 'scripture_refs', 'scripture_verses'],
        purpose: 'Offline Scripture lookup (normalized SUV + WEB Deuterocanon; replace with licensed 73-book Swahili Catholic text when obtained).',
      },
      {
        database: 'missale_content.db',
        tables: ['saints', 'commons_of_saints', 'common_alternates', 'liturgical_prefaces'],
        purpose: 'Saints biographies, Commons of Saints, and Preface metadata (ready to expand with prayers/Catechism).',
      },
      {
        database: 'missale_user.db',
        tables: ['bookmarks', 'notes', 'intentions'],
        purpose: 'Android-only personal data managed separately inside Room.',
      },
    ],
    knownNotes: [
      'All unmatched entries in the verse bank are non-scriptural liturgical rubrics (O-Antiphons, Sequences, Te Deum, triple Alleluia, Vigil note).',
      'English lectionary readings and a licensed 73-book Swahili Catholic Bible (BHND/SRUVDC/SCLDC10) remain external licensing milestones.',
      'The legacy 18.5 MB bible_swahili.sqlite (66 books, 33,696 rows) is NOT part of this web workspace and contains no lectionary tables.',
    ],
  };
}

/**
 * Generates Room-compatible SQLite SQL for `missale_core.db`.
 */
export function generateMissaleCoreSql(): string {
  const version = lectionary.metadata_toleo?.toleo || '2.2.0';
  const refYear = new Date().getFullYear();
  const seasons: SeasonKey[] = [
    'majilio',
    'noeli',
    'kwaresima',
    'pasaka',
    'muda_wa_kawaida',
    'sikukuu_maalum',
  ];

  const lines: string[] = [
    `-- MISSALE Android Room Migration: missale_core.db (source v${version})`,
    '-- NOTE: Tanzania Ordo defaults (Ascension, Corpus Christi, Epiphany) must be confirmed with TEC.',
    'PRAGMA foreign_keys=ON;',
    'BEGIN TRANSACTION;',
    '',
    'DROP TABLE IF EXISTS reading_assignments;',
    'DROP TABLE IF EXISTS easter_vigil_readings;',
    'DROP TABLE IF EXISTS solemnities;',
    'DROP TABLE IF EXISTS year_cycles;',
    'DROP TABLE IF EXISTS precedence_rules;',
    'DROP TABLE IF EXISTS liturgical_colors;',
    'DROP TABLE IF EXISTS seasons;',
    '',
    'CREATE TABLE seasons (',
    '  season_key TEXT PRIMARY KEY NOT NULL,',
    '  label_sw TEXT NOT NULL',
    ');',
    '',
    'CREATE TABLE reading_assignments (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,',
    '  season_key TEXT NOT NULL,',
    '  period_key TEXT NOT NULL,',
    '  entry_label TEXT NOT NULL,',
    '  cycle_code TEXT,',
    '  entrance_antiphon_ref TEXT,',
    '  first_reading_ref TEXT NOT NULL,',
    '  psalm_ref TEXT NOT NULL,',
    '  psalm_refrain TEXT,',
    '  second_reading_ref TEXT,',
    '  acclamation_ref TEXT,',
    '  gospel_ref TEXT NOT NULL,',
    '  procession_gospel_ref TEXT,',
    '  FOREIGN KEY (season_key) REFERENCES seasons(season_key)',
    ');',
    'CREATE INDEX idx_ra_season_period ON reading_assignments(season_key, period_key);',
    'CREATE INDEX idx_ra_cycle ON reading_assignments(cycle_code);',
    '',
    'CREATE TABLE easter_vigil_readings (',
    '  reading_number INTEGER PRIMARY KEY NOT NULL,',
    '  reading_ref TEXT NOT NULL,',
    '  psalm_ref TEXT NOT NULL',
    ');',
    '',
    'CREATE TABLE solemnities (',
    '  solemnity_key TEXT PRIMARY KEY NOT NULL,',
    '  title_sw TEXT NOT NULL,',
    '  category TEXT NOT NULL,',
    '  example_date_sw TEXT NOT NULL,',
    '  color_key TEXT NOT NULL,',
    '  rank_ngazi INTEGER NOT NULL,',
    '  is_movable INTEGER NOT NULL,',
    '  gospel_ref TEXT,',
    '  note_sw TEXT NOT NULL',
    ');',
    '',
    'CREATE TABLE year_cycles (',
    '  civil_year INTEGER PRIMARY KEY NOT NULL,',
    '  sunday_cycle TEXT NOT NULL,',
    '  weekday_cycle TEXT NOT NULL',
    ');',
    '',
    'CREATE TABLE precedence_rules (',
    '  ngazi INTEGER PRIMARY KEY NOT NULL,',
    '  rank_label TEXT NOT NULL,',
    '  rule_description TEXT NOT NULL',
    ');',
    '',
    'CREATE TABLE liturgical_colors (',
    '  color_key TEXT PRIMARY KEY NOT NULL,',
    '  meaning_sw TEXT NOT NULL',
    ');',
    '',
  ];

  for (const s of seasons) {
    lines.push(
      `INSERT INTO seasons (season_key, label_sw) VALUES (${sqlVal(s)}, ${sqlVal(SEASON_LABELS[s])});`
    );
  }
  lines.push('');

  for (const item of getAllIndexedReadings()) {
    const r = item.reading;
    const gospel =
      r.INJILI ||
      r.INJILI_MISA_YA_MATESO ||
      (r.INJILI_mwaka_A
        ? `A: ${r.INJILI_mwaka_A} | B: ${r.INJILI_mwaka_B} | C: ${r.INJILI_mwaka_C}`
        : '');
    const acclamation = r.SHANGILIO || r.SHANGILIO_mwaka_A || null;
    lines.push(
      `INSERT INTO reading_assignments (season_key, period_key, entry_label, cycle_code, entrance_antiphon_ref, first_reading_ref, psalm_ref, psalm_refrain, second_reading_ref, acclamation_ref, gospel_ref, procession_gospel_ref) VALUES (${sqlVal(item.season)}, ${sqlVal(item.periodKey)}, ${sqlVal(item.entryLabel)}, ${sqlVal(item.cycle ?? null)}, ${sqlVal(r.WIMBO_WA_MWANZO ?? null)}, ${sqlVal(r.SOMO_LA_KWANZA)}, ${sqlVal(r.WIMBO_WA_KATIKATI)}, ${sqlVal(r.KIITIKIO_WIMBO ?? null)}, ${sqlVal(r.SOMO_LA_PILI ?? null)}, ${sqlVal(acclamation)}, ${sqlVal(gospel)}, ${sqlVal(r.INJILI_MSAFARA ?? null)});`
    );
  }
  lines.push('');

  const vigilList: any[] =
    (lectionary.pasaka.juma_kuu_takatifu.vigilia_ya_pasaka as any).masomo_ya_agano_la_kale || [];
  for (const item of vigilList) {
    lines.push(
      `INSERT INTO easter_vigil_readings (reading_number, reading_ref, psalm_ref) VALUES (${Number(item.namba)}, ${sqlVal(item.SOMO)}, ${sqlVal(item.WIMBO)});`
    );
  }
  lines.push('');

  for (const s of getYearSolemnities(refYear)) {
    lines.push(
      `INSERT INTO solemnities (solemnity_key, title_sw, category, example_date_sw, color_key, rank_ngazi, is_movable, gospel_ref, note_sw) VALUES (${sqlVal(s.key)}, ${sqlVal(s.title)}, ${sqlVal(s.category)}, ${sqlVal(`${s.swahiliDate} ${refYear}`)}, ${sqlVal(s.color)}, ${s.rankNgazi}, ${s.isMovable ? 1 : 0}, ${sqlVal(s.gospelRef ?? null)}, ${sqlVal(s.note)});`
    );
  }
  lines.push('');

  for (const y of Object.keys(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika).sort()) {
    lines.push(
      `INSERT INTO year_cycles (civil_year, sunday_cycle, weekday_cycle) VALUES (${Number(y)}, ${sqlVal(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika[y])}, ${sqlVal(lectionary.mizunguko_ya_miaka.mzunguko_wa_wiki[y])});`
    );
  }
  lines.push('');

  for (const p of lectionary.daraja_precedence) {
    lines.push(
      `INSERT INTO precedence_rules (ngazi, rank_label, rule_description) VALUES (${p.ngazi}, ${sqlVal(p.daraja)}, ${sqlVal(p.maelezo)});`
    );
  }
  lines.push('');

  for (const [k, m] of Object.entries(lectionary.rangi_za_liturujia)) {
    lines.push(
      `INSERT INTO liturgical_colors (color_key, meaning_sw) VALUES (${sqlVal(k)}, ${sqlVal(m)});`
    );
  }

  lines.push('', 'COMMIT;', '');
  return lines.join('\n');
}

/**
 * Generates Room-compatible SQLite SQL for `missale_content.db`.
 */
export function generateMissaleContentSql(): string {
  const version = lectionary.metadata_toleo?.toleo || '2.2.0';
  const lines: string[] = [
    `-- MISSALE Android Room Migration: missale_content.db (source v${version})`,
    'PRAGMA foreign_keys=ON;',
    'BEGIN TRANSACTION;',
    '',
    'DROP TABLE IF EXISTS common_alternates;',
    'DROP TABLE IF EXISTS saints;',
    'DROP TABLE IF EXISTS commons_of_saints;',
    'DROP TABLE IF EXISTS liturgical_prefaces;',
    '',
    'CREATE TABLE commons_of_saints (',
    '  common_key TEXT PRIMARY KEY NOT NULL,',
    '  title_sw TEXT NOT NULL,',
    '  description_sw TEXT NOT NULL,',
    '  first_reading_ref TEXT NOT NULL,',
    '  psalm_ref TEXT NOT NULL,',
    '  acclamation_ref TEXT NOT NULL,',
    '  gospel_ref TEXT NOT NULL',
    ');',
    '',
    'CREATE TABLE common_alternates (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,',
    '  common_key TEXT NOT NULL,',
    '  label_sw TEXT NOT NULL,',
    '  first_reading_ref TEXT NOT NULL,',
    '  psalm_ref TEXT NOT NULL,',
    '  acclamation_ref TEXT NOT NULL,',
    '  gospel_ref TEXT NOT NULL,',
    '  FOREIGN KEY (common_key) REFERENCES commons_of_saints(common_key)',
    ');',
    '',
    'CREATE TABLE saints (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,',
    '  feast_date_sw TEXT NOT NULL UNIQUE,',
    '  name_sw TEXT NOT NULL,',
    '  rank_sw TEXT NOT NULL,',
    '  color_key TEXT NOT NULL,',
    '  common_key TEXT,',
    '  biography_sw TEXT NOT NULL',
    ');',
    'CREATE INDEX idx_saints_date ON saints(feast_date_sw);',
    '',
    'CREATE TABLE liturgical_prefaces (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,',
    '  season_key TEXT NOT NULL,',
    '  segment_key TEXT NOT NULL,',
    '  preface_title_sw TEXT NOT NULL,',
    '  occasion_sw TEXT NOT NULL',
    ');',
    '',
  ];

  for (const [key, c] of Object.entries(lectionary.misa_za_kawaida_za_watakatifu || {})) {
    lines.push(
      `INSERT INTO commons_of_saints (common_key, title_sw, description_sw, first_reading_ref, psalm_ref, acclamation_ref, gospel_ref) VALUES (${sqlVal(key)}, ${sqlVal(c.jina)}, ${sqlVal(c.maelezo)}, ${sqlVal(c.SOMO_LA_KWANZA)}, ${sqlVal(c.WIMBO_WA_KATIKATI)}, ${sqlVal(c.SHANGILIO)}, ${sqlVal(c.INJILI)});`
    );
    for (const alt of c.machaguo_mengine || []) {
      lines.push(
        `INSERT INTO common_alternates (common_key, label_sw, first_reading_ref, psalm_ref, acclamation_ref, gospel_ref) VALUES (${sqlVal(key)}, ${sqlVal(alt.lebo)}, ${sqlVal(alt.SOMO_LA_KWANZA)}, ${sqlVal(alt.WIMBO_WA_KATIKATI)}, ${sqlVal(alt.SHANGILIO)}, ${sqlVal(alt.INJILI)});`
      );
    }
  }
  lines.push('');

  for (const s of lectionary.kalenda_ya_watakatifu) {
    lines.push(
      `INSERT INTO saints (feast_date_sw, name_sw, rank_sw, color_key, common_key, biography_sw) VALUES (${sqlVal(s.tarehe)}, ${sqlVal(s.jina)}, ${sqlVal(s.daraja)}, ${sqlVal(s.rangi)}, ${sqlVal(s.common_key ?? null)}, ${sqlVal(s.wasifu)});`
    );
  }
  lines.push('');

  for (const p of lectionary.prefasi_za_liturujia) {
    lines.push(
      `INSERT INTO liturgical_prefaces (season_key, segment_key, preface_title_sw, occasion_sw) VALUES (${sqlVal(p.kipindi)}, ${sqlVal(p.kipande)}, ${sqlVal(p.prefasi)}, ${sqlVal(p.tukio)});`
    );
  }

  lines.push('', 'COMMIT;', '');
  return lines.join('\n');
}

/**
 * Generates Room-compatible SQLite SQL for `missale_scripture.db`.
 * Normalizes Sirach aliases (`Sira`/`Siraki` -> `Yoshua bin Sira`) and flags Deuterocanon books.
 */
export function generateMissaleScriptureSql(verseBank: VerseBank): string {
  const version = lectionary.metadata_toleo?.toleo || '2.2.0';
  const bookSet = new Set<string>();
  for (const entry of Object.values(verseBank)) {
    for (const v of entry.v || []) {
      bookSet.add(canonicalBookName(v.b));
    }
  }

  const lines: string[] = [
    `-- MISSALE Android Room Migration: missale_scripture.db (source v${version})`,
    '-- Source: SUV (Swahili Union Version, 66 books) + WEB (Deuterocanonical passages, Public Domain)',
    '-- Sirach aliases (Sira, Siraki) are normalized to canonical book_name "Yoshua bin Sira".',
    'PRAGMA foreign_keys=ON;',
    'BEGIN TRANSACTION;',
    '',
    'DROP TABLE IF EXISTS scripture_verses;',
    'DROP TABLE IF EXISTS scripture_refs;',
    'DROP TABLE IF EXISTS bible_books;',
    '',
    'CREATE TABLE bible_books (',
    '  book_name TEXT PRIMARY KEY NOT NULL,',
    '  is_deuterocanon INTEGER NOT NULL',
    ');',
    '',
    'CREATE TABLE scripture_refs (',
    '  ref_key TEXT PRIMARY KEY NOT NULL,',
    '  translation_source TEXT NOT NULL,',
    '  note TEXT,',
    '  verse_count INTEGER NOT NULL',
    ');',
    '',
    'CREATE TABLE scripture_verses (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,',
    '  ref_key TEXT NOT NULL,',
    '  seq_order INTEGER NOT NULL,',
    '  book_name TEXT NOT NULL,',
    '  chapter INTEGER NOT NULL,',
    '  verse INTEGER NOT NULL,',
    '  verse_text TEXT NOT NULL,',
    '  FOREIGN KEY (ref_key) REFERENCES scripture_refs(ref_key),',
    '  FOREIGN KEY (book_name) REFERENCES bible_books(book_name)',
    ');',
    'CREATE INDEX idx_sv_ref ON scripture_verses(ref_key);',
    'CREATE INDEX idx_sv_book_chap ON scripture_verses(book_name, chapter);',
    '',
  ];

  for (const book of [...bookSet].sort()) {
    lines.push(
      `INSERT INTO bible_books (book_name, is_deuterocanon) VALUES (${sqlVal(book)}, ${isDeuterocanonBook(book) ? 1 : 0});`
    );
  }
  lines.push('');

  for (const [ref, entry] of Object.entries(verseBank)) {
    const verses = entry.v || [];
    lines.push(
      `INSERT INTO scripture_refs (ref_key, translation_source, note, verse_count) VALUES (${sqlVal(ref)}, ${sqlVal(entry.s)}, ${sqlVal(entry.note ?? entry.d ?? null)}, ${verses.length});`
    );
    verses.forEach((v, idx) => {
      lines.push(
        `INSERT INTO scripture_verses (ref_key, seq_order, book_name, chapter, verse, verse_text) VALUES (${sqlVal(ref)}, ${idx + 1}, ${sqlVal(canonicalBookName(v.b))}, ${v.c}, ${v.v}, ${sqlVal(v.t)});`
      );
    });
  }

  lines.push('', 'COMMIT;', '');
  return lines.join('\n');
}
