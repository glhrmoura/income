import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { getInflationData } from '@/lib/ipca';
import { getCdiData } from '@/lib/cdi';

export async function loadSeed(): Promise<Record<string, unknown>> {
  const [ipca, cdi] = await Promise.allSettled([getInflationData(), getCdiData()]);
  return {
    ...(ipca.status === 'fulfilled' && { ipca: ipca.value }),
    ...(cdi.status === 'fulfilled' && { cdi: cdi.value }),
  };
}

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
