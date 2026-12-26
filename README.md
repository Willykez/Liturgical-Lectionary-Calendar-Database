# Kalenda ya Liturujia — Swahili Catholic Lectionary & Database (v2.2.0)

Source of truth: `src/data/lectionary_swahili.json` (nested Swahili Catholic lectionary, **v2.2.0**, updated **2026-12-26**) paired with `public/data/verses_suv.json` (inline Scripture verse bank).

---

## 1. Current Dataset Inventory (v2.2.0)

| Component | Current Count / Details |
|---|---|
| Reading records (indexed) | **725** (incl. **32** entries carrying verified Entrance Antiphons `WIMBO_WA_MWANZO`) |
| Easter Vigil OT readings | **7** readings + Psalms (`pasaka.juma_kuu_takatifu.vigilia_ya_pasaka.masomo_ya_agano_la_kale`) |
| Saints (`kalenda_ya_watakatifu`) | **100** chronologically sorted saints with `common_key` and original Swahili biographies |
| Commons of Saints (`misa_za_kawaida_za_watakatifu`) | **8** Commons with alternate reading choices |
| Solemnities (`sikukuu_kuu`) | **17** Roman Rite Solemnities with GNLYC §§59–60 transfer logic |
| Liturgical Prefaces (`prefasi_za_liturujia`) | **18** Preface title & occasion entries (no copyrighted prayer text) |
| Year Cycles (`mizunguko_ya_miaka`) | **31 years (2020–2050)** — Sunday A/B/C & Weekday I/II |
| Scripture Verse Bank (`public/data/verses_suv.json`) | **2,057** unique reference keys (**1,987 SUV + 70 WEB**), **14,901** verses, **0** empty entries |
| Unmatched entries in JSON | **13** non-scriptural rubrics/chants (O-Antiphons, Sequences, Te Deum, triple Alleluia, Vigil note, `[hakuna mstari maalum]`) |

> **Archive note:** The older standalone `bible_swahili.sqlite` (18.5 MB, 66 books, 33,696 text rows, legacy Bible-app schema with bookmarks/reading plans) is **not** part of this web repository and contains no lectionary tables. Use the in-app **Rejea** exports or `src/lib/missale.ts` to generate clean SQLite/Room databases from `lectionary_swahili.json` and `verses_suv.json`.

---

## 2. JSON Top-Level Structure (`src/data/lectionary_swahili.json`)

```text
metadata_toleo                  -> { toleo: "2.2.0", tarehe_ya_sasisho: "2026-12-26", maboresho: [...] }
majilio                         -> Advent: wiki_01..wiki_03 {dominika_mwaka_A/B/C, siku_za_wiki[]}, desemba_17_hadi_24[]
noeli                           -> Christmas: usiku_wa_krismasi_vigilia, usiku_wa_manane, alfajiri, mchana,
                                   familia_takatifu, maria_mama_wa_mungu, epifania, ubatizo_wa_bwana,
                                   oktava[], baada_ya_epifania[], dominika_ya_pili_baada_ya_noeli
kwaresima                       -> Lent: jumatano_ya_majivu, baada_ya_majivu[], wiki_01..wiki_05,
                                   dominika_ya_matawi (INJILI_MSAFARA + INJILI_MISA_YA_MATESO),
                                   wiki_takatifu[], misa_ya_krisma
pasaka                          -> Easter: juma_kuu_takatifu (incl. vigilia_ya_pasaka.masomo_ya_agano_la_kale),
                                   dominika_ya_ufufuo, oktava[], wiki_02..wiki_07, kupaa_kwa_bwana,
                                   pentekoste (vigilia + siku + alternates), mama_wa_kanisa,
                                   moyo_safi_wa_bikira_maria, utatu_mtakatifu,
                                   fungu_takatifu_la_mwili_na_damu_ya_kristo, moyo_mtakatifu_wa_yesu
muda_wa_kawaida                 -> Ordinary Time: wiki_01..wiki_34 (Sunday A/B/C + Weekday I/II)
sikukuu_maalum                  -> Fixed-date solemnities/feasts (with tarehe and year-split Gospels)
misa_za_kawaida_za_watakatifu   -> 8 Common of Saints collections + alternate choices
kalenda_ya_watakatifu           -> 100 saints: { tarehe, jina, daraja, rangi, common_key, wasifu }
rangi_za_liturujia              -> Liturgical color reference meanings
mizunguko_ya_miaka              -> 2020–2050 Sunday (A/B/C) & Weekday (I/II) cycle lookup
prefasi_za_liturujia            -> 18 Preface name/occasion records
daraja_precedence               -> Data-driven rank table (ngazi 1 = highest ... 9 = lowest)
```

Reading leaves support: `WIMBO_WA_MWANZO` (optional Entrance Antiphon), `SOMO_LA_KWANZA`, `WIMBO_WA_KATIKATI`, `KIITIKIO_WIMBO` (optional refrain), `SOMO_LA_PILI` (nullable), `SHANGILIO`, `INJILI` (or `INJILI_mwaka_A/B/C` / `INJILI_MSAFARA` + `INJILI_MISA_YA_MATESO`).

---

## 3. Scripture Coverage & Deuterocanonical Notes

- **Coverage**: **2,057 / 2,057** real Scripture references in `lectionary_swahili.json` (including all 7 Easter Vigil OT readings and all 16 `WIMBO_WA_MWANZO` Entrance Antiphons) resolve to real text in `public/data/verses_suv.json`.
- **Catholic versification**: **62 Psalms** plus OT shifts (`Hosea 14`, `Malaki 3:19–24`, `Yoeli 3–4`, `Danieli 3:14–20, 91–92, 95 -> SUV 3:14–20, 24–25, 28`) are realigned to Catholic Lectionary numbering over SUV text.
- **Deuterocanonical passages**: **70** entries come from the public-domain **World English Bible (WEB)** covering `Tobiti`, `1 Wamakabayo`, `2 Wamakabayo`, `Hekima`, `Yoshua bin Sira`, `Baruku`, `Esta C`, `Danieli 3`, and `Danieli 13`.
- **Alias normalization for Room/SQLite**: In `src/lib/missale.ts`, the book aliases `Sira` and `Siraki` are normalized to canonical **`Yoshua bin Sira`** so migrated Android databases do not create duplicate Sirach rows.
- **Official Swahili 73-book Catholic Bibles**: `BHND`, `SRUVDC`, and `SCLDC10` are **copyrighted** by the Bible Society of Tanzania (BST) and Bible Society of Kenya (BSK) in cooperation with TEC/AMECEA. Request digital licensing via **Digital Bible Library** (`library.bible` / `tools.bible`), **BST/BSK**, or **TEC** (`tec.or.tz`).

---

## 4. Liturgical Engine & Tanzania Configuration Audit

Reference implementation: `src/lib/liturgy.ts` (Gregorian Easter Computus, season boundaries, Sunday/Weekday cycles, fixed/movable feasts, GNLYC §§59–60 Solemnity transfers for St. Joseph / Annunciation / Immaculate Conception, universal Marian Memorials, data-driven precedence, saint lookup, Common of Saints fallback, and Preface matching).

### Important Configuration Default Note
```ts
const defaultConfig: LiturgicalConfig = {
  keepThursdaySolemnities: false, // Ascension & Corpus Christi transferred to Sunday
  fixedEpiphanyJan6: false,       // Epiphany on Sunday between Jan 2–8
};
```
**Do not hard-code these assumptions for Tanzania.** Confirm the exact Ascension, Corpus Christi, and Epiphany observance decrees against the official **Tanzania Episcopal Conference (TEC)** *Ordo* and local diocesan norms, then expose them as configurable diocesan settings in MISSALE.

---

## 5. MISSALE Android (Room / SQLite) Migration Architecture

This repo includes a repeatable client-side migration exporter (`src/lib/missale.ts`, accessible inside the **Rejea** tab):

| Export File | Target Android DB | Normalized Tables |
|---|---|---|
| `missale_audit_report.json` | Audit manifest | Full inventory, 100% Scripture coverage, 13 non-scriptural entries, alias map, Tanzania warning |
| `missale_core.sql` | `missale_core.db` | `seasons`, `reading_assignments`, `easter_vigil_readings`, `solemnities`, `year_cycles`, `precedence_rules`, `liturgical_colors` |
| `missale_scripture.sql` | `missale_scripture.db` | `bible_books` (with `is_deuterocanon`), `scripture_refs`, `scripture_verses` |
| `missale_content.sql` | `missale_content.db` | `saints`, `commons_of_saints`, `common_alternates`, `liturgical_prefaces` |
| *(Android-only)* | `missale_user.db` | `bookmarks`, `notes`, `intentions` |

For offline Android usage, replace `fetch('/data/verses_suv.json')` in `src/lib/verses.ts` with local Room DAO queries against `missale_scripture.db`.

---

## 6. Web Application Modules

- `src/lib/liturgy.ts` — Liturgical resolver & 17-Solemnity calendar generator (reference port for Kotlin)
- `src/lib/validate.ts` — Live dataset integrity checker (`12 PASS, 0 WARN, 0 FAIL`)
- `src/lib/verses.ts` — Verse bank loader, Swahili abbreviation formatter, WhatsApp/parish bulletin formatter
- `src/lib/export.ts` — General JSON / SQLite / CSV exports (incl. `SQLite + Mistari` and `CSV (Mistari)`)
- `src/lib/missale.ts` — Normalized MISSALE Room SQL migration generator & audit manifest builder
- `src/components/ReferenceView.tsx` — Live validation report, exports, verified Catholic Bible sources, and MISSALE audit/migration downloads

---

## 7. Data Provenance

- Merged originally on 2026-08-22 (adding Palm Sunday dual Gospels, 2nd Sunday after Christmas, Pentecost alternates, and fixing St. Agatha to **Februari 5**).
- Upgraded to **v2.0.0** (8 Commons of Saints, 100 saints, 2020–2050 cycles, live validator, exports).
- Upgraded to **v2.1.0** (Catholic versification shifts, universal Marian Memorials, GNLYC §§59–60 Solemnity transfers, 17 Solemnities view).
- Upgraded to **v2.2.0** (16 Roman Missal Entrance Antiphons `WIMBO_WA_MWANZO`, full-text verse search, verified Catholic Bible source directory, updated README, and MISSALE Android Room audit & migration exports).
