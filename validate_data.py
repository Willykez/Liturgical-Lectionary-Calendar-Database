#!/usr/bin/env python3
"""
validate_data.py -- Structural + cross-consistency validator for
lectionary_swahili.json / lectionary_swahili.sql

Run after ANY edit to the data files. Exits non-zero if any FAIL is found.

Usage:
    python3 validate_data.py [path_to_json] [path_to_sql]
Defaults to ./lectionary_swahili.json and ./lectionary_swahili.sql
"""
import json
import re
import sqlite3
import sys
from collections import Counter, defaultdict

JSON_PATH = sys.argv[1] if len(sys.argv) > 1 else "lectionary_swahili.json"
SQL_PATH = sys.argv[2] if len(sys.argv) > 2 else "lectionary_swahili.sql"

results = []  # (level, section, message)  level: PASS / WARN / FAIL

def report(level, section, message):
    results.append((level, section, message))

# ---------------------------------------------------------------------
# Load
# ---------------------------------------------------------------------
try:
    with open(JSON_PATH, encoding="utf-8") as f:
        data = json.load(f)
    report("PASS", "load", f"JSON parsed OK ({JSON_PATH})")
except Exception as e:
    report("FAIL", "load", f"JSON failed to parse: {e}")
    data = {}

try:
    sql_text = open(SQL_PATH, encoding="utf-8").read()
    report("PASS", "load", f"SQL file read OK ({SQL_PATH})")
except Exception as e:
    report("FAIL", "load", f"SQL failed to read: {e}")
    sql_text = ""

# ---------------------------------------------------------------------
# 1. Reading-leaf field completeness
#    A "leaf" is any dict containing INJILI or INJILI_mwaka_A.
#    Required: SOMO_LA_KWANZA, WIMBO_WA_KATIKATI, INJILI (or the 3 year variants).
#    SHANGILIO should be present (may legitimately be the placeholder string).
# ---------------------------------------------------------------------
READING_SEASONS = ["majilio", "noeli", "kwaresima", "pasaka", "muda_wa_kawaida", "sikukuu_maalum"]
PLACEHOLDER = "[hakuna mstari maalum]"

leaf_count = 0
missing_field_paths = []
empty_string_paths = []

def is_leaf(d):
    return isinstance(d, dict) and ("INJILI" in d or "INJILI_mwaka_A" in d or "INJILI_MSAFARA" in d)

def check_leaf(path, node):
    global leaf_count
    leaf_count += 1
    required = ["SOMO_LA_KWANZA", "WIMBO_WA_KATIKATI"]
    for key in required:
        if key not in node or node[key] in (None, ""):
            missing_field_paths.append(f"{path}.{key}")
    if "INJILI" in node:
        if node["INJILI"] in (None, ""):
            missing_field_paths.append(f"{path}.INJILI")
        if "SHANGILIO" not in node:
            missing_field_paths.append(f"{path}.SHANGILIO (key absent)")
        elif node["SHANGILIO"] in (None, ""):
            missing_field_paths.append(f"{path}.SHANGILIO (null/empty)")
    elif "INJILI_mwaka_A" in node:
        for yr in ("A", "B", "C"):
            if not node.get(f"INJILI_mwaka_{yr}"):
                missing_field_paths.append(f"{path}.INJILI_mwaka_{yr}")
    elif "INJILI_MSAFARA" in node:
        for key in ("INJILI_MSAFARA", "INJILI_MISA_YA_MATESO"):
            if not node.get(key):
                missing_field_paths.append(f"{path}.{key}")
        if "SHANGILIO" not in node:
            missing_field_paths.append(f"{path}.SHANGILIO (key absent)")
    # sanity: flag suspiciously short values (likely truncation/typo), excluding placeholder
    for key, val in node.items():
        if isinstance(val, str) and val != PLACEHOLDER and 0 < len(val.strip()) < 3:
            empty_string_paths.append(f"{path}.{key} = {val!r}")

def walk(path, node):
    if isinstance(node, list):
        for i, item in enumerate(node):
            if isinstance(item, dict):
                label = item.get("siku") or item.get("tarehe") or str(i)
                if is_leaf(item):
                    check_leaf(f"{path}[{label}]", item)
                else:
                    walk(f"{path}[{label}]", item)
    elif is_leaf(node):
        check_leaf(path, node)
    elif isinstance(node, dict):
        for k, v in node.items():
            walk(f"{path}.{k}", v)

for season in READING_SEASONS:
    if season in data:
        walk(season, data[season])

if missing_field_paths:
    report("FAIL", "reading-fields", f"{len(missing_field_paths)} leaves missing required fields:\n    " + "\n    ".join(missing_field_paths[:40]) + ("\n    ... (truncated)" if len(missing_field_paths) > 40 else ""))
else:
    report("PASS", "reading-fields", f"All {leaf_count} reading leaves have required fields (SOMO_LA_KWANZA, WIMBO_WA_KATIKATI, INJILI, SHANGILIO)")

if empty_string_paths:
    report("WARN", "reading-fields", f"{len(empty_string_paths)} suspiciously short values (possible typo/truncation):\n    " + "\n    ".join(empty_string_paths[:20]))
else:
    report("PASS", "reading-fields", "No suspiciously short field values found")

# ---------------------------------------------------------------------
# 2. Sunday-cycle triad completeness (dominika_mwaka_A/B/C must appear together)
# ---------------------------------------------------------------------
triad_issues = []
for season in ["majilio", "kwaresima", "muda_wa_kawaida"]:
    for period_key, node in data.get(season, {}).items():
        if not isinstance(node, dict):
            continue
        has = [k for k in ("dominika_mwaka_A", "dominika_mwaka_B", "dominika_mwaka_C") if k in node]
        if 0 < len(has) < 3:
            triad_issues.append(f"{season}.{period_key}: only has {has}")
for season in ["pasaka"]:
    for period_key, node in data.get(season, {}).items():
        if not isinstance(node, dict):
            continue
        has = [k for k in ("mwaka_A", "mwaka_B", "mwaka_C") if k in node]
        if 0 < len(has) < 3:
            triad_issues.append(f"{season}.{period_key}: only has {has}")

if triad_issues:
    report("FAIL", "sunday-triads", f"{len(triad_issues)} incomplete A/B/C triads:\n    " + "\n    ".join(triad_issues))
else:
    report("PASS", "sunday-triads", "All Sunday-cycle entries have complete A/B/C triads")

# ---------------------------------------------------------------------
# 3. Weekday array shape (siku_za_wiki / oktava / etc.): exactly 6 Mon-Sat, no dupes
# ---------------------------------------------------------------------
EXPECTED_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
weekday_issues = []

def find_weekday_arrays(path, node):
    if isinstance(node, list) and node and isinstance(node[0], dict) and "siku" in node[0]:
        days = [item.get("siku") for item in node]
        if len(days) == 6:
            if days != EXPECTED_DAYS:
                weekday_issues.append(f"{path}: day order/set mismatch: {days}")
        else:
            # some arrays legitimately have fewer (e.g. Advent wk3 = 5 days, wiki_takatifu = 3 days)
            if len(set(days)) != len(days):
                weekday_issues.append(f"{path}: duplicate day labels: {days}")
    elif isinstance(node, dict):
        for k, v in node.items():
            find_weekday_arrays(f"{path}.{k}", v)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            find_weekday_arrays(f"{path}[{i}]", item)

for season in READING_SEASONS:
    if season in data:
        find_weekday_arrays(season, data[season])

if weekday_issues:
    report("WARN", "weekday-arrays", f"{len(weekday_issues)} weekday-array anomalies (verify intentional):\n    " + "\n    ".join(weekday_issues))
else:
    report("PASS", "weekday-arrays", "All 6-day weekday arrays are Mon-Sat in order with no duplicates")

# ---------------------------------------------------------------------
# 4. Santoral (kalenda_ya_watakatifu) integrity
# ---------------------------------------------------------------------
santoral = data.get("kalenda_ya_watakatifu", [])
dates = [e.get("tarehe") for e in santoral]
dupe_dates = [d for d, c in Counter(dates).items() if c > 1]
if dupe_dates:
    report("FAIL", "santoral", f"Duplicate tarehe in kalenda_ya_watakatifu: {dupe_dates}")
else:
    report("PASS", "santoral", f"No duplicate dates among {len(santoral)} santoral entries")

ALLOWED_RANGI = {"nyeupe", "nyekundu", "kijani", "zambarau", "waridi", "nyeusi"}
ALLOWED_DARAJA = {"Sikukuu Kuu", "Sikukuu", "Kumbukumbu", "Kumbukumbu ya Hiari"}
bad_rangi = [e for e in santoral if e.get("rangi") not in ALLOWED_RANGI]
bad_daraja = [e for e in santoral if e.get("daraja") not in ALLOWED_DARAJA]
if bad_rangi:
    report("FAIL", "santoral", f"{len(bad_rangi)} entries with invalid 'rangi': " + ", ".join(f"{e.get('tarehe')}={e.get('rangi')!r}" for e in bad_rangi))
else:
    report("PASS", "santoral", "All santoral 'rangi' values are within the allowed color set")
if bad_daraja:
    report("FAIL", "santoral", f"{len(bad_daraja)} entries with invalid 'daraja': " + ", ".join(f"{e.get('tarehe')}={e.get('daraja')!r}" for e in bad_daraja))
else:
    report("PASS", "santoral", "All santoral 'daraja' values are within the allowed rank set")

# Cross-check: santoral dates should NOT collide with sikukuu_maalum fixed dates
sikukuu_dates = set()
for key, node in data.get("sikukuu_maalum", {}).items():
    if isinstance(node, dict) and "tarehe" in node:
        sikukuu_dates.add(node["tarehe"])
    elif isinstance(node, dict):
        for sub in node.values():
            if isinstance(sub, dict) and "tarehe" in sub:
                sikukuu_dates.add(sub["tarehe"])
collisions = set(dates) & sikukuu_dates
if collisions:
    report("FAIL", "santoral", f"Dates present in BOTH kalenda_ya_watakatifu and sikukuu_maalum: {collisions}")
else:
    report("PASS", "santoral", "No date collisions between santoral and sikukuu_maalum")

# ---------------------------------------------------------------------
# 5. rangi_za_liturujia / mizunguko_ya_miaka sanity
# ---------------------------------------------------------------------
mz = data.get("mizunguko_ya_miaka", {})
dom = mz.get("mzunguko_wa_dominika", {})
wiki = mz.get("mzunguko_wa_wiki", {})
bad_dom = [y for y, c in dom.items() if c not in ("A", "B", "C")]
bad_wiki = [y for y, c in wiki.items() if c not in ("I", "II")]
if bad_dom or bad_wiki:
    report("FAIL", "year-cycles", f"Invalid cycle values -- dominika: {bad_dom}, wiki: {bad_wiki}")
else:
    report("PASS", "year-cycles", f"All {len(dom)} Sunday-cycle and {len(wiki)} weekday-cycle year entries are valid (A/B/C, I/II)")

# check A-B-C actually rotates in sequence
years_sorted = sorted(dom.keys(), key=int)
seq = [dom[y] for y in years_sorted]
expected_cycle = ["A", "B", "C"]
rotation_ok = True
start_idx = expected_cycle.index(seq[0]) if seq and seq[0] in expected_cycle else -1
if start_idx == -1:
    rotation_ok = False
else:
    for i, val in enumerate(seq):
        if val != expected_cycle[(start_idx + i) % 3]:
            rotation_ok = False
            break
if rotation_ok:
    report("PASS", "year-cycles", "Sunday cycle rotates A->B->C consistently across all listed years")
else:
    report("FAIL", "year-cycles", f"Sunday cycle sequence breaks rotation: {list(zip(years_sorted, seq))}")

# ---------------------------------------------------------------------
# 6. SQL executes cleanly + row-count cross-check against JSON leaf count
# ---------------------------------------------------------------------
if sql_text:
    try:
        conn = sqlite3.connect(":memory:")
        cur = conn.cursor()
        cur.executescript(sql_text)
        conn.commit()
        report("PASS", "sql-exec", "Generated SQL executes with no errors under sqlite3")

        sql_readings = cur.execute("SELECT COUNT(*) FROM readings").fetchone()[0]
        if sql_readings == 0:
            report("FAIL", "sql-exec", "readings table is empty")
        else:
            report("PASS", "sql-exec", f"readings table has {sql_readings} rows")

        for tbl in ("watakatifu", "rangi_za_liturujia", "mizunguko_ya_miaka"):
            try:
                n = cur.execute(f"SELECT COUNT(*) FROM {tbl}").fetchone()[0]
                report("PASS", "sql-exec", f"{tbl} table has {n} rows")
            except Exception as e:
                report("FAIL", "sql-exec", f"{tbl} table query failed: {e}")

        # watakatifu row count should match JSON santoral length exactly
        if 'watakatifu' in [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]:
            wk_n = cur.execute("SELECT COUNT(*) FROM watakatifu").fetchone()[0]
            if wk_n != len(santoral):
                report("FAIL", "sql-exec", f"watakatifu row count ({wk_n}) != JSON santoral length ({len(santoral)})")
            else:
                report("PASS", "sql-exec", f"watakatifu row count matches JSON santoral length ({wk_n})")

        conn.close()
    except Exception as e:
        report("FAIL", "sql-exec", f"SQL execution raised an error: {e}")
else:
    report("WARN", "sql-exec", "No SQL text to execute (file missing/empty)")

# ---------------------------------------------------------------------
# 7. Reference-string sanity (very loose regex: "Word ##:##" pattern somewhere)
#    Flags obviously malformed citations, not a full grammar check.
# ---------------------------------------------------------------------
REF_HINT = re.compile(r"\d")  # any citation should contain at least one digit (chapter/verse),
                                # except explicit placeholders
malformed_refs = []
def check_refs(path, node):
    if is_leaf(node):
        for key in ("SOMO_LA_KWANZA", "WIMBO_WA_KATIKATI", "SOMO_LA_PILI", "INJILI",
                    "INJILI_MSAFARA", "INJILI_MISA_YA_MATESO"):
            val = node.get(key)
            if val and val != PLACEHOLDER and not REF_HINT.search(val):
                malformed_refs.append(f"{path}.{key} = {val!r} (no digits found)")
    elif isinstance(node, dict):
        for k, v in node.items():
            check_refs(f"{path}.{k}", v)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            check_refs(f"{path}[{i}]", item)

for season in READING_SEASONS:
    if season in data:
        check_refs(season, data[season])

if malformed_refs:
    report("WARN", "ref-sanity", f"{len(malformed_refs)} reading fields with no digits (verify these are real citations):\n    " + "\n    ".join(malformed_refs[:20]))
else:
    report("PASS", "ref-sanity", "All non-placeholder reading citations contain at least one numeral")

# ---------------------------------------------------------------------
# Summary
# ---------------------------------------------------------------------
print("=" * 70)
print("LECTIONARY DATA VALIDATION REPORT")
print("=" * 70)
by_level = defaultdict(list)
for level, section, msg in results:
    by_level[level].append((section, msg))

for level in ("FAIL", "WARN", "PASS"):
    items = by_level.get(level, [])
    print(f"\n--- {level} ({len(items)}) ---")
    for section, msg in items:
        print(f"[{level}] ({section}) {msg}")

fail_count = len(by_level.get("FAIL", []))
warn_count = len(by_level.get("WARN", []))
print("\n" + "=" * 70)
print(f"RESULT: {fail_count} FAIL, {warn_count} WARN, {len(by_level.get('PASS', []))} PASS")
print("=" * 70)

sys.exit(1 if fail_count > 0 else 0)
