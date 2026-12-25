import { useEffect, useState } from 'react';

export interface BibleVerseItem {
  b: string; // book name
  c: number; // chapter
  v: number; // verse
  t: string; // clean Swahili text
}

export interface VerseEntry {
  s: 'SUV' | 'WEB' | 'DEUTERO';
  v: BibleVerseItem[];
  d?: string;    // deuterocanonical book name if missing from 66-book SUV
  note?: string; // versification / translation note
}

export type VerseBank = Record<string, VerseEntry>;

let cachedBank: VerseBank | null = null;
let loadPromise: Promise<VerseBank> | null = null;

export function loadVerseBank(): Promise<VerseBank> {
  if (cachedBank) return Promise.resolve(cachedBank);
  if (!loadPromise) {
    loadPromise = fetch('/data/verses_suv.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<VerseBank>;
      })
      .then((data) => {
        cachedBank = data;
        return data;
      })
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
  }
  return loadPromise;
}

export function useVerseBank(): { bank: VerseBank | null; loading: boolean; error: string | null } {
  const [bank, setBank] = useState<VerseBank | null>(cachedBank);
  const [loading, setLoading] = useState<boolean>(!cachedBank);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedBank) {
      setBank(cachedBank);
      setLoading(false);
      return;
    }
    let active = true;
    loadVerseBank()
      .then((data) => {
        if (active) {
          setBank(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Imeshindwa kupakia mistari ya Biblia.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { bank, loading, error };
}

export function getVerseEntry(bank: VerseBank | null, ref: string | undefined | null): VerseEntry | null {
  if (!bank || !ref) return null;
  const trimmed = ref.trim();
  if (!trimmed || trimmed.startsWith('[')) return null;
  return bank[trimmed] || null;
}

export function formatVersesPlainText(entry: VerseEntry | null): string {
  if (!entry || !entry.v || entry.v.length === 0) return '';
  return entry.v.map((item) => `${item.v} ${item.t}`).join(' ');
}

export function getVerseBankStats(bank: VerseBank | null) {
  if (!bank) return { totalRefs: 0, matchedRefs: 0, suvRefs: 0, webRefs: 0, totalVerses: 0 };
  const entries = Object.values(bank);
  let matchedRefs = 0;
  let suvRefs = 0;
  let webRefs = 0;
  let totalVerses = 0;
  for (const e of entries) {
    if (e.v.length > 0) {
      matchedRefs++;
      totalVerses += e.v.length;
      if (e.s === 'SUV') suvRefs++;
      else if (e.s === 'WEB') webRefs++;
    }
  }
  return { totalRefs: entries.length, matchedRefs, suvRefs, webRefs, totalVerses };
}
