import type { ProjectionPoint } from '@/lib/finance';

function decimal(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

export function downloadProjectionCsv(serie: ProjectionPoint[]): void {
  const header = [
    'Mês',
    'Patrimônio (nominal)',
    'Patrimônio (valores de hoje)',
    'Gasto acumulado (nominal)',
    'Gasto acumulado (valores de hoje)',
  ];
  const rows = serie.map((point) =>
    [
      String(point.mes),
      decimal(point.patrimonio),
      decimal(point.patrimonioReal),
      decimal(point.consumido),
      decimal(point.consumidoReal),
    ].join(';'),
  );
  const csv = '﻿' + [header.join(';'), ...rows].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'simulacao-renda-sustentavel.csv';
  link.click();
  URL.revokeObjectURL(url);
}
