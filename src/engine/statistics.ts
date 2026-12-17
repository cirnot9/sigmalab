import type {
  AnovaGroupSummary,
  AnovaPairwiseComparison,
  AnovaResult,
  CapabilityInput,
  CapabilityResult,
  Doe2x2Input,
  Doe2x2Result,
  DpmoSigmaResult,
  EvaluatedFmeaItem,
  FmeaItem,
  GageRRResult,
  KappaResult,
  OeeResult,
  PowerSampleSizeResult,
  RegressionPoint,
  RegressionResult,
  RtyResult,
  SpcArlPoint,
  SpcResult,
  SpcViolation,
  TTestInput,
  TTestResult,
} from '../types';

const SQRT_2 = Math.SQRT2;
const SQRT_2PI = Math.sqrt(2 * Math.PI);

/**
 * Error function erf(x) via Abramowitz & Stegun 7.1.26 (max error < 1.5e-7).
 */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const poly = (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t;
  return sign * (1 - poly * Math.exp(-ax * ax));
}

export function normalPdf(x: number, mean = 0, sd = 1): number {
  const s = Math.max(sd, 1e-9);
  const z = (x - mean) / s;
  return Math.exp(-0.5 * z * z) / (s * SQRT_2PI);
}

export function normalCdf(x: number, mean = 0, sd = 1): number {
  const s = Math.max(sd, 1e-9);
  return 0.5 * (1 + erf((x - mean) / (s * SQRT_2)));
}

/**
 * Inverse standard normal CDF (Acklam's rational approximation, error < 1.15e-9).
 */
export function normalInvCdf(p: number): number {
  const clamped = Math.min(1 - 1e-12, Math.max(1e-12, p));
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (clamped < pLow) {
    const q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (clamped <= pHigh) {
    const q = clamped - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - clamped));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

/**
 * Lanczos approximation for ln(Gamma(z)), accurate to ~15 decimal digits.
 */
export function logGamma(z: number): number {
  const coeffs = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const shifted = z - 1;
  let x = coeffs[0];
  for (let i = 1; i < coeffs.length; i += 1) {
    x += coeffs[i] / (shifted + i);
  }
  const t = shifted + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}

/**
 * Modified Lentz's algorithm for continued fraction of incomplete beta.
 */
function betacf(a: number, b: number, x: number): number {
  const maxIter = 200;
  const eps = 3e-12;
  const fpMin = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;

  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < fpMin) d = fpMin;
  d = 1 / d;
  let h = d;

  for (let m = 1; m <= maxIter; m += 1) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < fpMin) d = fpMin;
    c = 1 + aa / c;
    if (Math.abs(c) < fpMin) c = fpMin;
    d = 1 / d;
    h *= d * c;

    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < fpMin) d = fpMin;
    c = 1 + aa / c;
    if (Math.abs(c) < fpMin) c = fpMin;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < eps) break;
  }
  return h;
}

/**
 * Regularized incomplete beta function I_x(a, b).
 */
export function regularizedIncompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x),
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/**
 * Exact Student's t probability density function.
 */
export function studentTPdf(t: number, df: number): number {
  const v = Math.max(df, 1);
  const coeff = Math.exp(logGamma((v + 1) / 2) - logGamma(v / 2)) / Math.sqrt(v * Math.PI);
  return coeff * Math.pow(1 + (t * t) / v, -(v + 1) / 2);
}

/**
 * Exact two-tailed p-value for Student's t distribution with df degrees of freedom.
 */
export function studentTTwoTailedPValue(tStat: number, df: number): number {
  const v = Math.max(df, 1);
  const x = v / (v + tStat * tStat);
  return Math.min(1, Math.max(0, regularizedIncompleteBeta(x, v / 2, 0.5)));
}

/**
 * Exact critical t value for two-tailed alpha via monotonic bisection.
 */
export function studentTCritical(alpha: number, df: number): number {
  const clampedAlpha = Math.min(0.5, Math.max(1e-6, alpha));
  let lo = 0;
  let hi = 50;
  while (studentTTwoTailedPValue(hi, df) > clampedAlpha && hi < 1e4) {
    hi *= 2;
  }
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (studentTTwoTailedPValue(mid, df) > clampedAlpha) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Process capability & performance engine separating within-subgroup (Cp/Cpk)
 * and overall long-term variation (Pp/Ppk = sqrt(sigmaWithin^2 + sigmaBetween^2)).
 */
export function calculateCapability(input: CapabilityInput): CapabilityResult {
  const lsl = input.lsl;
  const usl = Math.max(input.usl, lsl + 0.01);
  const mean = input.mean;
  const sigmaWithin = Math.max(input.sigmaWithin, 0.001);
  const sigmaBetween = Math.max(input.sigmaBetween, 0);
  const sigmaOverall = Math.hypot(sigmaWithin, sigmaBetween);

  const cp = (usl - lsl) / (6 * sigmaWithin);
  const cpu = (usl - mean) / (3 * sigmaWithin);
  const cpl = (mean - lsl) / (3 * sigmaWithin);
  const cpk = Math.min(cpu, cpl);

  const pp = (usl - lsl) / (6 * sigmaOverall);
  const ppu = (usl - mean) / (3 * sigmaOverall);
  const ppl = (mean - lsl) / (3 * sigmaOverall);
  const ppk = Math.min(ppu, ppl);

  const target = (usl + lsl) / 2;
  const tau = Math.hypot(sigmaOverall, mean - target);
  const cpm = (usl - lsl) / (6 * Math.max(tau, 1e-9));

  const zShort = 3 * cpk;
  const zLong = 3 * ppk;

  const oosShort =
    Math.max(0, 1 - normalCdf(usl, mean, sigmaWithin)) +
    Math.max(0, normalCdf(lsl, mean, sigmaWithin));
  const oosLong =
    Math.max(0, 1 - normalCdf(usl, mean, sigmaOverall)) +
    Math.max(0, normalCdf(lsl, mean, sigmaOverall));

  const dpmoShort = Math.min(1_000_000, Math.max(0, oosShort * 1_000_000));
  const dpmoLong = Math.min(1_000_000, Math.max(0, oosLong * 1_000_000));
  const yieldShortPct = Math.max(0, Math.min(100, (1 - oosShort) * 100));
  const yieldLongPct = Math.max(0, Math.min(100, (1 - oosLong) * 100));
  const zBench = oosLong > 0 && oosLong < 1 ? normalInvCdf(1 - oosLong) : zLong;

  let status: CapabilityResult['status'] = 'incapable';
  if (cpk >= 1.33 && ppk >= 1.33) {
    status = 'capable';
  } else if (cpk >= 1.0 && ppk >= 1.0) {
    status = 'marginal';
  }

  const driftWarning = cpk - ppk >= 0.25;

  return {
    usl,
    lsl,
    mean,
    sigmaWithin,
    sigmaBetween,
    sigmaOverall,
    cp,
    cpk,
    cpm,
    cpu,
    cpl,
    pp,
    ppk,
    zShort,
    zLong,
    zBench,
    dpmoShort,
    dpmoLong,
    yieldShortPct,
    yieldLongPct,
    status,
    driftWarning,
  };
}

/**
 * Parses raw engineering measurement data into exact short-term (R-bar/d2 or MR-bar/1.128)
 * and overall (sample standard deviation s) capability estimates.
 */
export function calculateCapabilityFromRawData(
  samples: number[],
  usl: number,
  lsl: number,
  subgroupSize = 5,
): {
  valid: boolean;
  count: number;
  input: CapabilityInput;
  result: CapabilityResult;
  min: number;
  max: number;
} {
  const clean = samples.filter((v) => Number.isFinite(v));
  if (clean.length < 4) {
    const fallbackInput: CapabilityInput = {
      usl,
      lsl,
      mean: (usl + lsl) / 2,
      sigmaWithin: Math.max((usl - lsl) / 12, 0.1),
      sigmaBetween: 0,
    };
    return {
      valid: false,
      count: clean.length,
      input: fallbackInput,
      result: calculateCapability(fallbackInput),
      min: clean.length ? Math.min(...clean) : lsl,
      max: clean.length ? Math.max(...clean) : usl,
    };
  }

  const n = clean.length;
  const mean = clean.reduce((a, b) => a + b, 0) / n;
  const variance = clean.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / (n - 1);
  const sOverall = Math.max(Math.sqrt(variance), 1e-6);

  // Estimate within-subgroup sigma via R-bar / d2 (or I-MR when subgroupSize <= 1 or insufficient subgroups)
  const k = Math.min(10, Math.max(1, Math.round(subgroupSize)));
  let sWithin = sOverall;
  if (k >= 2 && Math.floor(n / k) >= 2) {
    const numSubgroups = Math.floor(n / k);
    let rSum = 0;
    for (let g = 0; g < numSubgroups; g += 1) {
      const slice = clean.slice(g * k, (g + 1) * k);
      rSum += Math.max(...slice) - Math.min(...slice);
    }
    const rBar = rSum / numSubgroups;
    const d2 = (SPC_CONSTANTS[k] ?? SPC_CONSTANTS[5]).d2;
    sWithin = Math.max(rBar / d2, 1e-6);
  } else {
    let mrSum = 0;
    for (let i = 1; i < n; i += 1) {
      mrSum += Math.abs(clean[i] - clean[i - 1]);
    }
    const mrBar = mrSum / (n - 1);
    sWithin = Math.max(mrBar / 1.128, 1e-6);
  }

  const sWithinCapped = Math.min(sWithin, sOverall);
  const sBetween = Math.sqrt(Math.max(0, sOverall * sOverall - sWithinCapped * sWithinCapped));

  const input: CapabilityInput = {
    usl,
    lsl,
    mean,
    sigmaWithin: sWithinCapped,
    sigmaBetween: sBetween,
  };
  return {
    valid: true,
    count: n,
    input,
    result: calculateCapability(input),
    min: Math.min(...clean),
    max: Math.max(...clean),
  };
}

/**
 * Standard AIAG/ASTM control chart constants for subgroup size n = 2..10.
 */
export const SPC_CONSTANTS: Record<number, { a2: number; d3: number; d4: number; d2: number }> = {
  2: { a2: 1.88, d3: 0, d4: 3.267, d2: 1.128 },
  3: { a2: 1.023, d3: 0, d4: 2.574, d2: 1.693 },
  4: { a2: 0.729, d3: 0, d4: 2.282, d2: 2.059 },
  5: { a2: 0.577, d3: 0, d4: 2.114, d2: 2.326 },
  6: { a2: 0.483, d3: 0, d4: 2.004, d2: 2.534 },
  7: { a2: 0.419, d3: 0.076, d4: 1.924, d2: 2.704 },
  8: { a2: 0.373, d3: 0.136, d4: 1.864, d2: 2.847 },
  9: { a2: 0.337, d3: 0.184, d4: 1.816, d2: 2.97 },
  10: { a2: 0.308, d3: 0.223, d4: 1.777, d2: 3.078 },
};

/**
 * SPC Xbar-R calculator with mandatory R-chart stability pre-check
 * followed by full Western Electric / Nelson 8-rule detection on Xbar.
 */
export function calculateSpcXbarR(
  subgroups: { xbar: number; r: number }[],
  subgroupSize: number,
): SpcResult {
  const n = Math.min(10, Math.max(2, Math.round(subgroupSize)));
  const constants = SPC_CONSTANTS[n] ?? SPC_CONSTANTS[5];
  const count = Math.max(subgroups.length, 1);

  const xbarSeries = subgroups.map((s) => s.xbar);
  const rSeries = subgroups.map((s) => Math.max(0, s.r));

  const xDoubleBar = xbarSeries.reduce((acc, v) => acc + v, 0) / count;
  const rBar = rSeries.reduce((acc, v) => acc + v, 0) / count;

  const uclR = constants.d4 * rBar;
  const lclR = constants.d3 * rBar;
  const uclX = xDoubleBar + constants.a2 * rBar;
  const lclX = xDoubleBar - constants.a2 * rBar;
  const sigmaXbar = Math.max((uclX - xDoubleBar) / 3, 1e-6);

  // Stage 1: R-chart pre-check
  const rViolations: SpcViolation[] = [];
  rSeries.forEach((val, idx) => {
    if (val > uclR || (lclR > 0 && val < lclR)) {
      rViolations.push({
        ruleId: 1,
        ruleName: 'R图越界：组内变异失控',
        pointIndex: idx,
        chart: 'R',
      });
    }
  });

  const rChartStable = rViolations.length === 0;
  const xbarValidityWarning = !rChartStable;

  // Stage 2: Western Electric / Nelson 8 rules on Xbar
  const xViolations: SpcViolation[] = [];
  const pushViolation = (ruleId: number, ruleName: string, pointIndex: number) => {
    xViolations.push({ ruleId, ruleName, pointIndex, chart: 'Xbar' });
  };

  const zScores = xbarSeries.map((v) => (v - xDoubleBar) / sigmaXbar);

  for (let i = 0; i < zScores.length; i += 1) {
    const z = zScores[i];

    // Rule 1: 1 point beyond 3 sigma
    if (Math.abs(z) > 3) {
      pushViolation(1, '规则1：单点超出±3σ控制限', i);
    }

    // Rule 2: 9 consecutive points on same side of CL
    if (i >= 8) {
      const slice = zScores.slice(i - 8, i + 1);
      if (slice.every((v) => v > 0) || slice.every((v) => v < 0)) {
        pushViolation(2, '规则2：连续9点位于中心线同侧', i);
      }
    }

    // Rule 3: 6 consecutive points strictly increasing or decreasing
    if (i >= 5) {
      const slice = xbarSeries.slice(i - 5, i + 1);
      let inc = true;
      let dec = true;
      for (let k = 1; k < slice.length; k += 1) {
        if (slice[k] <= slice[k - 1]) inc = false;
        if (slice[k] >= slice[k - 1]) dec = false;
      }
      if (inc || dec) {
        pushViolation(3, '规则3：连续6点持续递增或递减', i);
      }
    }

    // Rule 4: 14 consecutive points alternating up and down
    if (i >= 13) {
      const slice = xbarSeries.slice(i - 13, i + 1);
      let alternating = true;
      for (let k = 1; k < slice.length - 1; k += 1) {
        const d1 = slice[k] - slice[k - 1];
        const d2 = slice[k + 1] - slice[k];
        if (d1 * d2 >= 0) {
          alternating = false;
          break;
        }
      }
      if (alternating) {
        pushViolation(4, '规则4：连续14点上下交替波动', i);
      }
    }

    // Rule 5: 2 out of 3 consecutive points beyond 2 sigma on same side
    if (i >= 2) {
      const slice = zScores.slice(i - 2, i + 1);
      const upper2 = slice.filter((v) => v > 2).length;
      const lower2 = slice.filter((v) => v < -2).length;
      if ((upper2 >= 2 && z > 2) || (lower2 >= 2 && z < -2)) {
        pushViolation(5, '规则5：连续3点中有2点超出同侧±2σ', i);
      }
    }

    // Rule 6: 4 out of 5 consecutive points beyond 1 sigma on same side
    if (i >= 4) {
      const slice = zScores.slice(i - 4, i + 1);
      const upper1 = slice.filter((v) => v > 1).length;
      const lower1 = slice.filter((v) => v < -1).length;
      if ((upper1 >= 4 && z > 1) || (lower1 >= 4 && z < -1)) {
        pushViolation(6, '规则6：连续5点中有4点超出同侧±1σ', i);
      }
    }

    // Rule 7: 15 consecutive points within ±1 sigma
    if (i >= 14) {
      const slice = zScores.slice(i - 14, i + 1);
      if (slice.every((v) => Math.abs(v) < 1)) {
        pushViolation(7, '规则7：连续15点落在±1σ内（分层）', i);
      }
    }

    // Rule 8: 8 consecutive points beyond ±1 sigma on either side
    if (i >= 7) {
      const slice = zScores.slice(i - 7, i + 1);
      if (slice.every((v) => Math.abs(v) > 1)) {
        pushViolation(8, '规则8：连续8点落在±1σ之外（混合）', i);
      }
    }
  }

  return {
    subgroupSize: n,
    constants,
    xbarSeries,
    rSeries,
    xDoubleBar,
    rBar,
    uclX,
    lclX,
    sigmaXbar,
    uclR,
    lclR,
    rChartStable,
    xbarValidityWarning,
    rViolations,
    xViolations,
    overallStable: rChartStable && xViolations.length === 0,
  };
}

/**
 * Exact two-sample Student's t-test (Welch default, optional pooled).
 */
export function calculateTwoSampleTTest(input: TTestInput): TTestResult {
  const n1 = Math.max(2, Math.round(input.n1));
  const n2 = Math.max(2, Math.round(input.n2));
  const sd1 = Math.max(input.sd1, 1e-6);
  const sd2 = Math.max(input.sd2, 1e-6);
  const alpha = Math.min(0.2, Math.max(0.001, input.alpha));
  const diff = input.mean1 - input.mean2;

  const v1 = (sd1 * sd1) / n1;
  const v2 = (sd2 * sd2) / n2;

  let se: number;
  let df: number;

  if (input.pooled) {
    const sp2 = ((n1 - 1) * sd1 * sd1 + (n2 - 1) * sd2 * sd2) / (n1 + n2 - 2);
    se = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
    df = n1 + n2 - 2;
  } else {
    se = Math.sqrt(v1 + v2);
    const num = (v1 + v2) * (v1 + v2);
    const den = (v1 * v1) / (n1 - 1) + (v2 * v2) / (n2 - 1);
    df = Math.max(1, num / den);
  }

  const tStat = diff / se;
  const pValue = studentTTwoTailedPValue(tStat, df);
  const criticalT = studentTCritical(alpha, df);
  const rejectH0 = pValue < alpha;

  const margin = criticalT * se;
  const pooledSd = Math.sqrt(((n1 - 1) * sd1 * sd1 + (n2 - 1) * sd2 * sd2) / (n1 + n2 - 2));
  const cohensD = diff / Math.max(pooledSd, 1e-6);

  return {
    diff,
    se,
    tStat,
    df,
    pValue,
    criticalT,
    rejectH0,
    ciLower: diff - margin,
    ciUpper: diff + margin,
    cohensD,
  };
}

/**
 * Exact 2^2 full factorial DOE main effects and AB interaction engine.
 */
export function calculateDoe2x2(input: Doe2x2Input): Doe2x2Result {
  const { y00, y10, y01, y11 } = input;
  const meanALow = (y00 + y01) / 2;
  const meanAHigh = (y10 + y11) / 2;
  const meanBLow = (y00 + y10) / 2;
  const meanBHigh = (y01 + y11) / 2;

  const effectA = meanAHigh - meanALow;
  const effectB = meanBHigh - meanBLow;
  // Standard Yates contrast for AB interaction: ((y11 - y01) - (y10 - y00)) / 2
  const interactionAB = (y11 - y01 - (y10 - y00)) / 2;
  const grandMean = (y00 + y10 + y01 + y11) / 4;

  const corners = [
    { label: `${input.factorALow} / ${input.factorBLow}`, value: y00 },
    { label: `${input.factorAHigh} / ${input.factorBLow}`, value: y10 },
    { label: `${input.factorALow} / ${input.factorBHigh}`, value: y01 },
    { label: `${input.factorAHigh} / ${input.factorBHigh}`, value: y11 },
  ];
  const bestCorner = corners.reduce((best, cur) => (cur.value > best.value ? cur : best), corners[0]);

  // Lines cross if sign of (y01 - y00) differs from sign of (y11 - y10)
  const diffAtALow = y01 - y00;
  const diffAtAHigh = y11 - y10;
  const linesCross = diffAtALow * diffAtAHigh < 0;

  const maxMain = Math.max(Math.abs(effectA), Math.abs(effectB), 1e-6);
  const ratio = Math.abs(interactionAB) / maxMain;
  let interactionStrength: Doe2x2Result['interactionStrength'] = 'negligible';
  if (linesCross || ratio >= 0.4) {
    interactionStrength = 'strong';
  } else if (ratio >= 0.15) {
    interactionStrength = 'moderate';
  }

  return {
    meanALow,
    meanAHigh,
    meanBLow,
    meanBHigh,
    effectA,
    effectB,
    interactionAB,
    grandMean,
    bestCorner,
    linesCross,
    interactionStrength,
  };
}

/**
 * FMEA risk evaluation with mandatory Severity >= 9 priority override
 * (aligned with Black Belt syllabus & AIAG-VDA AP logic).
 */
export function evaluateFmea(items: FmeaItem[]): EvaluatedFmeaItem[] {
  const clampRating = (v: number) => Math.min(10, Math.max(1, Math.round(v)));
  const evaluated = items.map((item) => {
    const s = clampRating(item.severity);
    const o = clampRating(item.occurrence);
    const d = clampRating(item.detection);
    const oAfter = clampRating(item.occurrenceAfter);
    const dAfter = clampRating(item.detectionAfter);

    const rpnBefore = s * o * d;
    const rpnAfter = s * oAfter * dAfter;
    const reductionPct = rpnBefore > 0 ? ((rpnBefore - rpnAfter) / rpnBefore) * 100 : 0;
    const severityOverride = s >= 9;

    let priority: EvaluatedFmeaItem['priority'] = 'LOW';
    if (severityOverride || rpnBefore >= 120) {
      priority = 'HIGH';
    } else if (rpnBefore >= 60) {
      priority = 'MEDIUM';
    }

    return {
      ...item,
      severity: s,
      occurrence: o,
      detection: d,
      occurrenceAfter: oAfter,
      detectionAfter: dAfter,
      rpnBefore,
      rpnAfter,
      reductionPct,
      severityOverride,
      priority,
    };
  });

  // Sort: S>=9 safety/regulatory override first, then RPN descending
  return evaluated.sort((a, b) => {
    if (a.severityOverride !== b.severityOverride) {
      return a.severityOverride ? -1 : 1;
    }
    return b.rpnBefore - a.rpnBefore;
  });
}

/**
 * SPC Average Run Length (ARL) detection power curve for a 3-sigma Xbar chart
 * under sustained mean shifts k = 0..3 sigma with subgroup size n.
 */
export function calculateSpcArlCurve(subgroupSize: number): SpcArlPoint[] {
  const n = Math.min(10, Math.max(1, Math.round(subgroupSize)));
  const sqrtN = Math.sqrt(n);
  const shifts = [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0];
  return shifts.map((k) => {
    const pUpper = 1 - normalCdf(3 - k * sqrtN);
    const pLower = normalCdf(-3 - k * sqrtN);
    const detectProb = Math.min(1, Math.max(1e-6, pUpper + pLower));
    return {
      shiftSigma: k,
      detectProb,
      arl: 1 / detectProb,
    };
  });
}

/**
 * Two-sample mean comparison sample size & statistical power calculator.
 */
export function calculatePowerSampleSize(
  delta: number,
  sigma: number,
  alpha: number,
  targetPower: number,
): PowerSampleSizeResult {
  const d = Math.max(Math.abs(delta), 1e-4);
  const s = Math.max(sigma, 1e-4);
  const a = Math.min(0.2, Math.max(0.001, alpha));
  const pwr = Math.min(0.995, Math.max(0.5, targetPower));

  const zAlpha = normalInvCdf(1 - a / 2);
  const zBeta = normalInvCdf(pwr);
  const rawN = (2 * s * s * Math.pow(zAlpha + zBeta, 2)) / (d * d);
  const requiredNPerGroup = Math.max(2, Math.ceil(rawN));

  // Recompute actual power at integer requiredNPerGroup
  const ncp = d / (s * Math.sqrt(2 / requiredNPerGroup));
  const actualPower = Math.min(
    0.9999,
    Math.max(0, 1 - normalCdf(zAlpha - ncp) + normalCdf(-zAlpha - ncp)),
  );

  return {
    requiredNPerGroup,
    totalSamples: requiredNPerGroup * 2,
    actualPower,
    zAlpha,
    zBeta,
  };
}

export function calculatePowerCurve(
  sigma: number,
  alpha: number,
  nPerGroup: number,
  maxDelta: number,
): { delta: number; power: number }[] {
  const s = Math.max(sigma, 1e-4);
  const n = Math.max(2, Math.round(nPerGroup));
  const zAlpha = normalInvCdf(1 - Math.min(0.2, Math.max(0.001, alpha)) / 2);
  const span = Math.max(maxDelta, 0.5);
  const pts: { delta: number; power: number }[] = [];
  for (let i = 0; i <= 40; i += 1) {
    const delta = (i / 40) * span;
    const ncp = delta / (s * Math.sqrt(2 / n));
    const power = Math.min(1, Math.max(0, 1 - normalCdf(zAlpha - ncp) + normalCdf(-zAlpha - ncp)));
    pts.push({ delta, power });
  }
  return pts;
}

/**
 * AIAG MSA 4th Edition Gage R&R (ANOVA variance component model).
 */
export function calculateGageRR(
  ev: number,
  av: number,
  pv: number,
  tolerance: number,
): GageRRResult {
  const safeEv = Math.max(ev, 0.0001);
  const safeAv = Math.max(av, 0);
  const safePv = Math.max(pv, 0.0001);
  const safeTol = Math.max(tolerance, 0.01);

  const varEv = safeEv * safeEv;
  const varAv = safeAv * safeAv;
  const varGrr = varEv + varAv;
  const varPv = safePv * safePv;
  const varTv = varGrr + varPv;

  const grr = Math.sqrt(varGrr);
  const tv = Math.sqrt(varTv);

  const varContribEvPct = (varEv / varTv) * 100;
  const varContribAvPct = (varAv / varTv) * 100;
  const varContribGrrPct = (varGrr / varTv) * 100;
  const varContribPvPct = (varPv / varTv) * 100;

  const studyVarEvPct = (safeEv / tv) * 100;
  const studyVarAvPct = (safeAv / tv) * 100;
  const studyVarGrrPct = (grr / tv) * 100;
  const studyVarPvPct = (safePv / tv) * 100;
  const toleranceGrrPct = ((6 * grr) / safeTol) * 100;

  const ndc = Math.max(1, Math.floor(1.41 * (safePv / grr)));

  let verdict: GageRRResult['verdict'] = 'unacceptable';
  if (studyVarGrrPct < 10 && ndc >= 5) {
    verdict = 'acceptable';
  } else if (studyVarGrrPct <= 30) {
    verdict = 'marginal';
  }

  let primaryDriver: GageRRResult['primaryDriver'] = 'balanced';
  if (safeEv > safeAv * 1.25) primaryDriver = 'repeatability';
  else if (safeAv > safeEv * 1.25) primaryDriver = 'reproducibility';

  return {
    ev: safeEv,
    av: safeAv,
    grr,
    pv: safePv,
    tv,
    varContribEvPct,
    varContribAvPct,
    varContribGrrPct,
    varContribPvPct,
    studyVarEvPct,
    studyVarAvPct,
    studyVarGrrPct,
    studyVarPvPct,
    toleranceGrrPct,
    ndc,
    verdict,
    primaryDriver,
  };
}

/**
 * Attribute MSA Cohen's Kappa agreement matrix calculator.
 * tp: true Pass judged Pass; tn: true Fail judged Fail;
 * fp: true Fail misjudged Pass (false accept / beta risk);
 * fn: true Pass misjudged Fail (false reject / alpha risk).
 */
export function calculateAttributeKappa(
  tp: number,
  fp: number,
  fn: number,
  tn: number,
): KappaResult {
  const a = Math.max(0, Math.round(tp));
  const b = Math.max(0, Math.round(fp));
  const c = Math.max(0, Math.round(fn));
  const d = Math.max(0, Math.round(tn));
  const total = Math.max(1, a + b + c + d);

  const po = (a + d) / total;
  const pJudgePass = (a + b) / total;
  const pRefPass = (a + c) / total;
  const pJudgeFail = (c + d) / total;
  const pRefFail = (b + d) / total;
  const pe = pJudgePass * pRefPass + pJudgeFail * pRefFail;

  const kappa = pe >= 0.999999 ? (po >= 0.999999 ? 1 : 0) : (po - pe) / (1 - pe);
  const falseAcceptRate = b + d > 0 ? b / (b + d) : 0;
  const falseRejectRate = a + c > 0 ? c / (a + c) : 0;

  let verdict: KappaResult['verdict'] = 'unacceptable';
  if (kappa >= 0.9) verdict = 'excellent';
  else if (kappa >= 0.75) verdict = 'acceptable';

  return {
    total,
    observedAgreement: po,
    expectedAgreement: pe,
    kappa,
    falseAcceptRate,
    falseRejectRate,
    verdict,
  };
}

/**
 * Lean & Six Sigma DPMO / Sigma Level calculator (Motorola 1.5 sigma shift convention).
 */
export function calculateDpmoSigma(
  defects: number,
  units: number,
  opportunitiesPerUnit: number,
): DpmoSigmaResult {
  const safeUnits = Math.max(1, units);
  const safeOpp = Math.max(1, opportunitiesPerUnit);
  const safeDefects = Math.max(0, defects);
  const dpu = safeDefects / safeUnits;
  const dpo = Math.min(0.999999, Math.max(0, safeDefects / (safeUnits * safeOpp)));
  const dpmo = dpo * 1_000_000;
  const yieldPct = Math.max(0, Math.min(100, (1 - dpo) * 100));
  const zLong = dpo <= 1e-12 ? 6.0 : normalInvCdf(1 - dpo);
  const zShort = zLong + 1.5;
  return { dpu, dpo, dpmo, yieldPct, zLong, zShort };
}

export function sigmaToDpmo(zShort: number): { dpmo: number; yieldPct: number; zLong: number } {
  const zLong = zShort - 1.5;
  const dpo = Math.max(0, 1 - normalCdf(zLong));
  return {
    dpmo: dpo * 1_000_000,
    yieldPct: (1 - dpo) * 100,
    zLong,
  };
}

export function calculateRty(stepYieldsPct: number[]): RtyResult {
  const clean = stepYieldsPct.length > 0 ? stepYieldsPct.map((y) => Math.min(100, Math.max(1, y))) : [100];
  let product = 1;
  let bottleneckIndex = 0;
  let bottleneckYieldPct = clean[0];
  clean.forEach((y, idx) => {
    product *= y / 100;
    if (y < bottleneckYieldPct) {
      bottleneckYieldPct = y;
      bottleneckIndex = idx;
    }
  });
  const rtyPct = product * 100;
  return {
    rtyPct,
    firstStepPct: clean[0],
    cumulativeLossPct: Math.max(0, 100 - rtyPct),
    bottleneckIndex,
    bottleneckYieldPct,
  };
}

export function calculateOee(
  availabilityPct: number,
  performancePct: number,
  qualityPct: number,
): OeeResult {
  const a = Math.min(100, Math.max(0, availabilityPct));
  const p = Math.min(100, Math.max(0, performancePct));
  const q = Math.min(100, Math.max(0, qualityPct));
  const oeePct = (a / 100) * (p / 100) * (q / 100) * 100;
  let primaryLoss: OeeResult['primaryLoss'] = 'availability';
  if (p <= a && p <= q) primaryLoss = 'performance';
  else if (q <= a && q <= p) primaryLoss = 'quality';
  return {
    oeePct,
    worldClassGapPct: Math.max(0, 85 - oeePct),
    primaryLoss,
  };
}

/**
 * Exact upper-tail F-distribution p-value P(F_{df1, df2} >= fStat)
 * via regularized incomplete beta function I_x(df2/2, df1/2).
 */
export function fDistUpperTailPValue(fStat: number, df1: number, df2: number): number {
  if (!Number.isFinite(fStat) || fStat <= 0) return 1;
  if (df1 <= 0 || df2 <= 0) return 1;
  const x = df2 / (df2 + df1 * fStat);
  return Math.min(1, Math.max(0, regularizedIncompleteBeta(x, df2 / 2, df1 / 2)));
}

function quantileSorted(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/**
 * Exact Minitab-grade One-Way ANOVA with per-group 95% pooled CIs,
 * box-plot quartiles, exact F p-value, R-sq / R-sq(adj), and simultaneous pairwise comparisons.
 */
export function calculateOneWayAnova(
  rawGroups: { name: string; values: number[] }[],
  alpha = 0.05,
): AnovaResult {
  const validGroups = rawGroups
    .map((g) => ({
      name: g.name,
      values: g.values.filter((v) => Number.isFinite(v)),
    }))
    .filter((g) => g.values.length >= 2);

  const k = validGroups.length;
  const allVals = validGroups.flatMap((g) => g.values);
  const totalN = allVals.length;
  if (k < 2 || totalN <= k) {
    return {
      groups: [],
      grandMean: 0,
      totalN,
      dfFactor: 0,
      dfError: 0,
      dfTotal: 0,
      ssFactor: 0,
      ssError: 0,
      ssTotal: 0,
      msFactor: 0,
      msError: 0,
      fStat: 0,
      pValue: 1,
      rejectH0: false,
      rSqPct: 0,
      rSqAdjPct: 0,
      pooledSd: 0,
      pairwise: [],
    };
  }

  const grandMean = allVals.reduce((acc, v) => acc + v, 0) / totalN;
  const dfFactor = k - 1;
  const dfError = totalN - k;
  const dfTotal = totalN - 1;

  let ssFactor = 0;
  let ssError = 0;

  const groupStats = validGroups.map((g) => {
    const n = g.values.length;
    const mean = g.values.reduce((acc, v) => acc + v, 0) / n;
    const ssWithin = g.values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
    const sd = Math.sqrt(ssWithin / Math.max(1, n - 1));
    ssFactor += n * (mean - grandMean) ** 2;
    ssError += ssWithin;
    const sorted = [...g.values].sort((a, b) => a - b);
    return {
      name: g.name,
      n,
      mean,
      sd,
      min: sorted[0],
      q1: quantileSorted(sorted, 0.25),
      median: quantileSorted(sorted, 0.5),
      q3: quantileSorted(sorted, 0.75),
      max: sorted[sorted.length - 1],
    };
  });

  const ssTotal = ssFactor + ssError;
  const msFactor = ssFactor / dfFactor;
  const msError = Math.max(ssError / dfError, 1e-12);
  const pooledSd = Math.sqrt(msError);
  const fStat = msFactor / msError;
  const pValue = fDistUpperTailPValue(fStat, dfFactor, dfError);
  const rSq = ssTotal > 0 ? ssFactor / ssTotal : 0;
  const rSqAdj = Math.max(0, 1 - (1 - rSq) * (dfTotal / dfError));

  const tIndiv = studentTCritical(alpha, dfError);
  const groups: AnovaGroupSummary[] = groupStats.map((g) => {
    const half = tIndiv * (pooledSd / Math.sqrt(g.n));
    return {
      ...g,
      ciLower: g.mean - half,
      ciUpper: g.mean + half,
    };
  });

  // Simultaneous pairwise comparisons (Bonferroni-adjusted exact Student-t family-wise error control)
  const pairCount = (k * (k - 1)) / 2;
  const familyAlpha = Math.max(1e-5, alpha / Math.max(1, pairCount));
  const tSimultaneous = studentTCritical(familyAlpha, dfError);
  const pairwise: AnovaPairwiseComparison[] = [];

  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      const a = groups[i];
      const b = groups[j];
      const diff = a.mean - b.mean;
      const seDiff = pooledSd * Math.sqrt(1 / a.n + 1 / b.n);
      const margin = tSimultaneous * seDiff;
      const ciLower = diff - margin;
      const ciUpper = diff + margin;
      pairwise.push({
        groupA: a.name,
        groupB: b.name,
        diff,
        ciLower,
        ciUpper,
        significant: ciLower > 0 || ciUpper < 0,
      });
    }
  }

  return {
    groups,
    grandMean,
    totalN,
    dfFactor,
    dfError,
    dfTotal,
    ssFactor,
    ssError,
    ssTotal,
    msFactor,
    msError,
    fStat,
    pValue,
    rejectH0: pValue < alpha,
    rSqPct: rSq * 100,
    rSqAdjPct: rSqAdj * 100,
    pooledSd,
    pairwise,
  };
}

/**
 * Exact OLS Simple Linear Regression with Minitab residual diagnostics:
 * slope/intercept, R², R²_adj, S, F-test, Durbin-Watson, outlier detection (|z|>2.2),
 * quadratic curvature diagnostic, and heteroscedasticity funnel diagnostic.
 */
export function calculateLinearRegression(points: RegressionPoint[]): RegressionResult {
  const clean = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = clean.length;
  if (n < 3) {
    return {
      n,
      beta0: 0,
      beta1: 0,
      r: 0,
      rSqPct: 0,
      rSqAdjPct: 0,
      s: 0,
      fStat: 0,
      pValue: 1,
      tSlope: 0,
      pSlope: 1,
      durbinWatson: 2,
      fitted: [],
      residuals: [],
      stdResiduals: [],
      curvatureWarning: false,
      heteroscedasticityWarning: false,
      outlierIndices: [],
    };
  }

  const meanX = clean.reduce((acc, p) => acc + p.x, 0) / n;
  const meanY = clean.reduce((acc, p) => acc + p.y, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of clean) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  const safeSxx = Math.max(sxx, 1e-12);
  const beta1 = sxy / safeSxx;
  const beta0 = meanY - beta1 * meanX;
  const r = syy > 1e-12 ? sxy / Math.sqrt(safeSxx * syy) : 0;
  const rSq = Math.min(1, Math.max(0, r * r));
  const dfError = n - 2;
  const rSqAdj = Math.max(0, 1 - ((1 - rSq) * (n - 1)) / dfError);

  const fitted = clean.map((p) => beta0 + beta1 * p.x);
  const residuals = clean.map((p, i) => p.y - fitted[i]);
  const ssError = residuals.reduce((acc, e) => acc + e * e, 0);
  const ssReg = Math.max(0, syy - ssError);
  const msError = Math.max(ssError / dfError, 1e-12);
  const s = Math.sqrt(msError);

  const fStat = ssReg / msError;
  const pValue = fDistUpperTailPValue(fStat, 1, dfError);
  const seSlope = s / Math.sqrt(safeSxx);
  const tSlope = beta1 / Math.max(seSlope, 1e-12);
  const pSlope = studentTTwoTailedPValue(tSlope, dfError);

  // Standardized residuals & high-residual outlier flagging
  const stdResiduals = residuals.map((e, i) => {
    const hi = 1 / n + (clean[i].x - meanX) ** 2 / safeSxx;
    const denom = s * Math.sqrt(Math.max(1 - hi, 0.05));
    return e / Math.max(denom, 1e-9);
  });
  const outlierIndices = stdResiduals
    .map((z, idx) => (Math.abs(z) >= 2.2 ? idx : -1))
    .filter((idx) => idx >= 0);

  // Durbin-Watson statistic for residual autocorrelation (ordered by X)
  const orderByX = clean.map((p, idx) => ({ x: p.x, e: residuals[idx] })).sort((a, b) => a.x - b.x);
  let diffSqSum = 0;
  for (let i = 1; i < orderByX.length; i += 1) {
    diffSqSum += (orderByX[i].e - orderByX[i - 1].e) ** 2;
  }
  const durbinWatson = ssError > 1e-12 ? diffSqSum / ssError : 2;

  // Curvature check: correlation between residuals and centered (x - meanX)^2
  const z2 = clean.map((p) => (p.x - meanX) ** 2);
  const meanZ2 = z2.reduce((a, b) => a + b, 0) / n;
  let sz2e = 0;
  let sz2z2 = 0;
  for (let i = 0; i < n; i += 1) {
    const dz = z2[i] - meanZ2;
    sz2e += dz * residuals[i];
    sz2z2 += dz * dz;
  }
  const rCurv = ssError > 1e-12 && sz2z2 > 1e-12 ? Math.abs(sz2e) / Math.sqrt(ssError * sz2z2) : 0;
  const curvatureWarning = n >= 6 && rCurv > 0.62;

  // Heteroscedasticity (funnel) check: correlation between |residuals| and fitted values
  const absE = residuals.map((e) => Math.abs(e));
  const meanAbsE = absE.reduce((a, b) => a + b, 0) / n;
  const meanFit = fitted.reduce((a, b) => a + b, 0) / n;
  let sfAbs = 0;
  let sff = 0;
  let saa = 0;
  for (let i = 0; i < n; i += 1) {
    const df = fitted[i] - meanFit;
    const da = absE[i] - meanAbsE;
    sfAbs += df * da;
    sff += df * df;
    saa += da * da;
  }
  const rFunnel = sff > 1e-12 && saa > 1e-12 ? Math.abs(sfAbs) / Math.sqrt(sff * saa) : 0;
  const heteroscedasticityWarning = n >= 6 && rFunnel > 0.6 && !curvatureWarning;

  return {
    n,
    beta0,
    beta1,
    r,
    rSqPct: rSq * 100,
    rSqAdjPct: rSqAdj * 100,
    s,
    fStat,
    pValue,
    tSlope,
    pSlope,
    durbinWatson,
    fitted,
    residuals,
    stdResiduals,
    curvatureWarning,
    heteroscedasticityWarning,
    outlierIndices,
  };
}


