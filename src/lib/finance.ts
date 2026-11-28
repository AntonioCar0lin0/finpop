// ─────────────────────────────────────────────────────────────
// Motor de simulação financeira (premissas educacionais editáveis)
// ─────────────────────────────────────────────────────────────

export const PREMISSAS = {
  cdiAnual: 0.105, // CDI de referência (editável no simulador)
  poupancaAnual: 0.0617, // 0,5% a.m. + TR (regra com Selic > 8,5%)
  carteiraAnual: 0.12, // carteira diversificada — retorno bruto hipotético
  rotativoMensal: 0.14, // ≈ 380–400% a.a.
  descontoPix: 0.05,
};

export const annualToMonthly = (a: number) => Math.pow(1 + a, 1 / 12) - 1;

/** Tabela regressiva de IR para renda fixa (por prazo em meses) */
export function irRate(months: number) {
  if (months <= 6) return 0.225;
  if (months <= 12) return 0.2;
  if (months <= 24) return 0.175;
  return 0.15;
}

// ── Simulador 1: O Custo da Impulsividade ────────────────────
export interface ImpulseInput {
  valor: number;
  parcelas: number;
  rotativoMensal: number;
  cdiAnual: number;
  tetoLegal: boolean; // Lei 14.690/2023: juros + encargos ≤ 100% do valor original
}

export interface ImpulsePoint {
  mes: number;
  divida: number;
  investido: number;
}

export function simulateImpulse(i: ImpulseInput) {
  const parcela = i.valor / i.parcelas;
  const r = i.rotativoMensal;
  const c = annualToMonthly(i.cdiAnual);

  // Rotativo pagando o mesmo valor da parcela
  let saldo = i.valor;
  let jurosAcum = 0;
  let totalPago = 0;
  let mesesQuitar = 0;
  const serieDivida: number[] = [saldo];
  for (let m = 1; m <= 240 && saldo > 0.005; m++) {
    let juros = saldo * r;
    if (i.tetoLegal) juros = Math.min(juros, Math.max(0, i.valor - jurosAcum));
    jurosAcum += juros;
    saldo += juros;
    const pago = Math.min(parcela, saldo);
    saldo -= pago;
    totalPago += pago;
    mesesQuitar = m;
    serieDivida.push(saldo);
  }
  const quitou = saldo <= 0.005;

  // Mesma parcela investida a 100% do CDI
  let inv = 0;
  const serieInv: number[] = [0];
  for (let m = 1; m <= i.parcelas; m++) {
    inv = inv * (1 + c) + parcela;
    serieInv.push(inv);
  }
  const aportado = parcela * i.parcelas;
  const investidoLiquido = aportado + (inv - aportado) * (1 - irRate(i.parcelas));

  const horizon = Math.max(i.parcelas, Math.min(serieDivida.length - 1, 36));
  const pontos: ImpulsePoint[] = [];
  for (let m = 0; m <= horizon; m++) {
    pontos.push({
      mes: m,
      divida: serieDivida[Math.min(m, serieDivida.length - 1)] ?? 0,
      investido: serieInv[Math.min(m, serieInv.length - 1)] ?? inv,
    });
  }

  return {
    parcela,
    pontos,
    totalPagoRotativo: totalPago,
    jurosRotativo: jurosAcum,
    mesesQuitar,
    quitou,
    aVista: i.valor * (1 - PREMISSAS.descontoPix),
    investidoBruto: inv,
    investidoLiquido,
    rendimentoLiquido: investidoLiquido - aportado,
  };
}

// ── Simulador 2: O Poder do Tempo ────────────────────────────
export interface TimePoint {
  ano: number;
  aportado: number;
  poupanca: number;
  cdi: number;
  carteira: number;
}

function futureValue(mensal: number, anual: number, meses: number) {
  const r = annualToMonthly(anual);
  let v = 0;
  for (let m = 0; m < meses; m++) v = v * (1 + r) + mensal;
  return v;
}

function liquido(bruto: number, aportado: number, ir: number) {
  return aportado + Math.max(0, bruto - aportado) * (1 - ir);
}

export function projectValues(mensal: number, anos: number, cdiAnual: number) {
  const meses = anos * 12;
  const aportado = mensal * meses;
  return {
    aportado,
    poupanca: futureValue(mensal, PREMISSAS.poupancaAnual, meses), // isenta de IR
    cdi: liquido(futureValue(mensal, cdiAnual, meses), aportado, 0.15),
    carteira: liquido(futureValue(mensal, PREMISSAS.carteiraAnual, meses), aportado, 0.15),
  };
}

export function simulateTime(mensal: number, anos: number, cdiAnual: number): TimePoint[] {
  const pts: TimePoint[] = [];
  for (let a = 0; a <= anos; a++) {
    const v = projectValues(mensal, a, cdiAnual);
    pts.push({ ano: a, ...v });
  }
  return pts;
}
