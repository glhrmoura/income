import { useEffect, useState } from 'react';

const PREFIX = 'income:';
const keys = new Map<string, number>();

function read(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function importSharedValues(): void {
  const params = new URLSearchParams(window.location.search);
  if ([...params.keys()].length === 0) return;
  for (const [key, raw] of params) {
    const value = Number(raw);
    if (!/^[a-zA-Z]+$/.test(key) || raw === '' || !Number.isFinite(value)) continue;
    try {
      localStorage.setItem(PREFIX + key, String(value));
    } catch {
      break;
    }
  }
  window.history.replaceState(null, '', window.location.pathname + window.location.hash);
}

export function persistedValues(): [string, number][] {
  return [...keys.entries()];
}

export function usePersistentNumber(key: string, fallback: number) {
  const [value, setValue] = useState(() => read(key, fallback));

  useEffect(() => {
    keys.set(key, value);
    try {
      localStorage.setItem(PREFIX + key, String(value));
    } catch {
      return;
    }
  }, [key, value]);

  return [value, setValue] as const;
}
