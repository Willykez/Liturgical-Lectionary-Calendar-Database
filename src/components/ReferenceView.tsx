import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  generateReadingsCsv,
  generateSaintsCsv,
  generateSqliteDump,
  triggerFileDownload,
} from '../lib/export';
import { COLOR_META, lectionary } from '../lib/liturgy';
import { runDataValidation } from '../lib/validate';
import { getVerseBankStats, useVerseBank } from '../lib/verses';
import {
  Button,
  LiturgicalSwatch,
  PageContainer,
  PageHeader,
  SectionLabel,
  Surface,
  TABLE_BODY_CLASS,
  TABLE_HEAD_ROW_CLASS,
} from './ui';

const KNOWN_GAPS = [
  'Mistari sita ya siku za wiki katika Muda wa Kawaida haina Shangilio maalum katika Kitabu cha Misa; imehifadhiwa kama "[hakuna mstari maalum]".',
  'Masomo 7 ya Agano la Kale ya Vigilia ya Pasaka yanapatikana katika muundo wa JSON pekee (na yanaonyeshwa moja kwa moja hapa).',
  'Orodha ya watakatifu ina watakatifu 100 wa msingi wa Kalenda Kuu ya Kirumi — si kalenda kamili ya Misa ya siku zote 365.',
  'Tarehe za Kupaa kwa Bwana na Mwili na Damu ya Kristo (Alhamisi dhidi ya Jumapili) hutegemea jimbo; tumia Mipangilio ya Jimbo kubadilisha.',
  'Jedwali la Prefasi linatoa jina na tukio la sala pekee, si maandishi kamili yenye hakimiliki ya Kitabu cha Misa.',
  'Wasifu wa watakatifu ni muhtasari asilia wa kihistoria, si nukuu rasmi ya Roman Martyrology.',
  'Namba za Zaburi 62 na vifungu kadhaa vya Agano la Kale (Hosea 14, Malaki 3:19–24, Yoeli 3–4, Danieli 3:91–95) zimepatanishwa na Leksionari ya Kikatoliki juu ya maandishi ya SUV; vitabu vya Deuterokanoniki vinatumia World English Bible (Public Domain).',
];

export const ReferenceView: React.FC = () => {
  const report = useMemo(() => runDataValidation(), []);
  const { bank: verseBank } = useVerseBank();
  const verseStats = useMemo(() => getVerseBankStats(verseBank), [verseBank]);

  const years = useMemo(
    () =>
      Object.keys(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika).sort(
        (a, b) => Number(a) - Number(b)
      ),
    []
  );

  const commons = useMemo(
    () => Object.entries(lectionary.misa_za_kawaida_za_watakatifu || {}),
    []
  );

  const yearRangeLabel = `${years[0]}–${years[years.length - 1]}`;

  return (
    <PageContainer className="space-y-12">
      <PageHeader
        kicker={
          <>
            Toleo {lectionary.metadata_toleo?.toleo || '2.1.0'} · {report.leafCount} majani ya
            masomo · {report.saintCount} watakatifu · {commons.length} Misa za Kawaida
            {verseStats.matchedRefs > 0
              ? ` · ${verseStats.matchedRefs.toLocaleString()}/${verseStats.totalRefs.toLocaleString()} nukuu (${verseStats.suvRefs.toLocaleString()} SUV + ${verseStats.webRefs} WEB = ${verseStats.totalVerses.toLocaleString()} mistari)`
              : ''}
          </>
        }
        title="Rejea ya Liturujia & Uhakiki wa Data"
        actions={
          <>
            <Button
              variant="primary"
              onClick={() =>
                triggerFileDownload(
                  JSON.stringify(lectionary, null, 2),
                  'lectionary_swahili_v2.json',
                  'application/json;charset=utf-8'
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              JSON
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                triggerFileDownload(
                  generateSqliteDump(),
                  'lectionary_swahili_v2.sql',
                  'application/sql;charset=utf-8'
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              SQLite (.sql)
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                triggerFileDownload(
                  generateReadingsCsv(),
                  'masomo_swahili_v2.csv',
                  'text/csv;charset=utf-8'
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              CSV (Masomo)
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                triggerFileDownload(
                  generateSaintsCsv(),
                  'watakatifu_swahili_v2.csv',
                  'text/csv;charset=utf-8'
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              CSV (Watakatifu)
            </Button>
            {verseBank && (
              <Button
                variant="secondary"
                onClick={() =>
                  triggerFileDownload(
                    JSON.stringify({ ...lectionary, mistari_suv: verseBank }),
                    'lectionary_swahili_na_mistari.json',
                    'application/json;charset=utf-8'
                  )
                }
              >
                <Download className="w-3.5 h-3.5" />
                JSON + Mistari
              </Button>
            )}
          </>
        }
      />

      {lectionary.metadata_toleo && (
        <Surface tone="muted" className="p-6">
          <SectionLabel>
            Maboresho ya Toleo {lectionary.metadata_toleo.toleo} (
            {lectionary.metadata_toleo.tarehe_ya_sasisho})
          </SectionLabel>
          <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-ink-body">
            {lectionary.metadata_toleo.maboresho.map((item, i) => (
              <li key={i} className="leading-relaxed">
                <span className="font-mono text-xs text-ink-subtle mr-2 tabular-nums">
                  0{i + 1}.
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Surface>
      )}

      {/* 1. Common of Saints */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-ink mb-3">
          1. Misa za Kawaida za Watakatifu ({commons.length})
        </h2>
        <Surface className="divide-y divide-hairline-soft overflow-hidden">
          {commons.map(([key, c]) => (
            <div key={key} className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4">
                <div className="font-mono text-[11px] text-ink-subtle">{key}</div>
                <div className="font-serif text-xl font-semibold text-ink mt-0.5">{c.jina}</div>
                <p className="mt-1 text-xs text-ink-muted leading-relaxed">{c.maelezo}</p>
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div>
                  <SectionLabel className="text-[10px]">Somo la Kwanza</SectionLabel>
                  <div className="font-serif text-[17px] text-ink mt-0.5">{c.SOMO_LA_KWANZA}</div>
                </div>
                <div>
                  <SectionLabel className="text-[10px]">Wimbo wa Katikati</SectionLabel>
                  <div className="font-serif text-[17px] text-ink mt-0.5">
                    {c.WIMBO_WA_KATIKATI}
                  </div>
                </div>
                <div>
                  <SectionLabel className="text-[10px]">Shangilio</SectionLabel>
                  <div className="font-serif text-[17px] text-ink mt-0.5">{c.SHANGILIO}</div>
                </div>
                <div>
                  <SectionLabel className="text-[10px]">Injili</SectionLabel>
                  <div className="font-serif text-[17px] font-medium text-ink mt-0.5">
                    {c.INJILI}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Surface>
      </section>

      {/* 2. Precedence Table */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-ink mb-3">
          2. Jedwali la Kipaumbele (Precedence)
        </h2>
        <Surface className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={TABLE_HEAD_ROW_CLASS}>
                <th className="py-3 px-5 w-20">Ngazi</th>
                <th className="py-3 px-5">Daraja la Sherehe</th>
                <th className="py-3 px-5">Kanuni</th>
              </tr>
            </thead>
            <tbody className={TABLE_BODY_CLASS}>
              {lectionary.daraja_precedence.map((row) => (
                <tr key={row.ngazi}>
                  <td className="py-3 px-5 font-mono text-xs tabular-nums font-medium text-ink">
                    {row.ngazi}
                  </td>
                  <td className="py-3 px-5 font-medium text-ink">{row.daraja}</td>
                  <td className="py-3 px-5 text-ink-tertiary">{row.maelezo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Surface>
      </section>

      {/* 3. Liturgical Colors */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-ink mb-3">
          3. Rangi za Liturujia
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(COLOR_META).map(([key, meta]) => (
            <Surface key={key} className="p-5">
              <div className="flex items-center gap-2.5">
                <LiturgicalSwatch color={key} size="lg" />
                <span className="font-serif text-xl font-semibold text-ink">{meta.label}</span>
              </div>
              <p className="mt-2 text-sm text-ink-tertiary leading-relaxed">
                {lectionary.rangi_za_liturujia[meta.meaningKey]}
              </p>
            </Surface>
          ))}
        </div>
      </section>

      {/* 4. Year Cycles (2020-2050) */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-ink mb-2">
          4. Mizunguko ya Miaka ({yearRangeLabel})
        </h2>
        <p className="text-sm text-ink-tertiary mb-4 max-w-3xl leading-relaxed">
          {lectionary.mizunguko_ya_miaka.maelezo}
        </p>
        <Surface className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={TABLE_HEAD_ROW_CLASS}>
                <th className="py-3 px-4 sticky left-0 bg-surface-subtle">Mwaka</th>
                {years.map((y) => (
                  <th
                    key={y}
                    className="py-3 px-3 text-center font-mono tabular-nums whitespace-nowrap"
                  >
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-soft text-sm font-mono tabular-nums">
              <tr>
                <td className="py-3 px-4 sticky left-0 bg-surface font-sans text-xs font-medium text-ink-tertiary whitespace-nowrap">
                  Dominika (A/B/C)
                </td>
                {years.map((y) => (
                  <td key={y} className="py-3 px-3 text-center font-semibold text-ink">
                    {lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika[y]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 sticky left-0 bg-surface font-sans text-xs font-medium text-ink-tertiary whitespace-nowrap">
                  Siku za Wiki (I/II)
                </td>
                {years.map((y) => (
                  <td key={y} className="py-3 px-3 text-center text-ink-tertiary">
                    {lectionary.mizunguko_ya_miaka.mzunguko_wa_wiki[y]}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Surface>
      </section>

      {/* 5. Prefaces */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-ink mb-2">
          5. Prefasi za Liturujia
        </h2>
        <p className="text-sm text-ink-tertiary mb-4 max-w-3xl leading-relaxed">
          {lectionary._maelezo_prefasi}
        </p>
        <Surface className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={TABLE_HEAD_ROW_CLASS}>
                <th className="py-3 px-5">Kipindi</th>
                <th className="py-3 px-5">Prefasi</th>
                <th className="py-3 px-5">Tukio / Fumbo</th>
              </tr>
            </thead>
            <tbody className={TABLE_BODY_CLASS}>
              {lectionary.prefasi_za_liturujia.map((p, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-5 text-xs font-mono text-ink-muted capitalize whitespace-nowrap">
                    {p.kipindi.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3 px-5 font-medium text-ink">{p.prefasi}</td>
                  <td className="py-3 px-5 text-ink-tertiary">{p.tukio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Surface>
      </section>

      {/* 6. Known Gaps */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-ink mb-3">
          6. Mapungufu Yanayojulikana Katika Data
        </h2>
        <Surface tone="muted" className="divide-y divide-hairline overflow-hidden">
          {KNOWN_GAPS.map((gap, i) => (
            <div key={i} className="px-6 py-3.5 text-sm text-ink-secondary leading-relaxed">
              <span className="font-mono text-xs tabular-nums text-ink-subtle mr-3">
                0{i + 1}.
              </span>
              {gap}
            </div>
          ))}
        </Surface>
      </section>

      {/* 7. Live Data Validation Report */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            7. Ripoti ya Uhakiki wa Data
          </h2>
          <div className="text-xs font-mono tabular-nums text-ink-tertiary">
            {report.passCount} PASS · {report.warnCount} WARN · {report.failCount} FAIL
          </div>
        </div>
        <Surface className="divide-y divide-hairline-soft overflow-hidden">
          {report.checks.map((c, idx) => (
            <div
              key={idx}
              className="px-5 py-3 flex flex-wrap items-baseline justify-between gap-3 text-sm"
            >
              <span className="text-ink">{c.message}</span>
              <span
                className={`font-mono text-xs shrink-0 ${
                  c.level === 'PASS'
                    ? 'text-accent-forest'
                    : c.level === 'WARN'
                      ? 'text-accent-amber'
                      : 'text-accent-crimson'
                }`}
              >
                {c.level} · {c.section}
              </span>
            </div>
          ))}
        </Surface>
      </section>
    </PageContainer>
  );
};
