import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { COLOR_META, lectionary } from '../lib/liturgy';
import { runDataValidation } from '../lib/validate';

const KNOWN_GAPS = [
  'Mistari sita ya siku za wiki katika Muda wa Kawaida haina Shangilio maalum katika Kitabu cha Misa; imehifadhiwa kama "[hakuna mstari maalum]".',
  'Masomo 7 ya Agano la Kale ya Vigilia ya Pasaka yanapatikana katika muundo wa JSON pekee (na yanaonyeshwa moja kwa moja hapa).',
  'Orodha ya watakatifu ina takriban watakatifu 85 wa msingi wa Kalenda Kuu ya Kirumi — si kalenda kamili ya Misa.',
  'Tarehe za Kupaa kwa Bwana na Mwili na Damu ya Kristo (Alhamisi dhidi ya Jumapili) hutegemea jimbo; tumia Mipangilio ya Jimbo kubadilisha.',
  'Kumbukumbu za watakatifu hazina masomo yake maalum (Common of Saints); siku hizo huonyesha masomo ya siku ya wiki.',
  'Jedwali la Prefasi linatoa jina na tukio la sala pekee, si maandishi kamili yenye hakimiliki ya Kitabu cha Misa.',
  'Wasifu wa watakatifu ni muhtasari asilia wa kihistoria, si nukuu rasmi ya Roman Martyrology.',
];

export const ReferenceView: React.FC = () => {
  const report = useMemo(() => runDataValidation(), []);

  const years = useMemo(
    () =>
      Object.keys(lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika).sort(
        (a, b) => Number(a) - Number(b)
      ),
    []
  );

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(lectionary, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lectionary_swahili.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-12">
      {/* Header + Export */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E5E0D6]">
        <div>
          <div className="text-xs font-medium text-[#6B645B] tabular-nums">
            {report.leafCount} majani ya masomo · {report.saintCount} watakatifu ·{' '}
            {report.prefaceCount} prefasi · ngazi {report.precedenceCount}
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            Rejea ya Liturujia &amp; Uhakiki wa Data
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownloadJson}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FAF8F4] bg-[#1C1917] rounded-md hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Pakua JSON
        </button>
      </div>

      {/* 1. Precedence Table */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
          1. Jedwali la Kipaumbele (Precedence)
        </h2>
        <div className="bg-white border border-[#E5E0D6] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D6] text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B645B]">
                <th className="py-3 px-5 w-20">Ngazi</th>
                <th className="py-3 px-5">Daraja la Sherehe</th>
                <th className="py-3 px-5">Kanuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5] text-sm">
              {lectionary.daraja_precedence.map((row) => (
                <tr key={row.ngazi}>
                  <td className="py-3 px-5 font-mono text-xs tabular-nums font-medium text-[#1C1917]">
                    {row.ngazi}
                  </td>
                  <td className="py-3 px-5 font-medium text-[#1C1917]">{row.daraja}</td>
                  <td className="py-3 px-5 text-[#57534E]">{row.maelezo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Liturgical Colors */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
          2. Rangi za Liturujia
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(COLOR_META).map(([key, meta]) => (
            <div key={key} className="bg-white border border-[#E5E0D6] rounded-lg p-5">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-[3px] border border-black/15 shrink-0"
                  style={{ backgroundColor: meta.hex }}
                />
                <span className="font-serif text-xl font-semibold text-[#1C1917]">
                  {meta.label}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                {lectionary.rangi_za_liturujia[meta.meaningKey]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Year Cycles */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-2">
          3. Mizunguko ya Miaka (2024–2035)
        </h2>
        <p className="text-sm text-[#57534E] mb-4 max-w-3xl leading-relaxed">
          {lectionary.mizunguko_ya_miaka.maelezo}
        </p>
        <div className="bg-white border border-[#E5E0D6] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D6] text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B645B]">
                <th className="py-3 px-4">Mwaka</th>
                {years.map((y) => (
                  <th key={y} className="py-3 px-3 text-center font-mono tabular-nums">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5] text-sm font-mono tabular-nums">
              <tr>
                <td className="py-3 px-4 font-sans text-xs font-medium text-[#57534E] whitespace-nowrap">
                  Dominika (A/B/C)
                </td>
                {years.map((y) => (
                  <td key={y} className="py-3 px-3 text-center font-semibold text-[#1C1917]">
                    {lectionary.mizunguko_ya_miaka.mzunguko_wa_dominika[y]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-sans text-xs font-medium text-[#57534E] whitespace-nowrap">
                  Siku za Wiki (I/II)
                </td>
                {years.map((y) => (
                  <td key={y} className="py-3 px-3 text-center text-[#57534E]">
                    {lectionary.mizunguko_ya_miaka.mzunguko_wa_wiki[y]}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Prefaces */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-2">
          4. Prefasi za Liturujia
        </h2>
        <p className="text-sm text-[#57534E] mb-4 max-w-3xl leading-relaxed">
          {lectionary._maelezo_prefasi}
        </p>
        <div className="bg-white border border-[#E5E0D6] rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E0D6] text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B645B]">
                <th className="py-3 px-5">Kipindi</th>
                <th className="py-3 px-5">Prefasi</th>
                <th className="py-3 px-5">Tukio / Fumbo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5] text-sm">
              {lectionary.prefasi_za_liturujia.map((p, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-5 text-xs font-mono text-[#6B645B] capitalize whitespace-nowrap">
                    {p.kipindi.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3 px-5 font-medium text-[#1C1917]">{p.prefasi}</td>
                  <td className="py-3 px-5 text-[#57534E]">{p.tukio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Known Gaps */}
      <section>
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mb-3">
          5. Mapungufu Yanayojulikana Katika Data
        </h2>
        <ul className="bg-[#F3F0EA] border border-[#E5E0D6] rounded-lg divide-y divide-[#E5E0D6]">
          {KNOWN_GAPS.map((gap, i) => (
            <li key={i} className="px-6 py-3.5 text-sm text-[#44403C] leading-relaxed">
              <span className="font-mono text-xs tabular-nums text-[#78716C] mr-3">
                0{i + 1}.
              </span>
              {gap}
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Live Data Validation Report (ported from validate_data.py) */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
            6. Ripoti ya Uhakiki wa Data
          </h2>
          <div className="text-xs font-mono tabular-nums text-[#57534E]">
            {report.passCount} PASS · {report.warnCount} WARN · {report.failCount} FAIL
          </div>
        </div>
        <div className="bg-white border border-[#E5E0D6] rounded-lg divide-y divide-[#EFECE5]">
          {report.checks.map((c, idx) => (
            <div
              key={idx}
              className="px-5 py-3 flex flex-wrap items-baseline justify-between gap-3 text-sm"
            >
              <span className="text-[#1C1917]">{c.message}</span>
              <span
                className={`font-mono text-xs shrink-0 ${
                  c.level === 'PASS'
                    ? 'text-[#1F5C3B]'
                    : c.level === 'WARN'
                      ? 'text-[#92400E]'
                      : 'text-[#8C1D24]'
                }`}
              >
                {c.level} · {c.section}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
