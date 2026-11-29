import { persistedValues } from '@/lib/usePersistentNumber';

export function buildShareUrl(): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  for (const [key, value] of persistedValues()) url.searchParams.set(key, String(value));
  return url.toString();
}

export async function shareSimulation(): Promise<'shared' | 'copied' | 'failed'> {
  const url = buildShareUrl();
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'Renda Sustentável', url });
      return 'shared';
    } catch {
      return 'failed';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
