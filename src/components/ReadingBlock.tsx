import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ReadingLeaf, SundayCycle, VigilOTReading } from '../types/lectionary';

interface ReadingBlockProps {
  reading: ReadingLeaf;
  sundayCycle?: SundayCycle;
  vigilOTReadings?: VigilOTReading[];
  accentHex?: string;
}

interface ReadingRowProps {
  label: string;
  citation: string;
  note?: string;
  isPrimary?: boolean;
}

const ReadingRow: React.FC<ReadingRowProps> = ({ label, citation, note, isPrimary }) => {
  const isPlaceholder = citation === '[hakuna mstari maalum]';

  return (
    <div className="py-6 border-b border-[#E5E0D6] last:border-b-0">
      <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B645B] mb-2">
        {label}
      </div>
      <div
        className={`font-serif leading-snug ${
          isPlaceholder
            ? 'text-lg italic text-[#7C756C]'
            : isPrimary
              ? 'text-[28px] sm:text-[32px] font-semibold text-[#1C1917]'
              : 'text-[22px] sm:text-[26px] font-medium text-[#1C1917]'
        }`}
      >
        {isPlaceholder ? 'Hakuna mstari maalum wa Shangilio katika Kitabu cha Misa.' : citation}
      </div>
      {note && <p className="mt-2 text-sm text-[#6B645B] leading-relaxed">{note}</p>}
    </div>
  );
};

export const ReadingBlock: React.FC<ReadingBlockProps> = ({
  reading,
  sundayCycle = 'A',
  vigilOTReadings,
}) => {
  const [showAllVigilOT, setShowAllVigilOT] = useState(true);
  const [showPentecostAlt, setShowPentecostAlt] = useState<'primary' | 'B' | 'C'>('primary');

  const hasDualPalmGospel = Boolean(reading.INJILI_MSAFARA && reading.INJILI_MISA_YA_MATESO);
  const hasPentecostAlts = Boolean(
    reading.SOMO_LA_PILI_hiari_mwaka_B || reading.SOMO_LA_PILI_hiari_mwaka_C
  );

  // Determine effective 2nd reading and Gospel when Pentecost Year B/C alternate toggle is active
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
          reading[`INJILI_mwaka_${sundayCycle}` as keyof ReadingLeaf] as string | undefined;

  const acclamation =
    reading.SHANGILIO ||
    (reading[`SHANGILIO_mwaka_${sundayCycle}` as keyof ReadingLeaf] as string | undefined);

  return (
    <div className="bg-white border border-[#E5E0D6] rounded-lg px-6 sm:px-9 py-2">
      {/* Palm Sunday Procession Gospel rendered first, per liturgical order */}
      {hasDualPalmGospel && reading.INJILI_MSAFARA && (
        <ReadingRow
          label="Injili ya Msafara (Kabla ya Misa)"
          citation={reading.INJILI_MSAFARA}
          note="Husomwa wakati wa kubariki matawi na maandamano ya kuingia kanisani."
          isPrimary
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
                <div key={ot.namba} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                  <div className="sm:col-span-2 text-xs font-mono tabular-nums text-[#6B645B] pt-0.5">
                    Somo {ot.namba}
                  </div>
                  <div className="sm:col-span-10">
                    <div className="font-serif text-lg font-medium text-[#1C1917]">{ot.SOMO}</div>
                    <div className="text-sm text-[#6B645B] mt-0.5">Wimbo: {ot.WIMBO}</div>
                  </div>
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
      <ReadingRow label="Wimbo wa Katikati" citation={reading.WIMBO_WA_KATIKATI} />

      {/* Second Reading (Sundays & Solemnities) */}
      {secondReading && <ReadingRow label="Somo la Pili" citation={secondReading} />}

      {/* Gospel Acclamation */}
      {acclamation && <ReadingRow label="Shangilio la Injili" citation={acclamation} />}

      {/* Gospel / Passion Gospel */}
      {hasDualPalmGospel && reading.INJILI_MISA_YA_MATESO ? (
        <ReadingRow
          label="Injili ya Misa ya Mateso"
          citation={reading.INJILI_MISA_YA_MATESO}
          note="Masimulizi kamili ya Mateso ya Bwana wakati wa Liturujia ya Neno."
          isPrimary
        />
      ) : gospel ? (
        <ReadingRow label="Injili" citation={gospel} isPrimary />
      ) : null}
    </div>
  );
};
