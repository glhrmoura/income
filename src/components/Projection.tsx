import { AlertTriangle, Download, Printer } from 'lucide-react';
import { IntegerInput, MoneyInput, Segmented } from '@/components/Inputs';
import { ProjectionChart, type ValueMode } from '@/components/ProjectionChart';
import { Skeleton } from '@/components/Skeleton';
import type { ModoGasto, ProjectionResults } from '@/lib/finance';
import { downloadProjectionCsv } from '@/lib/csv';
import { formatBRL, formatDuration, formatPercent } from '@/lib/format';

export type PeriodUnit = 'meses' | 'anos';

interface ProjectionProps {
  prazo: number;
  unidade: PeriodUnit;
  onPrazoChange: (value: number) => void;
  onUnidadeChange: (value: PeriodUnit) => void;
  aporte: number;
  onAporteChange: (value: number) => void;
  modoGasto: ModoGasto;
  onModoGastoChange: (value: ModoGasto) => void;
  retiradaFixa: number;
  onRetiradaFixaChange: (value: number) => void;
  valueMode: ValueMode;
  onValueModeChange: (value: ValueMode) => void;
  results: ProjectionResults | null;
}

const UNIT_OPTIONS: { value: PeriodUnit; label: string }[] = [
  { value: 'meses', label: 'Meses' },
  { value: 'anos', label: 'Anos' },
];

const GASTO_OPTIONS: { value: ModoGasto; label: string }[] = [
  { value: 'nada', label: 'Nada' },
  { value: 'sugerido', label: 'Sugerido' },
  { value: 'fixo', label: 'Valor fixo' },
];

const VALUE_OPTIONS: { value: ValueMode; label: string }[] = [
  { value: 'nominal', label: 'Nominal' },
  { value: 'real', label: 'Valores de hoje' },
];

const DESCRICAO: Record<ModoGasto, string> = {
  sugerido:
    'Como o patrimônio evolui se você gastar todo mês o valor sugerido, reinvestir o restante e fizer aportes, mantendo a rentabilidade, o imposto e a inflação atuais.',
  fixo: 'Como o patrimônio evolui se você gastar todo mês um valor fixo, corrigido pela inflação, mantendo a rentabilidade, o imposto e a inflação atuais.',
  nada: 'Como o patrimônio evolui se você não gastar nada e reinvestir todo o rendimento e os aportes, mantendo a rentabilidade, o imposto e a inflação atuais.',
};

function describePeriod(prazo: number, unidade: PeriodUnit): string {
  if (unidade === 'anos') return `${prazo} ${prazo === 1 ? 'ano' : 'anos'}`;
  return `${prazo} ${prazo === 1 ? 'mês' : 'meses'}`;
}

function situacao(results: ProjectionResults, modo: ModoGasto, retiradaFixa: number) {
  if (modo !== 'fixo' || retiradaFixa <= 0) return null;
  if (results.esgotadoNoMes !== null && results.esgotadoNoMes <= results.meses) {
    return {
      tone: 'alert' as const,
      text: `Com ${formatBRL(retiradaFixa)} por mês, o patrimônio acaba em ${formatDuration(results.esgotadoNoMes)}, antes do fim do prazo.`,
    };
  }
  if (results.esgotadoNoMes !== null) {
    return {
      tone: 'alert' as const,
      text: `Com ${formatBRL(retiradaFixa)} por mês, o patrimônio dura o prazo, mas acaba em ${formatDuration(results.esgotadoNoMes)}.`,
    };
  }
  if (results.variacaoRealPct < 0) {
    return {
      tone: 'neutral' as const,
      text: `Com ${formatBRL(retiradaFixa)} por mês, o patrimônio não acaba em 100 anos, mas perde ${formatPercent(Math.abs(results.variacaoRealPct))} do poder de compra no prazo.`,
    };
  }
  return {
    tone: 'good' as const,
    text: `Com ${formatBRL(retiradaFixa)} por mês, o patrimônio se mantém e ganha ${formatPercent(results.variacaoRealPct)} de poder de compra no prazo.`,
  };
}

export function Projection({
  prazo,
  unidade,
  onPrazoChange,
  onUnidadeChange,
  aporte,
  onAporteChange,
  modoGasto,
  onModoGastoChange,
  retiradaFixa,
  onRetiradaFixaChange,
  valueMode,
  onValueModeChange,
  results,
}: ProjectionProps) {
  const periodo = describePeriod(prazo, unidade);
  const totals = results ? results[valueMode] : null;
  const variacao = results
    ? valueMode === 'real'
      ? results.variacaoRealPct
      : results.variacaoNominalPct
    : 0;
  const sinal = variacao > 0 ? '+' : '';
  const sufixo = valueMode === 'real' ? ', em valores de hoje' : '';
  const status = results ? situacao(results, modoGasto, retiradaFixa) : null;

  const items = [
    {
      term: 'Patrimônio estimado',
      desc: `Valor do patrimônio daqui a ${periodo}${sufixo}${
        results ? ` (${sinal}${formatPercent(variacao)} em relação a hoje)` : ''
      }.`,
      value: totals && formatBRL(totals.patrimonioFinal),
    },
    {
      term: 'Gasto mensal possível no fim',
      desc: `Quanto você poderá gastar por mês ao final do prazo sem perder poder de compra${sufixo}.`,
      value: totals && formatBRL(totals.rendaMensalFinal),
    },
    {
      term: 'Total gasto no período',
      desc: `Soma de tudo o que foi retirado para consumo ao longo do prazo${sufixo}.`,
      value: totals && formatBRL(totals.totalConsumido),
    },
    {
      term: 'Total aportado',
      desc: `Soma dos aportes mensais feitos ao longo do prazo${sufixo}.`,
      value: totals && formatBRL(totals.totalAportado),
    },
    {
      term: 'Rendimento nominal',
      desc: `Soma de todo o rendimento líquido gerado ao longo do prazo, antes das retiradas${sufixo}.`,
      value: totals && formatBRL(totals.rendimentoNominal),
    },
    {
      term: 'Rendimento reinvestido',
      desc: `Rendimento líquido que ficou investido ao longo do prazo, menos o que foi retirado${sufixo}. Negativo quando o gasto consome o patrimônio.`,
      value: totals && formatBRL(totals.rendimentoReinvestido),
    },
  ];

  return (
    <section className="pb-12 print:break-inside-avoid">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-2xl font-medium tracking-tight text-graphite-900 md:text-[1.75rem]">
          Simulação no tempo
        </h2>
        <div className="flex items-center gap-4 print:hidden">
          <button
            type="button"
            onClick={() => results && downloadProjectionCsv(results.serie)}
            disabled={!results}
            className="flex items-center gap-1.5 text-xs font-medium text-graphite-500 transition-colors hover:text-graphite-900 disabled:opacity-40 md:text-sm"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 text-xs font-medium text-graphite-500 transition-colors hover:text-graphite-900 md:text-sm"
          >
            <Printer className="h-3.5 w-3.5" />
            PDF
          </button>
        </div>
      </div>
      <p className="mt-2 max-w-xl text-[13px] leading-[150%] text-graphite-500">
        {DESCRICAO[modoGasto]}
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-x-16">
        <IntegerInput
          label="Prazo"
          hint="Daqui a quanto tempo você quer ver o resultado"
          value={prazo}
          onChange={onPrazoChange}
          maxDigits={unidade === 'anos' ? 2 : 3}
          suffix={
            <Segmented
              label="Unidade do prazo"
              options={UNIT_OPTIONS}
              value={unidade}
              onChange={onUnidadeChange}
            />
          }
        />
        <MoneyInput
          label="Aporte mensal"
          hint="Valor que você investe a mais todo mês"
          value={aporte}
          onChange={onAporteChange}
          invalid={aporte < 0}
        />
        <div>
          <span className="block text-sm font-medium text-graphite-700">Gasto mensal</span>
          <span className="mt-0.5 block text-xs text-graphite-400">
            Quanto retirar do patrimônio todo mês
          </span>
          <div className="mt-3 flex">
            <Segmented
              label="Gasto mensal"
              options={GASTO_OPTIONS}
              value={modoGasto}
              onChange={onModoGastoChange}
            />
          </div>
        </div>
        {modoGasto === 'fixo' && (
          <MoneyInput
            label="Valor do gasto mensal"
            hint="Em valores de hoje, corrigido pela inflação todo mês"
            value={retiradaFixa}
            onChange={onRetiradaFixaChange}
          />
        )}
      </div>

      {status && (
        <div
          className={`mt-8 flex max-w-xl items-start gap-3 border-l-2 px-4 py-3 ${
            status.tone === 'alert'
              ? 'border-alert-500 bg-alert-50'
              : status.tone === 'good'
                ? 'border-forest-600 bg-forest-50'
                : 'border-graphite-300 bg-graphite-50'
          }`}
        >
          {status.tone === 'alert' && (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-alert-600" />
          )}
          <p
            className={`text-[13px] leading-[150%] ${
              status.tone === 'alert'
                ? 'text-alert-600'
                : status.tone === 'good'
                  ? 'text-forest-600'
                  : 'text-graphite-600'
            }`}
          >
            {status.text}
          </p>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <span className="text-sm font-medium text-graphite-700">Resultado</span>
        <Segmented
          label="Mostrar valores"
          options={VALUE_OPTIONS}
          value={valueMode}
          onChange={onValueModeChange}
        />
      </div>

      <dl className="mt-2 grid gap-x-16 gap-y-0 sm:grid-cols-2">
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

      {results ? (
        <ProjectionChart
          serie={results.serie}
          mode={valueMode}
          showConsumed={modoGasto !== 'nada'}
        />
      ) : (
        <Skeleton className="mt-10 block h-[280px] w-full" />
      )}
    </section>
  );
}
