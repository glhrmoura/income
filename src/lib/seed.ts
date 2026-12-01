declare global {
  var __INCOME_SEED__: Partial<Record<string, unknown>> | undefined;
}

export function readSeed<T>(key: string): T | null {
  return (globalThis.__INCOME_SEED__?.[key] as T | undefined) ?? null;
}
