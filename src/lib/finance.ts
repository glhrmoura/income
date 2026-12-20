export interface FinancialInputs {
  patrimonio: number;
  rentabilidadeMensalPct: number;
  aliquotaIrPct: number;
  inflacaoAcumuladaPct: number;
  crescimentoRealAnualPct?: number;
}

export interface FinancialResults {
  rendimentoBruto: number;
  impostoRenda: number;
  rendimentoLiquido: number;
  inflacaoMensalPct: number;
  reservaInflacao: number;
  crescimentoRealMensalPct: number;
  reservaCrescimento: number;
  valorDisponivel: number;
  percentualConsumivelPct: number;
  valorAPreservar: number;
  rendaInsuficiente: boolean;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateSustainableIncome(
  inputs: FinancialInputs,
): FinancialResults {
  const {
    patrimonio,
    rentabilidadeMensalPct,
    aliquotaIrPct,
    inflacaoAcumuladaPct,
    crescimentoRealAnualPct = 0,
  } = inputs;

  const rendimentoBruto = round2(patrimonio * (rentabilidadeMensalPct / 100));
  const impostoRenda = round2(rendimentoBruto * (aliquotaIrPct / 100));
  const rendimentoLiquido = round2(rendimentoBruto - impostoRenda);

  const inflacaoMensal = Math.pow(1 + inflacaoAcumuladaPct / 100, 1 / 12) - 1;
  const reservaInflacao = round2(patrimonio * Math.max(0, inflacaoMensal));

  const crescimentoRealMensal = Math.pow(1 + Math.max(0, crescimentoRealAnualPct) / 100, 1 / 12) - 1;
  const retencaoMensal =
    (1 + Math.max(0, inflacaoMensal)) * (1 + crescimentoRealMensal) - 1;
  const reservaCrescimento = round2(
    Math.max(0, patrimonio * retencaoMensal - reservaInflacao),
  );
  const valorAPreservar = round2(reservaInflacao + reservaCrescimento);

  const valorDisponivelBruto = round2(rendimentoLiquido - valorAPreservar);
  const rendaInsuficiente = valorDisponivelBruto < 0;
  const valorDisponivel = rendaInsuficiente ? 0 : valorDisponivelBruto;

  const percentualConsumivel =
    rendimentoLiquido > 0
      ? Math.min(100, (valorDisponivel / rendimentoLiquido) * 100)
      : 0;

  return {
    rendimentoBruto,
    impostoRenda,
    rendimentoLiquido,
    inflacaoMensalPct: round2(inflacaoMensal * 100),
    reservaInflacao,
    crescimentoRealMensalPct: round2(crescimentoRealMensal * 100),
    reservaCrescimento,
    valorDisponivel,
    percentualConsumivelPct: round2(percentualConsumivel),
    valorAPreservar,
    rendaInsuficiente,
  };
}

export type ModoGasto = 'nada' | 'sugerido' | 'fixo';

export interface ProjectionOptions {
  meses: number;
  aporteMensal?: number;
  modo?: ModoGasto;
  retiradaFixa?: number;
}

export interface ProjectionPoint {
  mes: number;
  patrimonio: number;
  patrimonioReal: number;
  consumido: number;
  consumidoReal: number;
}

export interface ProjectionTotals {
  patrimonioFinal: number;
  rendaMensalFinal: number;
  totalConsumido: number;
  totalAportado: number;
  rendimentoNominal: number;
  rendimentoLiquido: number;
}

export interface ProjectionResults {
  meses: number;
  nominal: ProjectionTotals;
  real: ProjectionTotals;
  variacaoNominalPct: number;
  variacaoRealPct: number;
  esgotadoNoMes: number | null;
  serie: ProjectionPoint[];
}

const LIMITE_MESES = 100 * 12;

function inflacaoMensalDe(inputs: FinancialInputs): number {
  return Math.max(0, Math.pow(1 + inputs.inflacaoAcumuladaPct / 100, 1 / 12) - 1);
}

export function taxaDisponivelMensal(inputs: Omit<FinancialInputs, 'patrimonio'>): number {
  return calculateSustainableIncome({ ...inputs, patrimonio: 1_000_000 }).valorDisponivel / 1_000_000;
}

export function projectWealth(
  inputs: FinancialInputs,
  { meses, aporteMensal = 0, modo = 'sugerido', retiradaFixa = 0 }: ProjectionOptions,
): ProjectionResults {
  const periodo = Math.max(0, Math.min(LIMITE_MESES, Math.floor(meses)));
  const aporte = Math.max(0, aporteMensal);
  const inflacao = inflacaoMensalDe(inputs);
  let patrimonio = inputs.patrimonio;
  let deflator = 1;
  let consumido = 0;
  let consumidoReal = 0;
  let aportado = 0;
  let aportadoReal = 0;
  let rendimentoBruto = 0;
  let rendimentoBrutoReal = 0;
  let rendimentoLiquido = 0;
  let rendimentoLiquidoReal = 0;
  let esgotadoNoMes: number | null = null;
  const serie: ProjectionPoint[] = [
    { mes: 0, patrimonio, patrimonioReal: patrimonio, consumido: 0, consumidoReal: 0 },
  ];

  for (let mes = 1; mes <= periodo; mes += 1) {
    const resultado = calculateSustainableIncome({ ...inputs, patrimonio: Math.max(0, patrimonio) });
    const desejado =
      modo === 'sugerido'
        ? resultado.valorDisponivel
        : modo === 'fixo'
          ? Math.max(0, retiradaFixa) * deflator
          : 0;
    const saldo = patrimonio + resultado.rendimentoLiquido + aporte;
    const retirada = Math.min(desejado, Math.max(0, saldo));
    deflator *= 1 + inflacao;
    patrimonio = saldo - retirada;
    consumido += retirada;
    consumidoReal += retirada / deflator;
    aportado += aporte;
    aportadoReal += aporte / deflator;
    rendimentoBruto += resultado.rendimentoBruto;
    rendimentoBrutoReal += resultado.rendimentoBruto / deflator;
    rendimentoLiquido += resultado.rendimentoLiquido;
    rendimentoLiquidoReal += resultado.rendimentoLiquido / deflator;
    if (esgotadoNoMes === null && modo === 'fixo' && retirada < desejado) esgotadoNoMes = mes;
    serie.push({
      mes,
      patrimonio: round2(patrimonio),
      patrimonioReal: round2(patrimonio / deflator),
      consumido: round2(consumido),
      consumidoReal: round2(consumidoReal),
    });
  }

  if (esgotadoNoMes === null && modo === 'fixo' && retiradaFixa > 0) {
    let p = patrimonio;
    let d = deflator;
    for (let mes = periodo + 1; mes <= LIMITE_MESES; mes += 1) {
      const resultado = calculateSustainableIncome({ ...inputs, patrimonio: Math.max(0, p) });
      const desejado = retiradaFixa * d;
      const saldo = p + resultado.rendimentoLiquido + aporte;
      d *= 1 + inflacao;
      if (saldo < desejado) {
        esgotadoNoMes = mes;
        break;
      }
      p = saldo - desejado;
    }
  }

  const rendaMensalFinal = calculateSustainableIncome({
    ...inputs,
    patrimonio: Math.max(0, patrimonio),
  }).valorDisponivel;

  return {
    meses: periodo,
    nominal: {
      patrimonioFinal: round2(patrimonio),
      rendaMensalFinal,
      totalConsumido: round2(consumido),
      totalAportado: round2(aportado),
      rendimentoNominal: round2(rendimentoBruto),
      rendimentoLiquido: round2(rendimentoLiquido),
    },
    real: {
      patrimonioFinal: round2(patrimonio / deflator),
      rendaMensalFinal: round2(rendaMensalFinal / deflator),
      totalConsumido: round2(consumidoReal),
      totalAportado: round2(aportadoReal),
      rendimentoNominal: round2(rendimentoBrutoReal),
      rendimentoLiquido: round2(rendimentoLiquidoReal),
    },
    variacaoNominalPct:
      inputs.patrimonio > 0 ? round2((patrimonio / inputs.patrimonio - 1) * 100) : 0,
    variacaoRealPct:
      inputs.patrimonio > 0 ? round2((patrimonio / deflator / inputs.patrimonio - 1) * 100) : 0,
    esgotadoNoMes,
    serie,
  };
}

export interface GoalResults {
  patrimonioNecessario: number | null;
  falta: number | null;
  mesesAteMeta: number | null;
  patrimonioRegra4: number;
}

export function planGoal(
  inputs: FinancialInputs,
  rendaDesejada: number,
  aporteMensal: number,
): GoalResults {
  const taxa = taxaDisponivelMensal(inputs);
  const patrimonioRegra4 = round2((Math.max(0, rendaDesejada) * 12) / 0.04);
  if (taxa <= 0 || rendaDesejada <= 0) {
    return { patrimonioNecessario: null, falta: null, mesesAteMeta: null, patrimonioRegra4 };
  }

  const necessario = rendaDesejada / taxa;
  const falta = Math.max(0, necessario - inputs.patrimonio);
  const inflacao = inflacaoMensalDe(inputs);
  const aporte = Math.max(0, aporteMensal);
  let patrimonio = inputs.patrimonio;
  let deflator = 1;
  let mesesAteMeta: number | null = falta === 0 ? 0 : null;

  for (let mes = 1; mesesAteMeta === null && mes <= LIMITE_MESES; mes += 1) {
    const { rendimentoLiquido } = calculateSustainableIncome({ ...inputs, patrimonio });
    patrimonio += rendimentoLiquido + aporte * deflator;
    deflator *= 1 + inflacao;
    if (patrimonio / deflator >= necessario) mesesAteMeta = mes;
  }

  return {
    patrimonioNecessario: round2(necessario),
    falta: round2(falta),
    mesesAteMeta,
    patrimonioRegra4,
  };
}

export function rendaRegra4(patrimonio: number): number {
  return round2((Math.max(0, patrimonio) * 0.04) / 12);
}
