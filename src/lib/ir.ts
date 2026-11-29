export const ALIQUOTAS_IR = [
  { value: 22.5, label: '22,5%', description: 'até 180 dias (6 meses)' },
  { value: 20, label: '20%', description: 'de 181 a 360 dias (6 meses a 1 ano)' },
  { value: 17.5, label: '17,5%', description: 'de 361 a 720 dias (1 a 2 anos)' },
  { value: 15, label: '15%', description: 'acima de 720 dias (mais de 2 anos)' },
  { value: 0, label: 'Isento', description: 'LCI, LCA, CRI, CRA' },
];

export function nomeAliquota(value: number): string {
  return ALIQUOTAS_IR.find((option) => option.value === value)?.label ?? `${value}%`;
}
