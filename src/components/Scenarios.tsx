import type { ReactNode } from 'react';
import { PercentInput, Segmented, Select } from '@/components/Inputs';
import { Skeleton } from '@/components/Skeleton';
import { ALIQUOTAS_IR } from '@/lib/ir';
import { formatBRL, formatPercent } from '@/lib/format';

export interface ScenarioSummary {
  descricao: string;
  renda: number;
}

interface ScenariosProps {
  modoCdi: boolean;
  onModoCdiChange: (value: boolean) => void;
  rentabilidade: number;
  onRentabilidadeChange: (value: number) => void;
  rentabilidadeHint: ReactNode;
  aliquota: number;
  onAliquotaChange: (value: number) => void;
  atual: ScenarioSummary | null;
  alternativo: ScenarioSummary | null;
}

function Card({ titulo, cenario }: { titulo: string; cenario: ScenarioSummary | null }) {
  return (
    <div className="border-b border-graphite-100 py-5">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-graphite-400">{titulo}</p>
      {cenario ? (
        <>
          <p className="mt-3 font-display text-3xl font-medium leading-none tracking-tight text-graphite-900 tabular-nums">
            {formatBRL(cenario.renda)}
          </p>
          <p className="mt-2 text-xs leading-[150%] text-graphite-400">
            por mês · {cenario.descricao}
          </p>
        </>
      ) : (
        <>
          <Skeleton className="mt-3 block h-8 w-40" />
          <Skeleton className="mt-2 block h-3 w-48" />
        </>
      )}
    </div>
  );
}

export function Scenarios({
  modoCdi,
  onModoCdiChange,
  rentabilidade,
  onRentabilidadeChange,
  rentabilidadeHint,
  aliquota,
  onAliquotaChange,
  atual,
  alternativo,
}: ScenariosProps) {
  const diferenca = atual && alternativo ? alternativo.renda - atual.renda : null;
  const diferencaPct =
    atual && alternativo && atual.renda > 0 ? (alternativo.renda / atual.renda - 1) * 100 : null;

  return (
    <section className="pb-12 print:break-inside-avoid">
      <h2 className="font-display text-2xl font-medium tracking-tight text-graphite-900 md:text-[1.75rem]">
        Comparar cenários
      </h2>
      <p className="mt-2 max-w-xl text-[13px] leading-[150%] text-graphite-500">
        Veja quanto mudaria a renda mensal com outro investimento, por exemplo um CDB a 110% do
        CDI contra uma LCI isenta a 90%, mantendo o mesmo patrimônio e a mesma inflação.
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-x-16">
        <PercentInput
          key={modoCdi ? 'cdi' : 'fixa'}
          label={modoCdi ? 'Rentabilidade alternativa em % do CDI' : 'Rentabilidade alternativa mensal'}
          hint={rentabilidadeHint}
          value={rentabilidade}
          onChange={onRentabilidadeChange}
          suffix={
            <Segmented
              label="Tipo de rentabilidade alternativa"
              options={[
                { value: 'fixa', label: 'Ao mês' },
                { value: 'cdi', label: 'Do CDI' },
              ]}
              value={modoCdi ? 'cdi' : 'fixa'}
              onChange={(modo) => onModoCdiChange(modo === 'cdi')}
            />
          }
        />
        <Select
          label="Imposto de Renda alternativo"
          hint="Alíquota do outro investimento"
          options={ALIQUOTAS_IR}
          value={aliquota}
          onChange={onAliquotaChange}
        />
      </div>

      <div className="mt-4 grid gap-x-16 sm:grid-cols-2">
        <Card titulo="Cenário atual" cenario={atual} />
        <Card titulo="Cenário alternativo" cenario={alternativo} />
      </div>

      {diferenca !== null && (
        <p className="mt-6 text-sm text-graphite-600">
          {Math.abs(diferenca) < 0.005 ? (
            'Os dois cenários rendem o mesmo valor por mês.'
          ) : (
            <>
              O cenário alternativo rende{' '}
              <span
                className={`font-medium tabular-nums ${
                  diferenca > 0 ? 'text-forest-600' : 'text-alert-600'
                }`}
              >
                {formatBRL(Math.abs(diferenca))} {diferenca > 0 ? 'a mais' : 'a menos'}
              </span>{' '}
              por mês
              {diferencaPct !== null && ` (${diferenca > 0 ? '+' : '−'}${formatPercent(Math.abs(diferencaPct))})`}
              , ou {formatBRL(Math.abs(diferenca) * 12)} por ano.
            </>
          )}
        </p>
      )}
    </section>
  );
}
