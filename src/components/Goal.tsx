import { MoneyInput } from '@/components/Inputs';
import { Skeleton } from '@/components/Skeleton';
import type { GoalResults } from '@/lib/finance';
import { formatBRL, formatDuration } from '@/lib/format';

interface GoalProps {
  renda: number;
  onRendaChange: (value: number) => void;
  aporte: number;
  onAporteChange: (value: number) => void;
  results: GoalResults | null;
}

function tempoAteMeta(results: GoalResults, aporte: number): { value: string; desc: string } {
  if (results.patrimonioNecessario === null) {
    return {
      value: '—',
      desc: 'Com a rentabilidade atual não sobra renda após o imposto e a inflação, então nenhum patrimônio atinge a meta.',
    };
  }
  if (results.mesesAteMeta === 0) {
    return { value: 'Já atingida', desc: 'Seu patrimônio atual já gera essa renda.' };
  }
  if (results.mesesAteMeta === null) {
    return {
      value: 'Mais de 100 anos',
      desc:
        aporte > 0
          ? 'Com esse aporte, a meta não é atingida em 100 anos.'
          : 'Sem aportes, a meta não é atingida em 100 anos. Informe um aporte mensal.',
    };
  }
  return {
    value: formatDuration(results.mesesAteMeta),
    desc: 'Reinvestindo todo o rendimento e aportando o valor informado, corrigido pela inflação.',
  };
}

export function Goal({ renda, onRendaChange, aporte, onAporteChange, results }: GoalProps) {
  const tempo = results ? tempoAteMeta(results, aporte) : null;

  const items = [
    {
      term: 'Patrimônio necessário',
      desc: 'Quanto precisa estar investido para gastar esse valor todo mês sem perder poder de compra, em valores de hoje.',
      value: results && (results.patrimonioNecessario === null ? '—' : formatBRL(results.patrimonioNecessario)),
    },
    {
      term: 'Quanto falta',
      desc: 'Diferença entre o patrimônio necessário e o que você já tem investido.',
      value: results && (results.falta === null ? '—' : formatBRL(results.falta)),
    },
    {
      term: 'Tempo até a meta',
      desc: tempo?.desc ?? 'Reinvestindo todo o rendimento e aportando o valor informado.',
      value: tempo?.value,
    },
    {
      term: 'Pela regra dos 4%',
      desc: 'Patrimônio que a regra clássica de aposentadoria pediria: retirar 4% ao ano, corrigidos pela inflação.',
      value: results && formatBRL(results.patrimonioRegra4),
    },
  ];

  return (
    <section className="pb-12 print:break-inside-avoid">
      <h2 className="font-display text-2xl font-medium tracking-tight text-graphite-900 md:text-[1.75rem]">
        Planejar uma meta
      </h2>
      <p className="mt-2 max-w-xl text-[13px] leading-[150%] text-graphite-500">
        Quanto você precisa ter investido para viver de uma renda mensal, e em quanto tempo
        chega lá com a rentabilidade, o imposto e a inflação atuais.
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-x-16">
        <MoneyInput
          label="Renda mensal desejada"
          hint="Quanto você quer gastar por mês, em valores de hoje"
          value={renda}
          onChange={onRendaChange}
        />
        <MoneyInput
          label="Aporte mensal"
          hint="Quanto você consegue investir por mês até atingir a meta"
          value={aporte}
          onChange={onAporteChange}
        />
      </div>

      <dl className="mt-4 grid gap-x-16 gap-y-0 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.term}
            className="flex items-start justify-between gap-6 border-b border-graphite-100 py-5"
          >
            <dt className="max-w-[16rem]">
              <span className="block text-sm font-medium text-graphite-800">{item.term}</span>
              <span className="mt-1 block text-xs leading-[150%] text-graphite-400">
                {item.desc}
              </span>
            </dt>
            <dd className="whitespace-nowrap text-right text-base tabular-nums text-graphite-900">
              {item.value ?? <Skeleton className="h-5 w-28" />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
