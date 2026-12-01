import { persistedValues } from '@/lib/usePersistentNumber';

export function buildShareUrl(): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  for (const [key, value] of persistedValues()) url.searchParams.set(key, String(value));
  return url.toString();
}

function copyWithSelection(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithSelection(text);
  }
}

export async function shareSimulation(): Promise<'shared' | 'copied' | 'failed'> {
  const url = buildShareUrl();
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'Renda Sustentável', url });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'shared';
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed';
}
