import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { ProjectionPoint } from '@/lib/finance';
import { formatBRL, formatBRLCompact, formatDuration } from '@/lib/format';

export type ValueMode = 'nominal' | 'real';

interface ProjectionChartProps {
  serie: ProjectionPoint[];
  mode: ValueMode;
  showConsumed: boolean;
}

const HEIGHT = 280;
const PAD = { top: 16, right: 72, bottom: 28, left: 64 };

interface Series {
  key: string;
  label: string;
  shortLabel: string;
  color: string;
  dashed?: boolean;
  area?: boolean;
  value: (point: ProjectionPoint) => number;
}

function niceStep(value: number): number {
  if (value <= 0) return 1;
  const exponent = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / exponent;
  const step = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return step * exponent;
}

const FALLBACK_WIDTH = 640;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    setWidth(node.clientWidth);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

export function ProjectionChart({ serie, mode, showConsumed }: ProjectionChartProps) {
  const [ref, measuredWidth] = useWidth();
  const width = measuredWidth ?? FALLBACK_WIDTH;
  const [hover, setHover] = useState<number | null>(null);

  const series = useMemo<Series[]>(
    () => [
      {
        key: 'nominal',
        label: 'Patrimônio nominal',
        shortLabel: 'Nominal',
        color: 'rgb(var(--c-chart-1))',
        value: (point) => point.patrimonio,
      },
      {
        key: 'real',
        label: 'Patrimônio em valores de hoje',
        shortLabel: 'Hoje',
        color: 'rgb(var(--c-chart-2))',
        dashed: true,
        value: (point) => point.patrimonioReal,
      },
      ...(showConsumed
        ? [
            {
              key: 'consumido',
              label: mode === 'real' ? 'Gasto acumulado (valores de hoje)' : 'Gasto acumulado',
              shortLabel: 'Gasto',
              color: 'rgb(var(--c-chart-3))',
              area: true,
              value: (point: ProjectionPoint) =>
                mode === 'real' ? point.consumidoReal : point.consumido,
            },
          ]
        : []),
    ],
    [mode, showConsumed],
  );

  if (serie.length < 2) return null;

  const plotWidth = Math.max(10, width - PAD.left - PAD.right);
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const lastMonth = serie[serie.length - 1].mes;
  const rawMax = Math.max(
    ...serie.flatMap((point) => series.map((s) => Math.max(0, s.value(point)))),
  );
  const tickStep = niceStep(rawMax / 4);
  const maxValue = Math.max(tickStep, Math.ceil(rawMax / tickStep) * tickStep);
  const x = (mes: number) => PAD.left + (mes / lastMonth) * plotWidth;
  const y = (value: number) => PAD.top + plotHeight - (Math.max(0, value) / maxValue) * plotHeight;

  const path = (s: Series) =>
    serie
      .map((point, i) => `${i === 0 ? 'M' : 'L'}${x(point.mes).toFixed(1)},${y(s.value(point)).toFixed(1)}`)
      .join('');

  const ticks: number[] = [];
  for (let tick = 0; tick <= maxValue + tickStep / 2; tick += tickStep) ticks.push(tick);
  const emAnos = lastMonth >= 24;
  const xStep = emAnos
    ? 12 * Math.max(1, Math.ceil(lastMonth / 12 / 6))
    : Math.max(1, Math.ceil(lastMonth / 6));
  const xTicks: number[] = [];
  for (let mes = 0; mes <= lastMonth; mes += xStep) xTicks.push(mes);

  const endLabels = series
    .map((s) => ({ s, y: y(s.value(serie[serie.length - 1])) }))
    .sort((a, b) => b.y - a.y);
  const labelBottom = PAD.top + plotHeight - 6;
  for (let i = 0; i < endLabels.length; i += 1) {
    const limit = i === 0 ? labelBottom : endLabels[i - 1].y - 14;
    endLabels[i].y = Math.min(endLabels[i].y, limit);
  }

  const active = hover === null ? null : serie[hover];

  const handleMove = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const mes = Math.round(ratio * lastMonth);
    const index = serie.findIndex((point) => point.mes >= mes);
    setHover(index === -1 ? serie.length - 1 : index);
  };

  const tooltipLeft = active ? x(active.mes) : 0;
  const tooltipOnLeft = tooltipLeft > PAD.left + plotWidth / 2;

  return (
    <figure className="mt-10">
      <figcaption className="flex flex-wrap gap-x-6 gap-y-2">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-2 text-xs text-graphite-500">
            <svg width="18" height="8" aria-hidden>
              {s.area ? (
                <rect x="0" y="0" width="18" height="8" rx="2" fill={s.color} fillOpacity="0.25" />
              ) : (
                <line
                  x1="0"
                  y1="4"
                  x2="18"
                  y2="4"
                  stroke={s.color}
                  strokeWidth="2"
                  strokeDasharray={s.dashed ? '4 3' : undefined}
                  strokeLinecap="round"
                />
              )}
            </svg>
            {s.label}
          </span>
        ))}
      </figcaption>
      <div ref={ref} className="relative mt-4 w-full">
        {measuredWidth === null ? (
          <div style={{ height: HEIGHT }} />
        ) : (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label="Evolução do patrimônio ao longo do prazo da simulação"
            className="block overflow-visible"
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={PAD.left + plotWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="rgb(var(--c-graphite-100))"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 10}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-graphite-400 text-[11px] tabular-nums"
                >
                  {formatBRLCompact(tick)}
                </text>
              </g>
            ))}
            {xTicks.map((mes) => (
              <text
                key={mes}
                x={x(mes)}
                y={HEIGHT - 8}
                textAnchor="middle"
                className="fill-graphite-400 text-[11px] tabular-nums"
              >
                {mes === 0 ? 'Hoje' : emAnos ? `${mes / 12}a` : `${mes}m`}
              </text>
            ))}
            {series
              .filter((s) => s.area)
              .map((s) => (
                <path
                  key={`${s.key}-area`}
                  d={`${path(s)}L${x(lastMonth)},${y(0)}L${x(0)},${y(0)}Z`}
                  fill={s.color}
                  fillOpacity="0.18"
                />
              ))}
            {series.map((s) => (
              <path
                key={s.key}
                d={path(s)}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={s.dashed ? '6 4' : undefined}
              />
            ))}
            {endLabels.map(({ s, y: labelY }) => (
              <text
                key={`${s.key}-label`}
                x={PAD.left + plotWidth + 8}
                y={labelY}
                dy="0.32em"
                className="fill-graphite-500 text-[11px] font-medium"
              >
                {s.shortLabel}
              </text>
            ))}
            {active && (
              <g pointerEvents="none">
                <line
                  x1={x(active.mes)}
                  x2={x(active.mes)}
                  y1={PAD.top}
                  y2={PAD.top + plotHeight}
                  stroke="rgb(var(--c-graphite-300))"
                  strokeWidth="1"
                />
                {series.map((s) => (
                  <circle
                    key={s.key}
                    cx={x(active.mes)}
                    cy={y(s.value(active))}
                    r="4"
                    fill={s.color}
                    stroke="rgb(var(--c-paper))"
                    strokeWidth="2"
                  />
                ))}
              </g>
            )}
            <rect
              x={PAD.left}
              y={PAD.top}
              width={plotWidth}
              height={plotHeight}
              fill="transparent"
              onPointerMove={handleMove}
              onPointerDown={handleMove}
              onPointerLeave={() => setHover(null)}
            />
          </svg>
        )}
        {active && (
          <div
            className="pointer-events-none absolute top-2 z-10 min-w-[13rem] rounded-md border border-graphite-200 bg-paper px-3 py-2 text-xs shadow-sm"
            style={
              tooltipOnLeft
                ? { right: width - tooltipLeft + 12 }
                : { left: tooltipLeft + 12 }
            }
          >
            <p className="font-medium text-graphite-800">
              {active.mes === 0 ? 'Hoje' : `Daqui a ${formatDuration(active.mes)}`}
            </p>
            <dl className="mt-1.5 flex flex-col gap-1">
              {series.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-1.5 text-graphite-500">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.shortLabel}
                  </dt>
                  <dd className="tabular-nums text-graphite-900">{formatBRL(s.value(active))}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </figure>
  );
}
