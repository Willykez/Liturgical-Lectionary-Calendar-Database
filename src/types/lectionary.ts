export type SeasonKey =
  | 'majilio'
  | 'noeli'
  | 'kwaresima'
  | 'pasaka'
  | 'muda_wa_kawaida'
  | 'sikukuu_maalum';

export type LiturgicalColorKey =
  | 'nyeupe'
  | 'nyekundu'
  | 'kijani'
  | 'zambarau'
  | 'waridi'
  | 'nyeusi';

export type SundayCycle = 'A' | 'B' | 'C';
export type WeekdayCycle = 'I' | 'II';

export interface ReadingLeaf {
  siku?: string;
  tarehe?: string;
  maelezo?: string;
  WIMBO_WA_MWANZO?: string;
  SOMO_LA_KWANZA: string;
  WIMBO_WA_KATIKATI: string;
  KIITIKIO_WIMBO?: string;
  SOMO_LA_PILI?: string | null;
  SHANGILIO?: string;
  INJILI?: string;
  INJILI_mwaka_A?: string;
  INJILI_mwaka_B?: string;
  INJILI_mwaka_C?: string;
  SHANGILIO_mwaka_A?: string;
  SHANGILIO_mwaka_B?: string;
  SHANGILIO_mwaka_C?: string;
  INJILI_MSAFARA?: string;
  INJILI_MISA_YA_MATESO?: string;
  SOMO_LA_KWANZA_machaguo_mengine?: string[];
  SOMO_LA_PILI_hiari_mwaka_B?: string;
  INJILI_hiari_mwaka_B?: string;
  SOMO_LA_PILI_hiari_mwaka_C?: string;
  INJILI_hiari_mwaka_C?: string;
}

export interface VigilOTReading {
  namba: number;
  SOMO: string;
  WIMBO: string;
}

export interface EasterVigilData {
  masomo_ya_agano_la_kale: VigilOTReading[];
  SOMO_LA_KWANZA: string;
  SOMO_LA_PILI: string;
  WIMBO_WA_KATIKATI: string;
  SHANGILIO: string;
  INJILI_mwaka_A: string;
  INJILI_mwaka_B: string;
  INJILI_mwaka_C: string;
}

export interface CommonAlternative {
  lebo: string;
  SOMO_LA_KWANZA: string;
  WIMBO_WA_KATIKATI: string;
  SOMO_LA_PILI?: string | null;
  SHANGILIO: string;
  INJILI: string;
}

export interface CommonOfSaintsEntry {
  jina: string;
  maelezo: string;
  SOMO_LA_KWANZA: string;
  WIMBO_WA_KATIKATI: string;
  SOMO_LA_PILI?: string | null;
  SHANGILIO: string;
  INJILI: string;
  machaguo_mengine?: CommonAlternative[];
}

export interface DatasetMetadata {
  toleo: string;
  tarehe_ya_sasisho: string;
  maboresho: string[];
}

export interface SaintEntry {
  tarehe: string;
  jina: string;
  daraja: 'Sikukuu Kuu' | 'Sikukuu' | 'Kumbukumbu' | 'Kumbukumbu ya Hiari' | string;
  rangi: LiturgicalColorKey | string;
  common_key?: string;
  wasifu: string;
}

export interface PrefaceEntry {
  kipindi: string;
  kipande: string;
  prefasi: string;
  tukio: string;
}

export interface PrecedenceEntry {
  ngazi: number;
  daraja: string;
  maelezo: string;
}

export interface LiturgicalConfig {
  keepThursdaySolemnities: boolean; // false = Ascension & Corpus Christi transferred to Sunday
  fixedEpiphanyJan6: boolean;       // false = Epiphany on Sunday in Jan 2–8
}

export interface TransferredSolemnity {
  key: string;
  title: string;
  nominalDate: Date;
  actualDate: Date;
  reason: string;
  color: LiturgicalColorKey;
  ngazi: number;
}

export interface LiturgicalAnchors {
  year: number;
  epiphany: Date;
  baptismOfLord: Date;
  ashWednesday: Date;
  palmSunday: Date;
  holyThursday: Date;
  goodFriday: Date;
  easterVigil: Date;
  easterSunday: Date;
  ascension: Date;
  pentecost: Date;
  maryMotherOfChurch: Date;
  trinitySunday: Date;
  corpusChristi: Date;
  sacredHeart: Date;
  immaculateHeart: Date;
  firstSundayAdvent: Date;
  christTheKing: Date;
  holyFamily: Date;
  secondSundayAfterChristmas: Date | null;
  transferredFeasts: TransferredSolemnity[];
}

export interface ReadingVariant {
  id: string;
  label: string;
  subtitle?: string;
  reading: ReadingLeaf;
  vigilOTReadings?: VigilOTReading[];
}

export interface ResolvedLiturgicalDay {
  date: Date;
  dateKey: string;          // YYYY-MM-DD
  swahiliDate: string;      // e.g. "Agosti 15"
  season: SeasonKey;
  seasonLabel: string;      // e.g. "Muda wa Kawaida"
  title: string;            // Primary liturgical celebration name
  subtitle?: string;        // Secondary label (e.g. week info or dual celebration)
  periodKey: string;
  entryKey: string;
  liturgicalYear: number;
  sundayCycle: SundayCycle;
  weekdayCycle: WeekdayCycle;
  activeCycleLabel: string; // e.g. "Mwaka A" or "Mzunguko II"
  isSunday: boolean;
  color: LiturgicalColorKey;
  colorLabel: string;
  colorMeaning: string;
  rankNgazi: number;
  rankLabel: string;
  rankNote: string;
  reading: ReadingLeaf | null;
  variants?: ReadingVariant[]; // e.g. Christmas 4 Masses, Assumption Vigil/Day, Pentecost Vigil/Day, Chrism Mass
  vigilOTReadings?: VigilOTReading[];
  saint: SaintEntry | null;
  saintOverridesWeekday: boolean;
  saintIsOptional: boolean;
  commonReading?: CommonOfSaintsEntry | null;
  fixedFeastKey?: string;
  preface: PrefaceEntry | null;
  isSpecialRoseDay?: boolean;
  notes?: string[];
}

export interface LectionaryDataset {
  metadata_toleo?: DatasetMetadata;
  majilio: Record<string, any>;
  noeli: Record<string, any>;
  kwaresima: Record<string, any>;
  pasaka: Record<string, any>;
  muda_wa_kawaida: Record<string, any>;
  sikukuu_maalum: Record<string, any>;
  misa_za_kawaida_za_watakatifu?: Record<string, CommonOfSaintsEntry>;
  rangi_za_liturujia: Record<string, string>;
  mizunguko_ya_miaka: {
    maelezo: string;
    mzunguko_wa_dominika: Record<string, SundayCycle>;
    mzunguko_wa_wiki: Record<string, WeekdayCycle>;
  };
  kalenda_ya_watakatifu: SaintEntry[];
  prefasi_za_liturujia: PrefaceEntry[];
  _maelezo_prefasi: string;
  daraja_precedence: PrecedenceEntry[];
}
