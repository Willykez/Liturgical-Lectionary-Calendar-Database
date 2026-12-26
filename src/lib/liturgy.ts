import rawData from '../data/lectionary_swahili.json';
import { formatShortCitation } from './verses';
import type {
  EasterVigilData,
  LectionaryDataset,
  LiturgicalAnchors,
  LiturgicalColorKey,
  LiturgicalConfig,
  PrecedenceEntry,
  PrefaceEntry,
  ReadingLeaf,
  ReadingVariant,
  ResolvedLiturgicalDay,
  SaintEntry,
  SeasonKey,
  SundayCycle,
  TransferredSolemnity,
  WeekdayCycle,
} from '../types/lectionary';

export const lectionary = rawData as unknown as LectionaryDataset;

export const SWAHILI_MONTHS = [
  'Januari',
  'Februari',
  'Machi',
  'Aprili',
  'Mei',
  'Juni',
  'Julai',
  'Agosti',
  'Septemba',
  'Oktoba',
  'Novemba',
  'Desemba',
] as const;

export const SWAHILI_WEEKDAYS = [
  'Jumapili',
  'Jumatatu',
  'Jumanne',
  'Jumatano',
  'Alhamisi',
  'Ijumaa',
  'Jumamosi',
] as const;

export const SWAHILI_WEEKDAYS_SHORT = [
  'Jpili',
  'Jtatu',
  'Jnne',
  'Jtano',
  'Alh',
  'Ijum',
  'Jmosi',
] as const;

export const DAY_EN_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const SEASON_LABELS: Record<SeasonKey, string> = {
  majilio: 'Majilio',
  noeli: 'Noeli',
  kwaresima: 'Kwaresima',
  pasaka: 'Pasaka',
  muda_wa_kawaida: 'Muda wa Kawaida',
  sikukuu_maalum: 'Sikukuu Maalum',
};

export const COLOR_META: Record<
  LiturgicalColorKey,
  { label: string; hex: string; softBg: string; border: string; text: string; meaningKey: string }
> = {
  nyeupe: {
    label: 'Nyeupe / Dhahabu',
    hex: '#B8973A',
    softBg: '#F9F5E8',
    border: '#E5D8AE',
    text: '#6B5516',
    meaningKey: 'nyeupe_dhahabu_white_gold',
  },
  nyekundu: {
    label: 'Nyekundu',
    hex: '#8C1D24',
    softBg: '#F9F0F0',
    border: '#E3C3C5',
    text: '#7A191F',
    meaningKey: 'nyekundu_red',
  },
  kijani: {
    label: 'Kijani',
    hex: '#1F5C3B',
    softBg: '#EFF5F1',
    border: '#C5DBC9',
    text: '#194A2F',
    meaningKey: 'kijani_green',
  },
  zambarau: {
    label: 'Zambarau',
    hex: '#552E6E',
    softBg: '#F4F0F7',
    border: '#D5C7DF',
    text: '#46245C',
    meaningKey: 'zambarau_purple',
  },
  waridi: {
    label: 'Waridi',
    hex: '#B05A74',
    softBg: '#FAF1F4',
    border: '#E6C9D2',
    text: '#8A3E55',
    meaningKey: 'waridi_rose',
  },
  nyeusi: {
    label: 'Nyeusi',
    hex: '#262320',
    softBg: '#F2F1EF',
    border: '#CFCBC6',
    text: '#1C1917',
    meaningKey: 'nyeusi_black',
  },
};

export const FIXED_FEAST_TITLES: Record<string, { title: string; color: LiturgicalColorKey; ngazi: number }> = {
  kutolewa_hekaluni_bwana: { title: 'Kutolewa Hekaluni kwa Bwana', color: 'nyeupe', ngazi: 2 },
  yosefu_bwana_arusi_wa_bikira_maria: { title: 'Mtakatifu Yosefu, Mchumba wa Bikira Maria', color: 'nyeupe', ngazi: 4 },
  tangazo_la_bwana: { title: 'Kupashwa Habari Bikira Maria (Tangazo la Bwana)', color: 'nyeupe', ngazi: 2 },
  kuzaliwa_yohana_mbatizaji: { title: 'Kuzaliwa kwa Mtakatifu Yohane Mbatizaji', color: 'nyeupe', ngazi: 4 },
  petro_na_paulo_mitume: { title: 'Watakatifu Petro na Paulo, Mitume', color: 'nyekundu', ngazi: 4 },
  kubadilika_sura_kwa_bwana: { title: 'Kugeuka Sura kwa Bwana', color: 'nyeupe', ngazi: 2 },
  kupalizwa_bikira_maria_mbinguni: { title: 'Kupalizwa Mbinguni Bikira Maria', color: 'nyeupe', ngazi: 4 },
  kuinuliwa_msalaba_mtakatifu: { title: 'Kuinuliwa Msalaba Mtakatifu', color: 'nyekundu', ngazi: 2 },
  watakatifu_wote: { title: 'Sikukuu ya Watakatifu Wote', color: 'nyeupe', ngazi: 4 },
  wafu_wote: { title: 'Kumbukumbu ya Waamini Wote Marehemu', color: 'zambarau', ngazi: 2 },
  kuwekwa_wakfu_kanisa_kuu_la_laterano: { title: 'Kuwekwa Wakfu Kanisa Kuu la Laterano', color: 'nyeupe', ngazi: 2 },
  mimba_takatifu_ya_bikira_maria: { title: 'Mkingiwa Dhambi ya Asili (Bikira Maria)', color: 'nyeupe', ngazi: 4 },
};

// Local date helpers (UTC-safe integer arithmetic via midnight local)
export function makeDate(year: number, monthIndex0: number, day: number): Date {
  return new Date(year, monthIndex0, day, 12, 0, 0, 0);
}

export function normalizeDate(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86400000);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return makeDate(y, (m || 1) - 1, d || 1);
}

export function toSwahiliMonthDay(d: Date): string {
  return `${SWAHILI_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function formatSwahiliFullDate(d: Date): string {
  return `${SWAHILI_WEEKDAYS[d.getDay()]}, ${d.getDate()} ${SWAHILI_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// Parse "Juni 3" -> { monthIndex0: 5, day: 3 }
export function parseSwahiliMonthDay(tarehe: string): { monthIndex0: number; day: number } | null {
  const parts = tarehe.trim().split(/\s+/);
  if (parts.length < 2) return null;
  const monthIndex0 = SWAHILI_MONTHS.indexOf(parts[0] as (typeof SWAHILI_MONTHS)[number]);
  const day = parseInt(parts[1], 10);
  if (monthIndex0 === -1 || Number.isNaN(day)) return null;
  return { monthIndex0, day };
}

// Computus: Anonymous Gregorian / Meeus algorithm (README §3)
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return makeDate(year, month - 1, day);
}

export function firstAdventSunday(year: number): Date {
  // Sunday in [Nov 27, Dec 3]
  let d = makeDate(year, 10, 27);
  while (d.getDay() !== 0) {
    d = addDays(d, 1);
  }
  return d;
}

export function epiphanyDate(year: number, fixedJan6: boolean): Date {
  if (fixedJan6) return makeDate(year, 0, 6);
  // Sunday in [Jan 2, Jan 8]
  let d = makeDate(year, 0, 2);
  while (d.getDay() !== 0) {
    d = addDays(d, 1);
  }
  return d;
}

export function baptismOfLordDate(year: number, fixedJan6: boolean): Date {
  const ep = epiphanyDate(year, fixedJan6);
  const epDay = ep.getDate();
  // Special rule (README §7): If Epiphany lands on Jan 7 or 8, Baptism moves to following Monday
  if (!fixedJan6 && (epDay === 7 || epDay === 8)) {
    return addDays(ep, 1);
  }
  // Sunday after Epiphany
  let d = addDays(ep, 1);
  while (d.getDay() !== 0) {
    d = addDays(d, 1);
  }
  return d;
}

export function holyFamilyDate(year: number): Date {
  const christmas = makeDate(year, 11, 25);
  // Special rule (README §7): If Dec 25 falls on Sunday, Holy Family moves to Dec 30
  if (christmas.getDay() === 0) {
    return makeDate(year, 11, 30);
  }
  let d = addDays(christmas, 1);
  while (d.getDay() !== 0) {
    d = addDays(d, 1);
  }
  return d;
}

function computeTransferredSolemnities(
  year: number,
  easter: Date,
  palmSunday: Date,
  advent1: Date
): TransferredSolemnity[] {
  const transferred: TransferredSolemnity[] = [];
  const easterOctaveEnd = addDays(easter, 7);

  // 1. St. Joseph, Husband of Mary (nominal Mar 19)
  const mar19 = makeDate(year, 2, 19);
  if (diffDays(mar19, palmSunday) >= 0) {
    // Falls in Holy Week -> Saturday before Palm Sunday (GNLYC §60 / CDWDS)
    const actual = addDays(palmSunday, -1);
    transferred.push({
      key: 'yosefu_bwana_arusi_wa_bikira_maria',
      title: FIXED_FEAST_TITLES.yosefu_bwana_arusi_wa_bikira_maria.title,
      nominalDate: mar19,
      actualDate: actual,
      reason: 'Imehamishwa kutoka Machi 19 kwa kuwa iliangukia Juma Kuu Takatifu',
      color: 'nyeupe',
      ngazi: 4,
    });
  } else if (mar19.getDay() === 0) {
    // Falls on a Sunday of Lent -> Monday Mar 20
    const actual = makeDate(year, 2, 20);
    transferred.push({
      key: 'yosefu_bwana_arusi_wa_bikira_maria',
      title: FIXED_FEAST_TITLES.yosefu_bwana_arusi_wa_bikira_maria.title,
      nominalDate: mar19,
      actualDate: actual,
      reason: 'Imehamishwa kutoka Machi 19 kwa kuwa iliangukia Jumapili ya Kwaresima',
      color: 'nyeupe',
      ngazi: 4,
    });
  }

  // 2. Annunciation of the Lord (nominal Mar 25)
  const mar25 = makeDate(year, 2, 25);
  if (diffDays(mar25, palmSunday) >= 0 && diffDays(mar25, easterOctaveEnd) <= 0) {
    // Falls in Holy Week or Easter Octave -> Monday after 2nd Sunday of Easter (easter + 8)
    const actual = addDays(easter, 8);
    transferred.push({
      key: 'tangazo_la_bwana',
      title: FIXED_FEAST_TITLES.tangazo_la_bwana.title,
      nominalDate: mar25,
      actualDate: actual,
      reason:
        diffDays(mar25, easter) < 0
          ? 'Imehamishwa kutoka Machi 25 kwa kuwa iliangukia Juma Kuu Takatifu'
          : 'Imehamishwa kutoka Machi 25 kwa kuwa iliangukia Oktava ya Pasaka',
      color: 'nyeupe',
      ngazi: 2,
    });
  } else if (mar25.getDay() === 0) {
    // Falls on a Sunday of Lent -> Monday Mar 26
    const actual = makeDate(year, 2, 26);
    transferred.push({
      key: 'tangazo_la_bwana',
      title: FIXED_FEAST_TITLES.tangazo_la_bwana.title,
      nominalDate: mar25,
      actualDate: actual,
      reason: 'Imehamishwa kutoka Machi 25 kwa kuwa iliangukia Jumapili ya Kwaresima',
      color: 'nyeupe',
      ngazi: 2,
    });
  }

  // 3. Immaculate Conception (nominal Dec 8)
  const dec8 = makeDate(year, 11, 8);
  if (dec8.getDay() === 0 && diffDays(dec8, advent1) >= 0) {
    // Falls on a Sunday of Advent -> Monday Dec 9
    const actual = makeDate(year, 11, 9);
    transferred.push({
      key: 'mimba_takatifu_ya_bikira_maria',
      title: FIXED_FEAST_TITLES.mimba_takatifu_ya_bikira_maria.title,
      nominalDate: dec8,
      actualDate: actual,
      reason: 'Imehamishiwa Desemba 9 kwa kuwa Desemba 8 iliangukia Jumapili ya Majilio',
      color: 'nyeupe',
      ngazi: 4,
    });
  }

  return transferred;
}

export function computeAnchors(
  year: number,
  config: LiturgicalConfig = { keepThursdaySolemnities: false, fixedEpiphanyJan6: false }
): LiturgicalAnchors {
  const easter = easterSunday(year);
  const advent1 = firstAdventSunday(year);
  const palmSunday = addDays(easter, -7);
  const pentecost = addDays(easter, 49);
  const sacredHeart = addDays(easter, 68);
  const ep = epiphanyDate(year, config.fixedEpiphanyJan6);
  const baptism = baptismOfLordDate(year, config.fixedEpiphanyJan6);

  // Rare Second Sunday after Christmas when Epiphany is fixed Jan 6
  let secondSundayAfterChristmas: Date | null = null;
  if (config.fixedEpiphanyJan6) {
    for (let day = 2; day <= 5; day++) {
      const candidate = makeDate(year, 0, day);
      if (candidate.getDay() === 0) {
        secondSundayAfterChristmas = candidate;
        break;
      }
    }
  }

  return {
    year,
    epiphany: ep,
    baptismOfLord: baptism,
    ashWednesday: addDays(easter, -46),
    palmSunday,
    holyThursday: addDays(easter, -3),
    goodFriday: addDays(easter, -2),
    easterVigil: addDays(easter, -1),
    easterSunday: easter,
    ascension: addDays(easter, config.keepThursdaySolemnities ? 39 : 42),
    pentecost,
    maryMotherOfChurch: addDays(pentecost, 1),
    trinitySunday: addDays(easter, 56),
    corpusChristi: addDays(easter, config.keepThursdaySolemnities ? 60 : 63),
    sacredHeart,
    immaculateHeart: addDays(sacredHeart, 1),
    firstSundayAdvent: advent1,
    christTheKing: addDays(advent1, -7),
    holyFamily: holyFamilyDate(year),
    secondSundayAfterChristmas,
    transferredFeasts: computeTransferredSolemnities(year, easter, palmSunday, advent1),
  };
}

// Year cycle resolution (README §6, extended mathematically for any year)
export function getLiturgicalYear(d: Date, anchors: LiturgicalAnchors): number {
  return diffDays(d, anchors.firstSundayAdvent) >= 0 ? d.getFullYear() + 1 : d.getFullYear();
}

export function getSundayCycle(liturgicalYear: number): SundayCycle {
  const fromTable = lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika[String(liturgicalYear)];
  if (fromTable) return fromTable;
  const cycles: SundayCycle[] = ['A', 'B', 'C'];
  const idx = (((liturgicalYear - 2026) % 3) + 3) % 3;
  return cycles[idx];
}

export function getWeekdayCycle(civilYear: number): WeekdayCycle {
  const fromTable = lectionary.mizunguko_ya_miaka.mzunguko_wa_wiki[String(civilYear)];
  if (fromTable) return fromTable;
  return civilYear % 2 === 1 ? 'I' : 'II';
}

// Precedence lookup from daraja_precedence table
export function getPrecedenceEntry(ngazi: number): PrecedenceEntry {
  return (
    lectionary.daraja_precedence.find((e) => e.ngazi === ngazi) || {
      ngazi,
      daraja: 'Daraja la Liturujia',
      maelezo: '',
    }
  );
}

export function getSaintRankNgazi(daraja: string): number {
  if (daraja === 'Sikukuu Kuu') return 4;
  if (daraja === 'Sikukuu') return 6;
  if (daraja === 'Kumbukumbu') return 7;
  if (daraja === 'Kumbukumbu ya Hiari') return 9;
  const match = lectionary.daraja_precedence.find((p) =>
    p.daraja.toLowerCase().startsWith(daraja.toLowerCase())
  );
  return match ? match.ngazi : 9;
}

// Build fast lookup maps for saints and fixed feasts
const saintsByDate = new Map<string, SaintEntry>();
for (const saint of lectionary.kalenda_ya_watakatifu) {
  saintsByDate.set(saint.tarehe.trim(), saint);
}

const fixedFeastsByDate = new Map<string, { key: string; node: any }>();
for (const [key, node] of Object.entries(lectionary.sikukuu_maalum)) {
  if (node && typeof node.tarehe === 'string') {
    fixedFeastsByDate.set(node.tarehe.trim(), { key, node });
  }
}

export function getSaintForDate(d: Date): SaintEntry | null {
  return saintsByDate.get(toSwahiliMonthDay(d)) || null;
}

export function findPreface(
  season: SeasonKey,
  periodKey: string,
  fixedFeastKey?: string
): PrefaceEntry | null {
  const list = lectionary.prefasi_za_liturujia;
  if (fixedFeastKey) {
    if (
      fixedFeastKey === 'kupalizwa_bikira_maria_mbinguni' ||
      fixedFeastKey === 'mimba_takatifu_ya_bikira_maria' ||
      fixedFeastKey === 'tangazo_la_bwana' ||
      fixedFeastKey === 'mama_wa_kanisa' ||
      fixedFeastKey === 'moyo_safi_wa_bikira_maria'
    ) {
      return list.find((p) => p.kipindi === 'sikukuu_maalum' && p.kipande.includes('Bikira Maria')) || null;
    }
    if (fixedFeastKey === 'kuinuliwa_msalaba_mtakatifu') {
      return list.find((p) => p.prefasi.includes('Mateso')) || null;
    }
  }
  if (season === 'majilio') {
    if (periodKey === 'wiki_01' || periodKey === 'wiki_02') {
      return list.find((p) => p.kipindi === 'majilio' && p.kipande.includes('wiki_01-02')) || null;
    }
    return list.find((p) => p.kipindi === 'majilio' && p.kipande.includes('wiki_03')) || null;
  }
  if (season === 'noeli') {
    if (periodKey === 'epifania' || periodKey === 'ubatizo_wa_bwana') {
      return list.find((p) => p.kipindi === 'noeli' && p.kipande === 'epifania') || null;
    }
    return list.find((p) => p.kipindi === 'noeli' && p.kipande === 'yote') || null;
  }
  if (season === 'kwaresima') {
    if (periodKey === 'wiki_01' || periodKey === 'jumatano_ya_majivu' || periodKey === 'baada_ya_majivu') {
      return list.find((p) => p.kipindi === 'kwaresima' && p.kipande === 'wiki_01') || null;
    }
    if (periodKey === 'wiki_02') {
      return list.find((p) => p.kipindi === 'kwaresima' && p.kipande === 'wiki_02') || null;
    }
    if (periodKey === 'dominika_ya_matawi' || periodKey === 'wiki_takatifu' || periodKey === 'misa_ya_krisma') {
      return list.find((p) => p.kipindi === 'kwaresima' && p.kipande.includes('matawi')) || null;
    }
    return list.find((p) => p.kipindi === 'kwaresima' && p.kipande.includes('wiki_03-05')) || null;
  }
  if (season === 'pasaka') {
    if (periodKey === 'kupaa_kwa_bwana') {
      return list.find((p) => p.kipindi === 'pasaka' && p.kipande === 'kupaa_kwa_bwana') || null;
    }
    if (periodKey === 'pentekoste') {
      return list.find((p) => p.kipindi === 'pasaka' && p.kipande === 'pentekoste') || null;
    }
    if (periodKey === 'utatu_mtakatifu') {
      return list.find((p) => p.kipindi === 'pasaka' && p.kipande === 'utatu_mtakatifu') || null;
    }
    if (periodKey === 'fungu_takatifu_la_mwili_na_damu_ya_kristo') {
      return list.find((p) => p.kipindi === 'pasaka' && p.kipande.includes('mwili_na_damu')) || null;
    }
    if (periodKey === 'moyo_mtakatifu_wa_yesu') {
      return list.find((p) => p.kipindi === 'pasaka' && p.kipande.includes('moyo_mtakatifu')) || null;
    }
    if (periodKey === 'juma_kuu_takatifu' || periodKey === 'dominika_ya_ufufuo' || periodKey === 'oktava') {
      return list.find((p) => p.kipindi === 'pasaka' && p.kipande.includes('oktava')) || null;
    }
    return list.find((p) => p.kipindi === 'pasaka' && p.kipande.includes('wiki_02-06')) || null;
  }
  if (season === 'muda_wa_kawaida' && periodKey === 'wiki_34_dominika') {
    return list.find((p) => p.kipande.includes('kristo_mfalme')) || null;
  }
  return list.find((p) => p.kipindi === 'muda_wa_kawaida') || null;
}

function resolveColorMeta(color: LiturgicalColorKey) {
  const meta = COLOR_META[color] || COLOR_META.kijani;
  const meaning = lectionary.rangi_za_liturujia[meta.meaningKey] || '';
  return { label: meta.label, meaning };
}

function findWeekdayItem(arr: ReadingLeaf[] | undefined, dayOfWeek: number): ReadingLeaf | null {
  if (!Array.isArray(arr)) return null;
  const key = DAY_EN_KEYS[dayOfWeek];
  return arr.find((item) => item.siku === key) || null;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function resolveYearSplitLeaf(node: any, cycle: SundayCycle): ReadingLeaf {
  const hasSplit = Boolean(node.INJILI_mwaka_A || node.SHANGILIO_mwaka_A);
  if (!hasSplit) return node as ReadingLeaf;
  return {
    WIMBO_WA_MWANZO: node.WIMBO_WA_MWANZO,
    SOMO_LA_KWANZA: node.SOMO_LA_KWANZA,
    WIMBO_WA_KATIKATI: node.WIMBO_WA_KATIKATI,
    KIITIKIO_WIMBO: node.KIITIKIO_WIMBO,
    SOMO_LA_PILI: node.SOMO_LA_PILI,
    SHANGILIO: node[`SHANGILIO_mwaka_${cycle}`] || node.SHANGILIO,
    INJILI: node[`INJILI_mwaka_${cycle}`] || node.INJILI,
  };
}

function ordinalSwahili(n: number): string {
  return `ya ${n}`;
}

export function resolveLiturgicalDay(
  inputDate: Date,
  config: LiturgicalConfig = { keepThursdaySolemnities: false, fixedEpiphanyJan6: false }
): ResolvedLiturgicalDay {
  const date = normalizeDate(inputDate);
  const year = date.getFullYear();
  const anchors = computeAnchors(year, config);
  const month = date.getMonth();
  const day = date.getDate();
  const dow = date.getDay(); // 0=Sun..6=Sat
  const isSunday = dow === 0;
  const swahiliDate = toSwahiliMonthDay(date);
  const liturgicalYear = getLiturgicalYear(date, anchors);
  const sundayCycle = getSundayCycle(liturgicalYear);
  const weekdayCycle = getWeekdayCycle(year);
  const domKey = `dominika_mwaka_${sundayCycle}`;
  const mwakaKey = `mwaka_${sundayCycle}`;
  const saint = getSaintForDate(date);
  const transferredOut = anchors.transferredFeasts.find((tf) => isSameDay(tf.nominalDate, date)) || null;
  const transferredIn = anchors.transferredFeasts.find((tf) => isSameDay(tf.actualDate, date)) || null;
  const rawFixedEntry = fixedFeastsByDate.get(swahiliDate) || null;
  // Suppress nominal fixed feast on its collided date when moved under GNLYC §§59–60
  const fixedEntry =
    transferredIn && lectionary.sikukuu_maalum[transferredIn.key]
      ? { key: transferredIn.key, node: lectionary.sikukuu_maalum[transferredIn.key] }
      : rawFixedEntry && transferredOut && rawFixedEntry.key === transferredOut.key
        ? null
        : rawFixedEntry;
  const notes: string[] = [];
  if (transferredOut) {
    notes.push(`${transferredOut.title}: ${transferredOut.reason}.`);
  }

  // Base defaults that each branch populates
  let season: SeasonKey = 'muda_wa_kawaida';
  let title = '';
  let subtitle = '';
  let periodKey = '';
  let entryKey = '';
  let color: LiturgicalColorKey = 'kijani';
  let rankNgazi = isSunday ? 5 : 8;
  let activeCycleLabel = isSunday ? `Mwaka ${sundayCycle}` : `Mzunguko ${weekdayCycle}`;
  let reading: ReadingLeaf | null = null;
  let variants: ReadingVariant[] | undefined;
  let vigilOTReadings: EasterVigilData['masomo_ya_agano_la_kale'] | undefined;
  let isSpecialRoseDay = false;
  let fixedFeastKey: string | undefined;

  // --- 1. ADVENT (Majilio): [firstSundayAdvent, Dec 24] ---
  const dec24 = makeDate(year, 11, 24);
  if (diffDays(date, anchors.firstSundayAdvent) >= 0 && diffDays(date, dec24) <= 0) {
    season = 'majilio';
    color = 'zambarau';
    const weekNum = Math.min(4, Math.floor(diffDays(date, anchors.firstSundayAdvent) / 7) + 1);
    const weekKey = `wiki_${pad2(weekNum)}`;
    activeCycleLabel = isSunday ? `Mwaka ${sundayCycle}` : 'Majilio';

    if (isSunday) {
      rankNgazi = 2;
      periodKey = weekKey;
      entryKey = domKey;
      title = `Jumapili ${ordinalSwahili(weekNum)} ya Majilio`;
      if (weekNum === 3) {
        color = 'waridi';
        isSpecialRoseDay = true;
        subtitle = 'Jumapili ya Gaudete (Furaha)';
        notes.push('Rangi ya waridi hutumika kama chaguo badala ya zambarau kuonyesha furaha ya kukaribia kwa Bwana.');
      } else {
        subtitle = `Msimu wa Majilio · Mwaka ${sundayCycle}`;
      }
      reading = lectionary.majilio[weekKey]?.[domKey] || null;
    } else if (month === 11 && day >= 17 && day <= 24) {
      rankNgazi = 3;
      periodKey = 'desemba_17_hadi_24';
      entryKey = `Des ${day}`;
      title = `${SWAHILI_WEEKDAYS[dow]}, ${day} Desemba — Majilio`;
      subtitle = day === 24 ? 'Misa ya Asubuhi kabla ya Vigilia ya Noeli' : 'Siku za Maandalizi ya Karibu (O Antifoni)';
      reading =
        lectionary.majilio.desemba_17_hadi_24.find((item: ReadingLeaf) =>
          item.tarehe?.startsWith(`Des ${day}`)
        ) || null;
      notes.push('Tarehe 17–24 Desemba (ngazi 3) huchukua nafasi ya kumbukumbu za kawaida za watakatifu.');
    } else {
      rankNgazi = 8;
      periodKey = weekKey;
      entryKey = 'siku_za_wiki';
      title = `${SWAHILI_WEEKDAYS[dow]} ya Wiki ${ordinalSwahili(weekNum)} ya Majilio`;
      subtitle = 'Msimu wa Majilio';
      reading = findWeekdayItem(lectionary.majilio[weekKey]?.siku_za_wiki, dow);
    }
  }
  // --- 2. CHRISTMAS (Noeli): [Dec 25 .. Baptism of the Lord] ---
  else if (
    (month === 11 && day >= 25) ||
    diffDays(date, anchors.baptismOfLord) <= 0
  ) {
    season = 'noeli';
    color = 'nyeupe';
    activeCycleLabel = isSunday ? `Mwaka ${sundayCycle}` : 'Noeli';

    if (month === 11 && day === 25) {
      rankNgazi = 1;
      periodKey = 'mchana';
      entryKey = 'mchana';
      title = 'Sherehe ya Noeli — Kuzaliwa kwa Bwana';
      subtitle = 'Sikukuu Kuu ya Kiwango cha 1 (Misa Nne)';
      reading = lectionary.noeli.mchana;
      variants = [
        { id: 'vigilia', label: 'Vigilia', subtitle: 'Misa ya Jioni (Des 24)', reading: lectionary.noeli.usiku_wa_krismasi_vigilia },
        { id: 'usiku', label: 'Usiku wa Manane', subtitle: 'Misa ya Usiku', reading: lectionary.noeli.usiku_wa_manane },
        { id: 'alfajiri', label: 'Alfajiri', subtitle: 'Misa ya Mapambazuko', reading: lectionary.noeli.alfajiri },
        { id: 'mchana', label: 'Mchana', subtitle: 'Misa ya Siku', reading: lectionary.noeli.mchana },
      ];
    } else if (month === 0 && day === 1) {
      rankNgazi = 1;
      periodKey = 'maria_mama_wa_mungu';
      entryKey = 'maria_mama_wa_mungu';
      title = 'Bikira Maria Mama wa Mungu';
      subtitle = 'Oktava ya Noeli · Sikukuu Kuu';
      reading = lectionary.noeli.maria_mama_wa_mungu;
    } else if (isSameDay(date, anchors.epiphany)) {
      rankNgazi = 1;
      periodKey = 'epifania';
      entryKey = 'epifania';
      title = 'Epifania — Tokeo la Bwana';
      subtitle = config.fixedEpiphanyJan6 ? 'Januari 6 (tarehe ya kudumu)' : 'Jumapili kati ya Januari 2–8';
      reading = lectionary.noeli.epifania;
    } else if (isSameDay(date, anchors.baptismOfLord)) {
      rankNgazi = 2;
      periodKey = 'ubatizo_wa_bwana';
      entryKey = mwakaKey;
      activeCycleLabel = `Mwaka ${sundayCycle}`;
      title = 'Ubatizo wa Bwana';
      subtitle = 'Mwisho wa Kipindi cha Noeli';
      reading = lectionary.noeli.ubatizo_wa_bwana[mwakaKey] || lectionary.noeli.ubatizo_wa_bwana.mwaka_A;
    } else if (month === 11 && isSameDay(date, anchors.holyFamily)) {
      rankNgazi = 2;
      periodKey = 'familia_takatifu';
      entryKey = mwakaKey;
      activeCycleLabel = `Mwaka ${sundayCycle}`;
      title = 'Familia Takatifu ya Yesu, Maria na Yosefu';
      subtitle =
        day === 30 && !isSunday
          ? 'Imehamishiwa Desemba 30 kwa kuwa Desemba 25 ilikuwa Jumapili'
          : 'Oktava ya Noeli';
      reading = lectionary.noeli.familia_takatifu[mwakaKey] || lectionary.noeli.familia_takatifu.mwaka_A;
    } else if (anchors.secondSundayAfterChristmas && isSameDay(date, anchors.secondSundayAfterChristmas)) {
      rankNgazi = 2;
      periodKey = 'dominika_ya_pili_baada_ya_noeli';
      entryKey = 'dominika_ya_pili_baada_ya_noeli';
      title = 'Jumapili ya Pili baada ya Noeli';
      subtitle = 'Hutokea tu pale Epifania inapobaki Januari 6';
      reading = lectionary.noeli.dominika_ya_pili_baada_ya_noeli;
      if (reading?.maelezo) notes.push(reading.maelezo);
    } else if (
      (month === 11 && day >= 26 && day <= 31) ||
      (month === 0 && day >= 2 && day <= 5 && diffDays(date, anchors.epiphany) < 0)
    ) {
      const prefix = month === 11 ? `Des ${day}` : `Jan ${day}`;
      const okt = lectionary.noeli.oktava.find((item: ReadingLeaf) =>
        item.tarehe?.startsWith(prefix)
      );
      rankNgazi = month === 11 && day <= 28 ? 6 : 8;
      periodKey = 'oktava';
      entryKey = prefix;
      if (month === 11 && day === 26) {
        title = 'Mtakatifu Stefano, Shahidi wa Kwanza';
        color = 'nyekundu';
      } else if (month === 11 && day === 27) {
        title = 'Mtakatifu Yohane, Mtume na Mwinjilisti';
        color = 'nyeupe';
      } else if (month === 11 && day === 28) {
        title = 'Watoto Wasio na Hatia, Mashahidi';
        color = 'nyekundu';
      } else {
        title = month === 11 ? `Siku ${ordinalSwahili(day - 24)} ya Oktava ya Noeli` : `Siku ya ${day} Januari — Kabla ya Epifania`;
      }
      subtitle = 'Kipindi cha Noeli';
      reading = okt || null;
    } else {
      // Days after Epiphany until Baptism of the Lord
      rankNgazi = 8;
      periodKey = 'baada_ya_epifania';
      entryKey = DAY_EN_KEYS[dow];
      title = `${SWAHILI_WEEKDAYS[dow]} baada ya Epifania`;
      subtitle = 'Kipindi cha Noeli';
      reading = findWeekdayItem(lectionary.noeli.baada_ya_epifania, dow);
    }
  }
  // --- 3. LENT (Kwaresima): [ashWednesday .. day before holyThursday] ---
  else if (
    diffDays(date, anchors.ashWednesday) >= 0 &&
    diffDays(date, anchors.holyThursday) < 0
  ) {
    season = 'kwaresima';
    color = 'zambarau';
    activeCycleLabel = isSunday ? `Mwaka ${sundayCycle}` : 'Kwaresima';

    if (isSameDay(date, anchors.ashWednesday)) {
      rankNgazi = 1;
      periodKey = 'jumatano_ya_majivu';
      entryKey = 'jumatano_ya_majivu';
      title = 'Jumatano ya Majivu';
      subtitle = 'Mwanzo wa Mfungo wa Kwaresima';
      reading = lectionary.kwaresima.jumatano_ya_majivu;
    } else if (diffDays(date, anchors.ashWednesday) > 0 && diffDays(date, anchors.ashWednesday) <= 3) {
      rankNgazi = 3;
      periodKey = 'baada_ya_majivu';
      entryKey = DAY_EN_KEYS[dow];
      title = `${SWAHILI_WEEKDAYS[dow]} baada ya Jumatano ya Majivu`;
      subtitle = 'Kipindi cha Kwaresima';
      reading = findWeekdayItem(lectionary.kwaresima.baada_ya_majivu, dow);
    } else if (isSameDay(date, anchors.palmSunday)) {
      rankNgazi = 1;
      color = 'nyekundu';
      periodKey = 'dominika_ya_matawi';
      entryKey = mwakaKey;
      activeCycleLabel = `Mwaka ${sundayCycle}`;
      title = 'Jumapili ya Matawi (Mateso ya Bwana)';
      subtitle = 'Ina Injili mbili mfululizo: Msafara na Mateso';
      reading = lectionary.kwaresima.dominika_ya_matawi[mwakaKey];
      notes.push('Injili ya Msafara husomwa mwanzoni mwa maandamano nje ya kanisa; Injili ya Misa ya Mateso husomwa wakati wa Liturujia ya Neno.');
    } else if (diffDays(date, anchors.palmSunday) > 0) {
      rankNgazi = 3;
      periodKey = 'wiki_takatifu';
      entryKey = DAY_EN_KEYS[dow];
      title = `${SWAHILI_WEEKDAYS[dow]} ya Wiki Takatifu`;
      subtitle = 'Juma Kuu Takatifu';
      reading = findWeekdayItem(lectionary.kwaresima.wiki_takatifu, dow);
    } else {
      const firstLentSunday = addDays(anchors.ashWednesday, 4);
      const weekNum = Math.min(5, Math.floor(diffDays(date, firstLentSunday) / 7) + 1);
      const weekKey = `wiki_${pad2(weekNum)}`;
      if (isSunday) {
        rankNgazi = 2;
        periodKey = weekKey;
        entryKey = domKey;
        title = `Jumapili ${ordinalSwahili(weekNum)} ya Kwaresima`;
        if (weekNum === 4) {
          color = 'waridi';
          isSpecialRoseDay = true;
          subtitle = 'Jumapili ya Laetare (Furaha)';
          notes.push('Rangi ya waridi hutumika kama chaguo badala ya zambarau katikati ya Kwaresima.');
        } else {
          subtitle = `Msimu wa Kwaresima · Mwaka ${sundayCycle}`;
        }
        reading = lectionary.kwaresima[weekKey]?.[domKey] || null;
      } else {
        rankNgazi = 3;
        periodKey = weekKey;
        entryKey = 'siku_za_wiki';
        title = `${SWAHILI_WEEKDAYS[dow]} ya Wiki ${ordinalSwahili(weekNum)} ya Kwaresima`;
        subtitle = 'Msimu wa Kwaresima';
        reading = findWeekdayItem(lectionary.kwaresima[weekKey]?.siku_za_wiki, dow);
      }
    }
  }
  // --- 4. TRIDUUM & EASTER (Pasaka): [holyThursday .. pentecost] ---
  else if (
    diffDays(date, anchors.holyThursday) >= 0 &&
    diffDays(date, anchors.pentecost) <= 0
  ) {
    season = 'pasaka';
    color = 'nyeupe';
    activeCycleLabel = isSunday ? `Mwaka ${sundayCycle}` : 'Pasaka';

    if (isSameDay(date, anchors.holyThursday)) {
      rankNgazi = 1;
      periodKey = 'juma_kuu_takatifu';
      entryKey = 'alhamisi_kuu';
      title = 'Alhamisi Kuu — Karamu ya Mwisho ya Bwana';
      subtitle = 'Mwanzo wa Triduum Takatifu';
      reading = lectionary.pasaka.juma_kuu_takatifu.alhamisi_kuu;
      variants = [
        { id: 'karamu', label: 'Karamu ya Mwisho', subtitle: 'Misa ya Jioni', reading: lectionary.pasaka.juma_kuu_takatifu.alhamisi_kuu },
        { id: 'krisma', label: 'Misa ya Krisma', subtitle: 'Misa ya Asubuhi na Askofu', reading: lectionary.kwaresima.misa_ya_krisma },
      ];
    } else if (isSameDay(date, anchors.goodFriday)) {
      rankNgazi = 1;
      color = 'nyekundu';
      periodKey = 'juma_kuu_takatifu';
      entryKey = 'ijumaa_kuu';
      title = 'Ijumaa Kuu — Mateso na Kifo cha Bwana';
      subtitle = 'Triduum Takatifu';
      reading = lectionary.pasaka.juma_kuu_takatifu.ijumaa_kuu;
    } else if (isSameDay(date, anchors.easterVigil)) {
      rankNgazi = 1;
      periodKey = 'juma_kuu_takatifu';
      entryKey = 'vigilia_ya_pasaka';
      activeCycleLabel = `Mwaka ${sundayCycle}`;
      title = 'Jumamosi Kuu — Vigilia ya Pasaka';
      subtitle = 'Usiku Mtakatifu wa Ufufuo (Masomo 7 ya Agano la Kale)';
      const vigil = lectionary.pasaka.juma_kuu_takatifu.vigilia_ya_pasaka as EasterVigilData;
      reading = {
        SOMO_LA_KWANZA: vigil.SOMO_LA_KWANZA,
        WIMBO_WA_KATIKATI: vigil.WIMBO_WA_KATIKATI,
        SOMO_LA_PILI: vigil.SOMO_LA_PILI,
        SHANGILIO: vigil.SHANGILIO,
        INJILI: vigil[`INJILI_mwaka_${sundayCycle}` as keyof EasterVigilData] as string,
      };
      vigilOTReadings = vigil.masomo_ya_agano_la_kale;
    } else if (isSameDay(date, anchors.easterSunday)) {
      rankNgazi = 1;
      periodKey = 'dominika_ya_ufufuo';
      entryKey = 'dominika_ya_ufufuo';
      title = 'Jumapili ya Pasaka — Ufufuo wa Bwana';
      subtitle = 'Sikukuu ya Sikukuu Zote';
      reading = lectionary.pasaka.dominika_ya_ufufuo;
    } else if (diffDays(date, anchors.easterSunday) > 0 && diffDays(date, anchors.easterSunday) <= 6) {
      rankNgazi = 1;
      periodKey = 'oktava';
      entryKey = DAY_EN_KEYS[dow];
      title = `${SWAHILI_WEEKDAYS[dow]} ya Oktava ya Pasaka`;
      subtitle = 'Kila siku huadhimishwa kama Sikukuu Kuu';
      reading = findWeekdayItem(lectionary.pasaka.oktava, dow);
    } else if (isSameDay(date, anchors.ascension)) {
      rankNgazi = 1;
      periodKey = 'kupaa_kwa_bwana';
      entryKey = mwakaKey;
      activeCycleLabel = `Mwaka ${sundayCycle}`;
      title = 'Kupaa kwa Bwana Mbinguni';
      subtitle = config.keepThursdaySolemnities
        ? 'Alhamisi (Siku 40 baada ya Pasaka)'
        : 'Imehamishiwa Jumapili ya 7 ya Pasaka';
      reading = lectionary.pasaka.kupaa_kwa_bwana[mwakaKey];
    } else if (isSameDay(date, anchors.pentecost)) {
      rankNgazi = 1;
      color = 'nyekundu';
      periodKey = 'pentekoste';
      entryKey = 'siku';
      activeCycleLabel = `Mwaka ${sundayCycle}`;
      title = 'Sikukuu ya Pentekoste';
      subtitle = 'Kushuka kwa Roho Mtakatifu';
      const pDay = lectionary.pasaka.pentekoste.siku;
      const pVig = lectionary.pasaka.pentekoste.vigilia;
      reading = pDay;
      variants = [
        { id: 'siku', label: 'Misa ya Siku', subtitle: 'Masomo makuu (pamoja na chaguo B/C)', reading: pDay },
        { id: 'vigilia', label: 'Vigilia ya Pentekoste', subtitle: 'Na machaguo 3 ya Somo la Kwanza', reading: pVig },
      ];
      if (pDay.maelezo) notes.push(pDay.maelezo);
    } else {
      const weekNum = Math.floor(diffDays(date, anchors.easterSunday) / 7) + 1;
      const weekKeyMap: Record<number, string> = {
        2: 'wiki_02_huruma_ya_mungu',
        3: 'wiki_03',
        4: 'wiki_04_mchungaji_mwema',
        5: 'wiki_05',
        6: 'wiki_06',
        7: 'wiki_07',
      };
      const weekKey = weekKeyMap[weekNum] || 'wiki_07';
      periodKey = weekKey;
      if (isSunday) {
        rankNgazi = 2;
        entryKey = mwakaKey;
        title =
          weekNum === 2
            ? 'Jumapili ya Pili ya Pasaka (Huruma ya Mungu)'
            : weekNum === 4
              ? 'Jumapili ya Nne ya Pasaka (Mchungaji Mwema)'
              : `Jumapili ${ordinalSwahili(weekNum)} ya Pasaka`;
        subtitle = `Msimu wa Pasaka · Mwaka ${sundayCycle}`;
        reading = lectionary.pasaka[weekKey]?.[mwakaKey] || null;
      } else {
        rankNgazi = 8;
        entryKey = 'siku_za_wiki';
        title = `${SWAHILI_WEEKDAYS[dow]} ya Wiki ${ordinalSwahili(weekNum)} ya Pasaka`;
        subtitle = 'Msimu wa Pasaka';
        reading = findWeekdayItem(lectionary.pasaka[weekKey]?.siku_za_wiki, dow);
      }
    }
  }
  // --- 5. POST-PENTECOST MOVABLE SOLEMNITIES ---
  else if (isSameDay(date, anchors.trinitySunday)) {
    season = 'pasaka';
    color = 'nyeupe';
    rankNgazi = 2;
    periodKey = 'utatu_mtakatifu';
    entryKey = mwakaKey;
    activeCycleLabel = `Mwaka ${sundayCycle}`;
    title = 'Sikukuu Kuu ya Utatu Mtakatifu';
    subtitle = 'Jumapili baada ya Pentekoste';
    reading = lectionary.pasaka.utatu_mtakatifu[mwakaKey];
  } else if (isSameDay(date, anchors.corpusChristi)) {
    season = 'pasaka';
    color = 'nyeupe';
    rankNgazi = 2;
    periodKey = 'fungu_takatifu_la_mwili_na_damu_ya_kristo';
    entryKey = mwakaKey;
    activeCycleLabel = `Mwaka ${sundayCycle}`;
    title = 'Mwili na Damu ya Kristo (Corpus Christi)';
    subtitle = config.keepThursdaySolemnities
      ? 'Alhamisi baada ya Utatu Mtakatifu'
      : 'Imehamishiwa Jumapili';
    reading = lectionary.pasaka.fungu_takatifu_la_mwili_na_damu_ya_kristo[mwakaKey];
  } else if (isSameDay(date, anchors.sacredHeart)) {
    season = 'pasaka';
    color = 'nyeupe';
    rankNgazi = 2;
    periodKey = 'moyo_mtakatifu_wa_yesu';
    entryKey = mwakaKey;
    activeCycleLabel = `Mwaka ${sundayCycle}`;
    title = 'Moyo Mtakatifu wa Yesu';
    subtitle = 'Ijumaa baada ya Jumapili ya Pili baada ya Pentekoste';
    reading = lectionary.pasaka.moyo_mtakatifu_wa_yesu[mwakaKey];
  }
  // --- 6. ORDINARY TIME (Muda wa Kawaida) ---
  else {
    season = 'muda_wa_kawaida';
    color = 'kijani';
    let weekNum = 1;

    if (diffDays(date, anchors.ashWednesday) < 0) {
      // Block 1: Monday after Baptism of the Lord -> Tuesday before Ash Wednesday
      const block1Start = addDays(anchors.baptismOfLord, 1);
      weekNum = Math.min(9, Math.floor(diffDays(date, block1Start) / 7) + 1);
    } else {
      // Block 2: anchored backward from Christ the King (week 34)
      const sundayOfThisWeek = addDays(date, -dow);
      const weeksBeforeCK = Math.round(diffDays(anchors.christTheKing, sundayOfThisWeek) / 7);
      weekNum = Math.max(6, Math.min(34, 34 - weeksBeforeCK));
    }

    const weekKey = `wiki_${pad2(weekNum)}`;
    periodKey = weekKey;

    if (isSunday) {
      rankNgazi = 5;
      entryKey = domKey;
      if (isSameDay(date, anchors.christTheKing)) {
        color = 'nyeupe';
        rankNgazi = 2;
        periodKey = 'wiki_34_dominika';
        title = 'Yesu Kristo Mfalme wa Ulimwengu';
        subtitle = 'Sikukuu Kuu · Jumapili ya 34 na ya Mwisho ya Muda wa Kawaida';
      } else {
        title = `Jumapili ${ordinalSwahili(weekNum)} ya Muda wa Kawaida`;
        subtitle = `Mwaka ${sundayCycle} wa Dominika`;
      }
      reading = lectionary.muda_wa_kawaida[weekKey]?.[domKey] || null;
    } else {
      rankNgazi = 8;
      entryKey = `siku_za_wiki_mwaka_${weekdayCycle}`;
      title = `${SWAHILI_WEEKDAYS[dow]} ya Wiki ${ordinalSwahili(weekNum)} ya Muda wa Kawaida`;
      subtitle = `Mzunguko ${weekdayCycle} wa Siku za Wiki`;
      reading = findWeekdayItem(lectionary.muda_wa_kawaida[weekKey]?.[entryKey], dow);
    }
  }

  // --- 7. PRECEDENCE OVERRIDES (README §7) ---
  let saintOverridesWeekday = false;
  let saintIsOptional = false;

  // Check fixed solemnities/feasts in sikukuu_maalum
  if (fixedEntry && rankNgazi > 2) {
    const meta = FIXED_FEAST_TITLES[fixedEntry.key];
    // Lent weekdays (ngazi 3) yield to Solemnities (Yosefu Mar 19, Tangazo Mar 25)
    // Ordinary Time weekdays (ngazi 8) yield to all fixed feasts
    // Ordinary Time Sundays (ngazi 5) yield to Solemnities (ngazi 2 or 4) and Feasts of the Lord (ngazi 2)
    const fixedNgazi = meta?.ngazi ?? 4;
    if (
      fixedNgazi < rankNgazi ||
      (fixedEntry.key === 'yosefu_bwana_arusi_wa_bikira_maria' && rankNgazi === 3) ||
      (fixedEntry.key === 'tangazo_la_bwana' && rankNgazi === 3)
    ) {
      fixedFeastKey = fixedEntry.key;
      const seasonalSubtitle = title;
      title = meta?.title || fixedEntry.key.replace(/_/g, ' ');
      const isTransferredHere = Boolean(transferredIn && transferredIn.key === fixedEntry.key);
      subtitle = isTransferredHere
        ? `${transferredIn!.reason} · Badala ya: ${seasonalSubtitle}`
        : `Sikukuu ya Tarehe ya Kudumu · Badala ya: ${seasonalSubtitle}`;
      color = meta?.color || 'nyeupe';
      rankNgazi = fixedNgazi;
      periodKey = fixedEntry.key;
      entryKey = fixedEntry.key;

      if (fixedEntry.key === 'kupalizwa_bikira_maria_mbinguni') {
        reading = fixedEntry.node.siku;
        variants = [
          { id: 'siku', label: 'Misa ya Siku', subtitle: 'Agosti 15', reading: fixedEntry.node.siku },
          { id: 'vigilia', label: 'Misa ya Vigilia', subtitle: 'Jioni ya Agosti 14', reading: fixedEntry.node.vigilia },
        ];
      } else {
        reading = resolveYearSplitLeaf(fixedEntry.node, sundayCycle);
      }
      if (fixedEntry.key === 'kubadilika_sura_kwa_bwana') {
        activeCycleLabel = `Mwaka ${sundayCycle}`;
        notes.push('Injili na Shangilio vya Kugeuka Sura hutofautiana kulingana na Mwaka A, B au C.');
      }
      if (isTransferredHere) {
        notes.push(
          `Kwa mujibu wa kanuni za Kalenda Kuu ya Kirumi (GNLYC §§59–60), sikukuu hii imehamishwa hadi ${formatSwahiliFullDate(date)}.`
        );
      }
    }
  }

  // Check Universal Movable Marian Memorials (take precedence over weekday & colliding memorials)
  let marianMemorialKey: string | undefined;
  const isMotherOfChurch = isSameDay(date, anchors.maryMotherOfChurch);
  const isImmaculateHeart = isSameDay(date, anchors.immaculateHeart);
  if (!fixedFeastKey && (isMotherOfChurch || isImmaculateHeart) && rankNgazi >= 7) {
    const key = isMotherOfChurch ? 'mama_wa_kanisa' : 'moyo_safi_wa_bikira_maria';
    const memorialLeaf = lectionary.pasaka[key] as ReadingLeaf | undefined;
    if (memorialLeaf) {
      marianMemorialKey = key;
      fixedFeastKey = key;
      const weekdayRef = title;
      const weekdayReading = reading;
      title = isMotherOfChurch
        ? 'Bikira Maria, Mama wa Kanisa'
        : 'Moyo Safi wa Bikira Maria';
      subtitle = isMotherOfChurch
        ? `Kumbukumbu ya Lazima (Jumatatu baada ya Pentekoste) · Badala ya ${weekdayRef}`
        : `Kumbukumbu ya Lazima (Jumamosi baada ya Moyo Mtakatifu) · Badala ya ${weekdayRef}`;
      color = 'nyeupe';
      rankNgazi = 7;
      periodKey = key;
      entryKey = key;

      if (weekdayReading) {
        variants = [
          {
            id: 'memorial',
            label: 'Misa ya Kumbukumbu',
            subtitle: title,
            reading: memorialLeaf,
          },
          {
            id: 'weekday',
            label: 'Masomo ya Siku',
            subtitle: weekdayRef,
            reading: weekdayReading,
          },
        ];
      }
      reading = memorialLeaf;
      if (memorialLeaf.maelezo) notes.push(memorialLeaf.maelezo);
      if (saint) {
        notes.push(
          `Kwa mujibu wa kanuni za Kalenda Kuu ya Kirumi, kumbukumbu hii ya ulimwengu inatangulia ${saint.jina} (${saint.daraja}).`
        );
      }
    }
  }

  // Check saint calendar (kalenda_ya_watakatifu)
  let commonReading =
    !marianMemorialKey && saint?.common_key && lectionary.misa_za_kawaida_za_watakatifu
      ? lectionary.misa_za_kawaida_za_watakatifu[saint.common_key] || null
      : null;

  if (saint && !marianMemorialKey) {
    const saintNgazi = getSaintRankNgazi(saint.daraja);
    saintIsOptional = saint.daraja === 'Kumbukumbu ya Hiari';

    // Per README §7: Lent weekdays (3) and Dec 17-24 (3) block santoral Feasts/Memorials
    if (!fixedFeastKey && saintNgazi < rankNgazi && rankNgazi >= 5) {
      saintOverridesWeekday = true;
      const weekdayRef = title;
      const weekdayReading = reading;
      title = saint.jina;
      subtitle = `${saint.daraja} · Badala ya ${weekdayRef}`;
      color = (saint.rangi as LiturgicalColorKey) || color;
      rankNgazi = saintNgazi;

      if (commonReading && weekdayReading) {
        variants = [
          {
            id: 'common',
            label: 'Misa ya Kawaida',
            subtitle: commonReading.jina,
            reading: {
              SOMO_LA_KWANZA: commonReading.SOMO_LA_KWANZA,
              WIMBO_WA_KATIKATI: commonReading.WIMBO_WA_KATIKATI,
              SOMO_LA_PILI: commonReading.SOMO_LA_PILI,
              SHANGILIO: commonReading.SHANGILIO,
              INJILI: commonReading.INJILI,
            },
          },
          {
            id: 'weekday',
            label: 'Masomo ya Siku',
            subtitle: weekdayRef,
            reading: weekdayReading,
          },
        ];
        if (commonReading.machaguo_mengine) {
          commonReading.machaguo_mengine.forEach((alt, idx) => {
            variants!.push({
              id: `common_alt_${idx}`,
              label: `Chaguo ${idx + 2}`,
              subtitle: alt.lebo,
              reading: {
                SOMO_LA_KWANZA: alt.SOMO_LA_KWANZA,
                WIMBO_WA_KATIKATI: alt.WIMBO_WA_KATIKATI,
                SOMO_LA_PILI: alt.SOMO_LA_PILI,
                SHANGILIO: alt.SHANGILIO,
                INJILI: alt.INJILI,
              },
            });
          });
        }
        reading = variants[0].reading;
        notes.push(
          `Masomo yamechukuliwa kutoka ${commonReading.jina}. Unaweza pia kuchagua Masomo ya Siku ya Wiki.`
        );
      }
    } else if (saintIsOptional && rankNgazi === 8) {
      if (commonReading && reading && !variants) {
        variants = [
          {
            id: 'weekday',
            label: 'Masomo ya Siku',
            subtitle: title,
            reading,
          },
          {
            id: 'common',
            label: 'Hiari ya Mtakatifu',
            subtitle: commonReading.jina,
            reading: {
              SOMO_LA_KWANZA: commonReading.SOMO_LA_KWANZA,
              WIMBO_WA_KATIKATI: commonReading.WIMBO_WA_KATIKATI,
              SOMO_LA_PILI: commonReading.SOMO_LA_PILI,
              SHANGILIO: commonReading.SHANGILIO,
              INJILI: commonReading.INJILI,
            },
          },
        ];
      }
      notes.push(
        `${saint.jina} ni Kumbukumbu ya Hiari (ngazi 9): masomo ya siku ya wiki yanaendelea, lakini unaweza kutumia masomo ya ${commonReading?.jina || 'mtakatifu'} kwa hiari.`
      );
    } else {
      commonReading = null;
    }
  }

  const prec = getPrecedenceEntry(rankNgazi);
  const colorMeta = resolveColorMeta(color);
  const preface = findPreface(season, periodKey, fixedFeastKey);

  return {
    date,
    dateKey: formatDateKey(date),
    swahiliDate,
    season,
    seasonLabel: SEASON_LABELS[season],
    title,
    subtitle,
    periodKey,
    entryKey,
    liturgicalYear,
    sundayCycle,
    weekdayCycle,
    activeCycleLabel,
    isSunday,
    color,
    colorLabel: colorMeta.label,
    colorMeaning: colorMeta.meaning,
    rankNgazi,
    rankLabel: prec.daraja,
    rankNote: prec.maelezo,
    reading,
    variants,
    vigilOTReadings,
    saint,
    saintOverridesWeekday,
    saintIsOptional,
    commonReading,
    fixedFeastKey,
    preface,
    isSpecialRoseDay,
    notes: notes.length > 0 ? notes : undefined,
  };
}

export function getMonthDays(year: number, monthIndex0: number): (Date | null)[] {
  const first = makeDate(year, monthIndex0, 1);
  const startDow = first.getDay(); // 0=Sun
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(makeDate(year, monthIndex0, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function resolveYearForSaint(tarehe: string, baseYear: number): Date | null {
  const parsed = parseSwahiliMonthDay(tarehe);
  if (!parsed) return null;
  return makeDate(baseYear, parsed.monthIndex0, parsed.day);
}

export type SolemnityCategory = 'Bwana' | 'Bikira Maria' | 'Watakatifu';

export interface SolemnityItem {
  key: string;
  title: string;
  date: Date;
  swahiliDate: string;
  color: LiturgicalColorKey;
  rankNgazi: number;
  category: SolemnityCategory;
  isMovable: boolean;
  isFixedDate: boolean;
  note: string;
  gospelRef?: string;
}

export function getYearSolemnities(
  year: number,
  config: LiturgicalConfig = { keepThursdaySolemnities: false, fixedEpiphanyJan6: false }
): SolemnityItem[] {
  const anchors = computeAnchors(year, config);
  const transferMap = new Map(anchors.transferredFeasts.map((tf) => [tf.key, tf]));

  const fixedDateFor = (key: string, month0: number, day: number) => {
    const tf = transferMap.get(key);
    return tf ? { date: tf.actualDate, reason: tf.reason } : { date: makeDate(year, month0, day), reason: '' };
  };

  const joseph = fixedDateFor('yosefu_bwana_arusi_wa_bikira_maria', 2, 19);
  const annunciation = fixedDateFor('tangazo_la_bwana', 2, 25);
  const immConception = fixedDateFor('mimba_takatifu_ya_bikira_maria', 11, 8);

  const defs: Omit<SolemnityItem, 'swahiliDate' | 'gospelRef'>[] = [
    {
      key: 'maria_mama_wa_mungu',
      title: 'Bikira Maria Mama wa Mungu',
      date: makeDate(year, 0, 1),
      color: 'nyeupe',
      rankNgazi: 1,
      category: 'Bikira Maria',
      isMovable: false,
      isFixedDate: true,
      note: 'Oktava ya Noeli · Sikukuu ya Tarehe ya Kudumu',
    },
    {
      key: 'epifania',
      title: 'Epifania — Tokeo la Bwana',
      date: anchors.epiphany,
      color: 'nyeupe',
      rankNgazi: 1,
      category: 'Bwana',
      isMovable: !config.fixedEpiphanyJan6,
      isFixedDate: config.fixedEpiphanyJan6,
      note: config.fixedEpiphanyJan6 ? 'Januari 6 (tarehe ya kudumu)' : 'Jumapili kati ya Januari 2–8',
    },
    {
      key: 'yosefu_bwana_arusi_wa_bikira_maria',
      title: FIXED_FEAST_TITLES.yosefu_bwana_arusi_wa_bikira_maria.title,
      date: joseph.date,
      color: 'nyeupe',
      rankNgazi: 4,
      category: 'Watakatifu',
      isMovable: false,
      isFixedDate: true,
      note: joseph.reason || 'Machi 19 (Sikukuu Kuu ya Tarehe ya Kudumu)',
    },
    {
      key: 'tangazo_la_bwana',
      title: FIXED_FEAST_TITLES.tangazo_la_bwana.title,
      date: annunciation.date,
      color: 'nyeupe',
      rankNgazi: 2,
      category: 'Bwana',
      isMovable: false,
      isFixedDate: true,
      note: annunciation.reason || 'Machi 25 (Sikukuu Kuu ya Bwana)',
    },
    {
      key: 'dominika_ya_ufufuo',
      title: 'Jumapili ya Pasaka — Ufufuo wa Bwana',
      date: anchors.easterSunday,
      color: 'nyeupe',
      rankNgazi: 1,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: 'Sikukuu ya Sikukuu Zote (Computus)',
    },
    {
      key: 'kupaa_kwa_bwana',
      title: 'Kupaa kwa Bwana Mbinguni',
      date: anchors.ascension,
      color: 'nyeupe',
      rankNgazi: 1,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: config.keepThursdaySolemnities
        ? 'Alhamisi (Siku 40 baada ya Pasaka)'
        : 'Imehamishiwa Jumapili ya 7 ya Pasaka',
    },
    {
      key: 'pentekoste',
      title: 'Sikukuu ya Pentekoste',
      date: anchors.pentecost,
      color: 'nyekundu',
      rankNgazi: 1,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: 'Siku 50 baada ya Pasaka · Kushuka kwa Roho Mtakatifu',
    },
    {
      key: 'utatu_mtakatifu',
      title: 'Sikukuu Kuu ya Utatu Mtakatifu',
      date: anchors.trinitySunday,
      color: 'nyeupe',
      rankNgazi: 2,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: 'Jumapili baada ya Pentekoste',
    },
    {
      key: 'fungu_takatifu_la_mwili_na_damu_ya_kristo',
      title: 'Mwili na Damu ya Kristo (Corpus Christi)',
      date: anchors.corpusChristi,
      color: 'nyeupe',
      rankNgazi: 2,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: config.keepThursdaySolemnities
        ? 'Alhamisi baada ya Utatu Mtakatifu'
        : 'Imehamishiwa Jumapili baada ya Utatu Mtakatifu',
    },
    {
      key: 'moyo_mtakatifu_wa_yesu',
      title: 'Moyo Mtakatifu wa Yesu',
      date: anchors.sacredHeart,
      color: 'nyeupe',
      rankNgazi: 2,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: 'Ijumaa baada ya Jumapili ya 2 baada ya Pentekoste',
    },
    {
      key: 'kuzaliwa_yohana_mbatizaji',
      title: FIXED_FEAST_TITLES.kuzaliwa_yohana_mbatizaji.title,
      date: makeDate(year, 5, 24),
      color: 'nyeupe',
      rankNgazi: 4,
      category: 'Watakatifu',
      isMovable: false,
      isFixedDate: true,
      note: 'Juni 24 (Sikukuu Kuu ya Tarehe ya Kudumu)',
    },
    {
      key: 'petro_na_paulo_mitume',
      title: FIXED_FEAST_TITLES.petro_na_paulo_mitume.title,
      date: makeDate(year, 5, 29),
      color: 'nyekundu',
      rankNgazi: 4,
      category: 'Watakatifu',
      isMovable: false,
      isFixedDate: true,
      note: 'Juni 29 (Sikukuu Kuu ya Tarehe ya Kudumu)',
    },
    {
      key: 'kupalizwa_bikira_maria_mbinguni',
      title: FIXED_FEAST_TITLES.kupalizwa_bikira_maria_mbinguni.title,
      date: makeDate(year, 7, 15),
      color: 'nyeupe',
      rankNgazi: 4,
      category: 'Bikira Maria',
      isMovable: false,
      isFixedDate: true,
      note: 'Agosti 15 (Vigilia na Misa ya Siku)',
    },
    {
      key: 'watakatifu_wote',
      title: FIXED_FEAST_TITLES.watakatifu_wote.title,
      date: makeDate(year, 10, 1),
      color: 'nyeupe',
      rankNgazi: 4,
      category: 'Watakatifu',
      isMovable: false,
      isFixedDate: true,
      note: 'Novemba 1 (Sikukuu Kuu ya Watakatifu Wote)',
    },
    {
      key: 'kristo_mfalme',
      title: 'Yesu Kristo Mfalme wa Ulimwengu',
      date: anchors.christTheKing,
      color: 'nyeupe',
      rankNgazi: 2,
      category: 'Bwana',
      isMovable: true,
      isFixedDate: false,
      note: 'Jumapili ya 34 na ya Mwisho ya Muda wa Kawaida',
    },
    {
      key: 'mimba_takatifu_ya_bikira_maria',
      title: FIXED_FEAST_TITLES.mimba_takatifu_ya_bikira_maria.title,
      date: immConception.date,
      color: 'nyeupe',
      rankNgazi: 4,
      category: 'Bikira Maria',
      isMovable: false,
      isFixedDate: true,
      note: immConception.reason || 'Desemba 8 (Sikukuu Kuu ya Tarehe ya Kudumu)',
    },
    {
      key: 'noeli',
      title: 'Sherehe ya Noeli — Kuzaliwa kwa Bwana',
      date: makeDate(year, 11, 25),
      color: 'nyeupe',
      rankNgazi: 1,
      category: 'Bwana',
      isMovable: false,
      isFixedDate: true,
      note: 'Desemba 25 (Misa Nne: Vigilia, Usiku, Alfajiri, Mchana)',
    },
  ];

  return defs
    .map((item) => {
      const resolved = resolveLiturgicalDay(item.date, config);
      const gospelRef =
        resolved.reading?.INJILI ||
        resolved.reading?.[`INJILI_mwaka_${resolved.sundayCycle}` as keyof ReadingLeaf] as string | undefined;
      return {
        ...item,
        swahiliDate: toSwahiliMonthDay(item.date),
        gospelRef,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

// Searchable flat index of every reading leaf in the dataset for the Explorer
export interface IndexedReading {
  id: string;
  season: SeasonKey;
  seasonLabel: string;
  periodKey: string;
  entryLabel: string;
  cycle?: string;
  reading: ReadingLeaf;
  searchText: string;
}

let cachedIndex: IndexedReading[] | null = null;

export function getAllIndexedReadings(): IndexedReading[] {
  if (cachedIndex) return cachedIndex;
  const items: IndexedReading[] = [];
  const seasons: SeasonKey[] = [
    'majilio',
    'noeli',
    'kwaresima',
    'pasaka',
    'muda_wa_kawaida',
    'sikukuu_maalum',
  ];

  const isLeaf = (node: any): boolean =>
    node &&
    typeof node === 'object' &&
    ('INJILI' in node || 'INJILI_mwaka_A' in node || 'INJILI_MSAFARA' in node);

  const pushLeaf = (
    season: SeasonKey,
    periodKey: string,
    entryLabel: string,
    leaf: ReadingLeaf,
    cycle?: string
  ) => {
    const refs = [
      leaf.WIMBO_WA_MWANZO || '',
      leaf.SOMO_LA_KWANZA,
      leaf.WIMBO_WA_KATIKATI,
      leaf.SOMO_LA_PILI || '',
      leaf.SHANGILIO || '',
      leaf.INJILI || '',
      leaf.INJILI_mwaka_A || '',
      leaf.INJILI_mwaka_B || '',
      leaf.INJILI_mwaka_C || '',
      leaf.INJILI_MSAFARA || '',
      leaf.INJILI_MISA_YA_MATESO || '',
    ].filter(Boolean);
    const shortRefs = refs.map((ref) => formatShortCitation(ref));

    const searchText = [
      SEASON_LABELS[season],
      periodKey,
      entryLabel,
      cycle || '',
      ...refs,
      ...shortRefs,
      leaf.tarehe || '',
    ]
      .join(' ')
      .toLowerCase();

    items.push({
      id: `${season}:${periodKey}:${entryLabel}:${items.length}`,
      season,
      seasonLabel: SEASON_LABELS[season],
      periodKey,
      entryLabel,
      cycle,
      reading: leaf,
      searchText,
    });
  };

  const walk = (season: SeasonKey, periodKey: string, pathLabel: string, node: any) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((el, idx) => {
        if (isLeaf(el)) {
          const lbl = el.tarehe || el.siku || `#${idx + 1}`;
          pushLeaf(season, periodKey, `${pathLabel} · ${lbl}`, el);
        } else {
          walk(season, periodKey, `${pathLabel}[${idx}]`, el);
        }
      });
      return;
    }
    if (isLeaf(node)) {
      let cycle: string | undefined;
      if (pathLabel.includes('mwaka_A')) cycle = 'A';
      else if (pathLabel.includes('mwaka_B')) cycle = 'B';
      else if (pathLabel.includes('mwaka_C')) cycle = 'C';
      else if (pathLabel.includes('mwaka_II')) cycle = 'II';
      else if (pathLabel.includes('mwaka_I')) cycle = 'I';
      pushLeaf(season, periodKey, pathLabel, node as ReadingLeaf, cycle);
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'masomo_ya_agano_la_kale') continue;
      walk(season, periodKey || k, pathLabel ? `${pathLabel} · ${k}` : k, v);
    }
  };

  for (const s of seasons) {
    const root = lectionary[s];
    for (const [pk, val] of Object.entries(root)) {
      walk(s, pk, pk.replace(/_/g, ' '), val);
    }
  }

  cachedIndex = items;
  return items;
}
