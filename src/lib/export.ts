import { getAllIndexedReadings, lectionary } from './liturgy';

function sqlVal(v: string | number | null | undefined): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

function csvVal(v: string | number | null | undefined): string {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateSqliteDump(): string {
  const lines: string[] = [
    '-- Lectionary Swahili Database Export (v2.0.0)',
    '-- Generated: 2026-12-25',
    'PRAGMA foreign_keys=OFF;',
    'BEGIN TRANSACTION;',
    '',
    'DROP TABLE IF EXISTS readings;',
    'CREATE TABLE readings (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
    '  season TEXT NOT NULL,',
    '  period_key TEXT NOT NULL,',
    '  entry_key TEXT,',
    '  somo_la_kwanza TEXT,',
    '  wimbo_la_katikati TEXT,',
    '  somo_la_pili TEXT,',
    '  shangilio TEXT,',
    '  injili TEXT,',
    '  mwaka_liturujia TEXT',
    ');',
    'CREATE INDEX idx_readings_season_period ON readings(season, period_key);',
    '',
    'DROP TABLE IF EXISTS watakatifu;',
    'CREATE TABLE watakatifu (',
    '  id INTEGER PRIMARY KEY AUTOINCREMENT,',
    '  tarehe TEXT NOT NULL UNIQUE,',
    '  jina TEXT NOT NULL,',
    '  daraja TEXT NOT NULL,',
    '  rangi TEXT NOT NULL,',
    '  common_key TEXT,',
    '  wasifu TEXT',
    ');',
    'CREATE INDEX idx_watakatifu_tarehe ON watakatifu(tarehe);',
    '',
    'DROP TABLE IF EXISTS misa_za_kawaida;',
    'CREATE TABLE misa_za_kawaida (',
    '  common_key TEXT PRIMARY KEY,',
    '  jina TEXT NOT NULL,',
    '  maelezo TEXT,',
    '  somo_la_kwanza TEXT,',
    '  wimbo_la_katikati TEXT,',
    '  shangilio TEXT,',
    '  injili TEXT',
    ');',
    '',
    'DROP TABLE IF EXISTS rangi_za_liturujia;',
    'CREATE TABLE rangi_za_liturujia (rangi TEXT PRIMARY KEY, maelezo TEXT);',
    '',
    'DROP TABLE IF EXISTS mizunguko_ya_miaka;',
    'CREATE TABLE mizunguko_ya_miaka (mwaka INTEGER PRIMARY KEY, mzunguko_wa_dominika TEXT, mzunguko_wa_wiki TEXT);',
    '',
    'DROP TABLE IF EXISTS prefasi_za_liturujia;',
    'CREATE TABLE prefasi_za_liturujia (id INTEGER PRIMARY KEY AUTOINCREMENT, kipindi TEXT, kipande TEXT, prefasi TEXT, tukio TEXT);',
    '',
    'DROP TABLE IF EXISTS daraja_precedence;',
    'CREATE TABLE daraja_precedence (ngazi INTEGER PRIMARY KEY, daraja TEXT, maelezo TEXT);',
    '',
  ];

  // readings
  const indexed = getAllIndexedReadings();
  for (const item of indexed) {
    const r = item.reading;
    const gospel =
      r.INJILI ||
      r.INJILI_MISA_YA_MATESO ||
      (r.INJILI_mwaka_A ? `A: ${r.INJILI_mwaka_A} | B: ${r.INJILI_mwaka_B} | C: ${r.INJILI_mwaka_C}` : '');
    const acclamation = r.SHANGILIO || r.SHANGILIO_mwaka_A || null;
    lines.push(
      `INSERT INTO readings (season, period_key, entry_key, somo_la_kwanza, wimbo_la_katikati, somo_la_pili, shangilio, injili, mwaka_liturujia) VALUES (${sqlVal(item.season)}, ${sqlVal(item.periodKey)}, ${sqlVal(item.entryLabel)}, ${sqlVal(r.SOMO_LA_KWANZA)}, ${sqlVal(r.WIMBO_WA_KATIKATI)}, ${sqlVal(r.SOMO_LA_PILI ?? null)}, ${sqlVal(acclamation)}, ${sqlVal(gospel)}, ${sqlVal(item.cycle ?? null)});`
    );
  }

  lines.push('');
  // misa_za_kawaida
  for (const [key, c] of Object.entries(lectionary.misa_za_kawaida_za_watakatifu || {})) {
    lines.push(
      `INSERT INTO misa_za_kawaida (common_key, jina, maelezo, somo_la_kwanza, wimbo_la_katikati, shangilio, injili) VALUES (${sqlVal(key)}, ${sqlVal(c.jina)}, ${sqlVal(c.maelezo)}, ${sqlVal(c.SOMO_LA_KWANZA)}, ${sqlVal(c.WIMBO_WA_KATIKATI)}, ${sqlVal(c.SHANGILIO)}, ${sqlVal(c.INJILI)});`
    );
  }

  lines.push('');
  // watakatifu
  for (const s of lectionary.kalenda_ya_watakatifu) {
    lines.push(
      `INSERT INTO watakatifu (tarehe, jina, daraja, rangi, common_key, wasifu) VALUES (${sqlVal(s.tarehe)}, ${sqlVal(s.jina)}, ${sqlVal(s.daraja)}, ${sqlVal(s.rangi)}, ${sqlVal(s.common_key ?? null)}, ${sqlVal(s.wasifu)});`
    );
  }

  lines.push('');
  // rangi_za_liturujia
  for (const [r, m] of Object.entries(lectionary.rangi_za_liturujia)) {
    lines.push(`INSERT INTO rangi_za_liturujia (rangi, maelezo) VALUES (${sqlVal(r)}, ${sqlVal(m)});`);
  }

  lines.push('');
  // mizunguko_ya_miaka
  for (const y of Object.keys(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika).sort()) {
    lines.push(
      `INSERT INTO mizunguko_ya_miaka (mwaka, mzunguko_wa_dominika, mzunguko_wa_wiki) VALUES (${Number(y)}, ${sqlVal(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika[y])}, ${sqlVal(lectionary.mizunguko_ya_miaka.mzunguko_wa_wiki[y])});`
    );
  }

  lines.push('');
  // prefasi_za_liturujia
  for (const p of lectionary.prefasi_za_liturujia) {
    lines.push(
      `INSERT INTO prefasi_za_liturujia (kipindi, kipande, prefasi, tukio) VALUES (${sqlVal(p.kipindi)}, ${sqlVal(p.kipande)}, ${sqlVal(p.prefasi)}, ${sqlVal(p.tukio)});`
    );
  }

  lines.push('');
  // daraja_precedence
  for (const d of lectionary.daraja_precedence) {
    lines.push(
      `INSERT INTO daraja_precedence (ngazi, daraja, maelezo) VALUES (${d.ngazi}, ${sqlVal(d.daraja)}, ${sqlVal(d.maelezo)});`
    );
  }

  lines.push('', 'COMMIT;', '');
  return lines.join('\n');
}

export function generateReadingsCsv(): string {
  const headers = [
    'season',
    'period_key',
    'entry_label',
    'cycle',
    'somo_la_kwanza',
    'wimbo_la_katikati',
    'somo_la_pili',
    'shangilio',
    'injili',
  ];
  const rows = [headers.join(',')];
  for (const item of getAllIndexedReadings()) {
    const r = item.reading;
    const gospel =
      r.INJILI ||
      r.INJILI_MISA_YA_MATESO ||
      (r.INJILI_mwaka_A ? `A: ${r.INJILI_mwaka_A} | B: ${r.INJILI_mwaka_B} | C: ${r.INJILI_mwaka_C}` : '');
    rows.push(
      [
        item.season,
        item.periodKey,
        item.entryLabel,
        item.cycle ?? '',
        r.SOMO_LA_KWANZA,
        r.WIMBO_WA_KATIKATI,
        r.SOMO_LA_PILI ?? '',
        r.SHANGILIO || r.SHANGILIO_mwaka_A || '',
        gospel,
      ]
        .map(csvVal)
        .join(',')
    );
  }
  return rows.join('\n');
}

export function generateSaintsCsv(): string {
  const headers = ['tarehe', 'jina', 'daraja', 'rangi', 'common_key', 'wasifu'];
  const rows = [headers.join(',')];
  for (const s of lectionary.kalenda_ya_watakatifu) {
    rows.push([s.tarehe, s.jina, s.daraja, s.rangi, s.common_key ?? '', s.wasifu].map(csvVal).join(','));
  }
  return rows.join('\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
