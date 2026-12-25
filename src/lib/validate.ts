import { lectionary } from './liturgy';

export interface ValidationCheck {
  level: 'PASS' | 'WARN' | 'FAIL';
  section: string;
  message: string;
}

export interface ValidationReport {
  checks: ValidationCheck[];
  passCount: number;
  warnCount: number;
  failCount: number;
  leafCount: number;
  saintCount: number;
  prefaceCount: number;
  precedenceCount: number;
}

const READING_SEASONS = [
  'majilio',
  'noeli',
  'kwaresima',
  'pasaka',
  'muda_wa_kawaida',
  'sikukuu_maalum',
] as const;

const PLACEHOLDER = '[hakuna mstari maalum]';

function isLeaf(d: any): boolean {
  return (
    d &&
    typeof d === 'object' &&
    !Array.isArray(d) &&
    ('INJILI' in d || 'INJILI_mwaka_A' in d || 'INJILI_MSAFARA' in d)
  );
}

// TypeScript port of validate_data.py for live client-side integrity verification
export function runDataValidation(): ValidationReport {
  const checks: ValidationCheck[] = [];
  const report = (level: ValidationCheck['level'], section: string, message: string) => {
    checks.push({ level, section, message });
  };

  const data: any = lectionary;
  report('PASS', 'data-load', 'JSON lectionary_swahili.json ilipakiwa na kusomwa bila hitilafu');

  // 1. Reading-leaf completeness
  let leafCount = 0;
  const missingFields: string[] = [];
  const shortValues: string[] = [];

  const checkLeaf = (path: string, node: any) => {
    leafCount += 1;
    for (const key of ['SOMO_LA_KWANZA', 'WIMBO_WA_KATIKATI']) {
      if (!(key in node) || node[key] == null || node[key] === '') {
        missingFields.push(`${path}.${key}`);
      }
    }
    if ('INJILI' in node) {
      if (!node.INJILI) missingFields.push(`${path}.INJILI`);
      if (!('SHANGILIO' in node) || !node.SHANGILIO) missingFields.push(`${path}.SHANGILIO`);
    } else if ('INJILI_mwaka_A' in node) {
      for (const yr of ['A', 'B', 'C']) {
        if (!node[`INJILI_mwaka_${yr}`]) missingFields.push(`${path}.INJILI_mwaka_${yr}`);
      }
    } else if ('INJILI_MSAFARA' in node) {
      for (const k of ['INJILI_MSAFARA', 'INJILI_MISA_YA_MATESO']) {
        if (!node[k]) missingFields.push(`${path}.${k}`);
      }
      if (!('SHANGILIO' in node)) missingFields.push(`${path}.SHANGILIO`);
    }
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string' && v !== PLACEHOLDER && v.trim().length > 0 && v.trim().length < 3) {
        shortValues.push(`${path}.${k} = ${JSON.stringify(v)}`);
      }
    }
  };

  const walk = (path: string, node: any) => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => {
        if (item && typeof item === 'object') {
          const lbl = item.siku || item.tarehe || String(i);
          if (isLeaf(item)) checkLeaf(`${path}[${lbl}]`, item);
          else walk(`${path}[${lbl}]`, item);
        }
      });
    } else if (isLeaf(node)) {
      checkLeaf(path, node);
    } else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        walk(`${path}.${k}`, v);
      }
    }
  };

  for (const s of READING_SEASONS) {
    if (data[s]) walk(s, data[s]);
  }

  if (missingFields.length > 0) {
    report('FAIL', 'reading-fields', `Majani ${missingFields.length} yanakosa nyuga za lazima`);
  } else {
    report('PASS', 'reading-fields', `Majani yote ${leafCount} ya masomo yana nyuga zote za lazima`);
  }

  if (shortValues.length > 0) {
    report('WARN', 'reading-fields', `Thamani ${shortValues.length} fupi sana zimegunduliwa`);
  } else {
    report('PASS', 'reading-fields', 'Hakuna thamani fupi kupita kiasi zilizogunduliwa');
  }

  // 2. Sunday triad completeness
  const triadIssues: string[] = [];
  for (const s of ['majilio', 'kwaresima', 'muda_wa_kawaida']) {
    for (const [pk, node] of Object.entries(data[s] || {})) {
      if (!node || typeof node !== 'object' || Array.isArray(node)) continue;
      const keys = Object.keys(node);
      const has = ['dominika_mwaka_A', 'dominika_mwaka_B', 'dominika_mwaka_C'].filter((k) =>
        keys.includes(k)
      );
      if (has.length > 0 && has.length < 3) triadIssues.push(`${s}.${pk}`);
    }
  }
  for (const [pk, node] of Object.entries(data.pasaka || {})) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) continue;
    const keys = Object.keys(node);
    const has = ['mwaka_A', 'mwaka_B', 'mwaka_C'].filter((k) => keys.includes(k));
    if (has.length > 0 && has.length < 3) triadIssues.push(`pasaka.${pk}`);
  }
  if (triadIssues.length > 0) {
    report('FAIL', 'sunday-triads', `Miaka isiyokamilika (A/B/C): ${triadIssues.join(', ')}`);
  } else {
    report('PASS', 'sunday-triads', 'Maudhui yote ya Jumapili yana mizunguko kamili ya Mwaka A, B na C');
  }

  // 3. Weekday arrays Mon-Sat
  const expectedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const wdIssues: string[] = [];
  const checkWeekdays = (path: string, node: any) => {
    if (Array.isArray(node) && node.length > 0 && node[0]?.siku) {
      const days = node.map((x: any) => x.siku);
      if (days.length === 6 && days.some((d: string, i: number) => d !== expectedDays[i])) {
        wdIssues.push(path);
      } else if (new Set(days).size !== days.length) {
        wdIssues.push(`${path} (nakala)`);
      }
    } else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) checkWeekdays(`${path}.${k}`, v);
    }
  };
  for (const s of READING_SEASONS) checkWeekdays(s, data[s]);
  if (wdIssues.length > 0) {
    report('WARN', 'weekday-arrays', `Kasoro kwenye safu za siku za wiki: ${wdIssues.join(', ')}`);
  } else {
    report('PASS', 'weekday-arrays', 'Safu zote za siku za wiki (Mon–Sat) ziko katika mpangilio sahihi');
  }

  // 4. Santoral integrity
  const santoral = lectionary.kalenda_ya_watakatifu;
  const seenDates = new Set<string>();
  const dupeDates: string[] = [];
  const allowedColors = new Set(['nyeupe', 'nyekundu', 'kijani', 'zambarau', 'waridi', 'nyeusi']);
  const allowedRanks = new Set(['Sikukuu Kuu', 'Sikukuu', 'Kumbukumbu', 'Kumbukumbu ya Hiari']);
  const badColor: string[] = [];
  const badRank: string[] = [];

  for (const s of santoral) {
    if (seenDates.has(s.tarehe)) dupeDates.push(s.tarehe);
    seenDates.add(s.tarehe);
    if (!allowedColors.has(s.rangi)) badColor.push(s.tarehe);
    if (!allowedRanks.has(s.daraja)) badRank.push(s.tarehe);
  }

  report(
    dupeDates.length ? 'FAIL' : 'PASS',
    'santoral',
    dupeDates.length
      ? `Tarehe zinazojirudia kwa watakatifu: ${dupeDates.join(', ')}`
      : `Hakuna tarehe zinazojirudia kati ya watakatifu ${santoral.length}`
  );
  report(
    badColor.length ? 'FAIL' : 'PASS',
    'santoral',
    badColor.length
      ? `Rangi zisizo sahihi: ${badColor.join(', ')}`
      : 'Rangi zote za watakatifu ziko katika seti sahihi ya liturujia'
  );
  report(
    badRank.length ? 'FAIL' : 'PASS',
    'santoral',
    badRank.length
      ? `Madaraja yasiyo sahihi: ${badRank.join(', ')}`
      : 'Madaraja yote ya watakatifu yanafuata viwango sahihi'
  );

  // Check collisions with sikukuu_maalum
  const feastDates = new Set<string>();
  for (const v of Object.values(data.sikukuu_maalum || {})) {
    if (v && typeof (v as any).tarehe === 'string') feastDates.add((v as any).tarehe);
  }
  const collisions = [...seenDates].filter((d) => feastDates.has(d));
  report(
    collisions.length ? 'FAIL' : 'PASS',
    'santoral',
    collisions.length
      ? `Mgongano wa tarehe na sikukuu_maalum: ${collisions.join(', ')}`
      : 'Hakuna mgongano wa tarehe kati ya watakatifu na sikukuu_maalum'
  );

  // 5. Year cycles rotation & weekday parity
  const dom = lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika;
  const wiki = lectionary.mizunguko_ya_miaka.mzunguko_wa_wiki;
  const years = Object.keys(dom).sort((a, b) => Number(a) - Number(b));
  const cycleOrder = ['A', 'B', 'C'];
  const startIdx = cycleOrder.indexOf(dom[years[0]]);
  const rotationOk =
    startIdx !== -1 &&
    years.every((y, idx) => dom[y] === cycleOrder[(startIdx + idx) % 3]);
  const parityOk = years.every((y) => wiki[y] === (Number(y) % 2 === 1 ? 'I' : 'II'));
  report(
    rotationOk && parityOk ? 'PASS' : 'FAIL',
    'year-cycles',
    rotationOk && parityOk
      ? `Mizunguko ya Dominika na Wiki (${years[0]}–${years[years.length - 1]}) iko sahihi (A→B→C na I/II)`
      : 'Mzunguko wa miaka una hitilafu ya mfuatano'
  );

  // 6. Common of Saints integrity & saint foreign keys
  const commons = lectionary.misa_za_kawaida_za_watakatifu || {};
  const commonKeys = Object.keys(commons);
  const badCommons = commonKeys.filter((k) => {
    const c = commons[k];
    return !c?.SOMO_LA_KWANZA || !c?.WIMBO_WA_KATIKATI || !c?.SHANGILIO || !c?.INJILI;
  });
  report(
    commonKeys.length > 0 && badCommons.length === 0 ? 'PASS' : 'FAIL',
    'common-of-saints',
    commonKeys.length > 0 && badCommons.length === 0
      ? `Misa za Kawaida ${commonKeys.length} zote zimekamilika na nyuga zote za lazima`
      : `Tatizo kwenye misa_za_kawaida_za_watakatifu: ${badCommons.join(', ')}`
  );

  const orphanSaints = santoral.filter((s) => !s.common_key || !commons[s.common_key]);
  report(
    orphanSaints.length === 0 ? 'PASS' : 'FAIL',
    'common-of-saints',
    orphanSaints.length === 0
      ? `Watakatifu wote ${santoral.length} wameunganishwa na common_key sahihi`
      : `Watakatifu ${orphanSaints.length} hawana common_key sahihi`
  );

  return {
    checks,
    passCount: checks.filter((c) => c.level === 'PASS').length,
    warnCount: checks.filter((c) => c.level === 'WARN').length,
    failCount: checks.filter((c) => c.level === 'FAIL').length,
    leafCount,
    saintCount: santoral.length,
    prefaceCount: lectionary.prefasi_za_liturujia.length,
    precedenceCount: lectionary.daraja_precedence.length,
  };
}
