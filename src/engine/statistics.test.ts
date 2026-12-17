import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCapability,
  calculateDoe2x2,
  calculateSpcXbarR,
  calculateTwoSampleTTest,
  evaluateFmea,
  normalCdf,
  studentTCritical,
  studentTTwoTailedPValue,
} from './statistics';

test('normalCdf matches standard normal quantiles', () => {
  assert.ok(Math.abs(normalCdf(0) - 0.5) < 1e-6);
  assert.ok(Math.abs(normalCdf(1.959964) - 0.975) < 1e-5);
  assert.ok(Math.abs(normalCdf(3) - 0.9986501) < 1e-5);
  assert.ok(Math.abs(normalCdf(-3) - 0.0013499) < 1e-5);
});

test('exact Student-t p-value avoids Z-approximation error at small df (Red-Team A3)', () => {
  // Textbook check: df=8, t=2.3060 => two-tailed p = 0.0500
  const pAtCrit = studentTTwoTailedPValue(2.306, 8);
  assert.ok(Math.abs(pAtCrit - 0.05) < 1e-3, `Expected ~0.05, got ${pAtCrit}`);

  // Red-Team counterexample: df=8, t=2.01 => Z-approx wrongly gives ~0.044 (<0.05), true t gives ~0.079 (>0.05)
  const pCounter = studentTTwoTailedPValue(2.01, 8);
  assert.ok(pCounter > 0.075 && pCounter < 0.083, `Expected ~0.079, got ${pCounter}`);

  const crit8 = studentTCritical(0.05, 8);
  assert.ok(Math.abs(crit8 - 2.306) < 1e-3, `Expected 2.306, got ${crit8}`);
});

test('capability engine separates short-term Cp/Cpk from long-term Pp/Ppk and guards bounds (Red-Team A2)', () => {
  const res = calculateCapability({
    usl: 56,
    lsl: 44,
    mean: 50,
    sigmaWithin: 1.0,
    sigmaBetween: 1.0,
  });
  assert.ok(Math.abs(res.cp - 2.0) < 1e-6);
  assert.ok(Math.abs(res.cpk - 2.0) < 1e-6);
  assert.ok(Math.abs(res.sigmaOverall - Math.SQRT2) < 1e-6);
  assert.ok(Math.abs(res.pp - 2.0 / Math.SQRT2) < 1e-6);
  assert.ok(res.cpk > res.ppk);
  assert.equal(res.driftWarning, true);

  // Boundary guard: USL <= LSL and negative Cpk when mean outside specs
  const inverted = calculateCapability({
    usl: 40,
    lsl: 50,
    mean: 60,
    sigmaWithin: 0,
    sigmaBetween: -1,
  });
  assert.ok(inverted.usl > inverted.lsl);
  assert.ok(Number.isFinite(inverted.cpk));
  assert.ok(inverted.cpk < 0);
  assert.equal(inverted.status, 'incapable');
});

test('SPC Xbar-R enforces R-chart pre-check and detects Western Electric rules (Red-Team A4)', () => {
  // Stable baseline
  const baseline = Array.from({ length: 20 }, (_, i) => ({
    xbar: 50 + (i % 2 === 0 ? 0.1 : -0.1),
    r: 1.0,
  }));
  const stableRes = calculateSpcXbarR(baseline, 5);
  assert.equal(stableRes.rChartStable, true);
  assert.equal(stableRes.xbarValidityWarning, false);

  // R-chart out-of-control invalidates Xbar limits
  const rSpike = baseline.map((pt, idx) => (idx === 10 ? { ...pt, r: 4.5 } : pt));
  const rOut = calculateSpcXbarR(rSpike, 5);
  assert.equal(rOut.rChartStable, false);
  assert.equal(rOut.xbarValidityWarning, true);
  assert.equal(rOut.overallStable, false);

  // Rule 2: 9 consecutive points above centerline
  const rule2Data = Array.from({ length: 20 }, (_, i) => ({
    xbar: i >= 10 ? 50.4 : 49.6,
    r: 1.0,
  }));
  const r2 = calculateSpcXbarR(rule2Data, 5);
  assert.ok(r2.xViolations.some((v) => v.ruleId === 2));

  // Rule 3: 6 consecutive strictly increasing points
  const rule3Data = Array.from({ length: 15 }, (_, i) => ({
    xbar: i >= 5 && i <= 10 ? 49 + (i - 5) * 0.25 : 50,
    r: 1.0,
  }));
  const r3 = calculateSpcXbarR(rule3Data, 5);
  assert.ok(r3.xViolations.some((v) => v.ruleId === 3));
});

test('two-sample t-test and 2^2 DOE compute exact effects and interaction crossing', () => {
  const tRes = calculateTwoSampleTTest({
    mean1: 52.01,
    sd1: 1.58,
    n1: 5,
    mean2: 50.0,
    sd2: 1.58,
    n2: 5,
    alpha: 0.05,
    pooled: true,
  });
  // df=8, t~2.01 => exact p~0.079 => fail to reject H0
  assert.equal(tRes.df, 8);
  assert.equal(tRes.rejectH0, false);
  assert.ok(tRes.pValue > 0.05);

  // Crossing interaction DOE
  const doe = calculateDoe2x2({
    factorAName: '温度',
    factorALow: '180°C',
    factorAHigh: '220°C',
    factorBName: '压力',
    factorBLow: '2bar',
    factorBHigh: '4bar',
    responseName: '良率(%)',
    y00: 70,
    y10: 90,
    y01: 92,
    y11: 72,
  });
  assert.equal(doe.effectA, 0);
  assert.equal(doe.effectB, 2);
  assert.equal(doe.interactionAB, -20);
  assert.equal(doe.linesCross, true);
  assert.equal(doe.interactionStrength, 'strong');
});

test('FMEA engine enforces Severity >= 9 priority override over higher raw RPN (Red-Team A4)', () => {
  const ranked = evaluateFmea([
    {
      id: 'b',
      category: 'Method',
      processStep: '涂装',
      failureMode: '轻微色差',
      failureEffect: '外观瑕疵',
      cause: '喷枪流速波动',
      severity: 3,
      occurrence: 4,
      detection: 4,
      action: '增加流量闭环',
      occurrenceAfter: 2,
      detectionAfter: 2,
    },
    {
      id: 'a',
      category: 'Machine',
      processStep: '制动装配',
      failureMode: '液压密封失效',
      failureEffect: '制动失灵安全隐患',
      cause: '扭矩不足',
      severity: 9,
      occurrence: 2,
      detection: 2,
      action: '引入防错伺服拧紧枪',
      occurrenceAfter: 1,
      detectionAfter: 1,
    },
  ]);

  assert.equal(ranked[0].id, 'a');
  assert.equal(ranked[0].severityOverride, true);
  assert.equal(ranked[0].rpnBefore, 36);
  assert.equal(ranked[0].rpnAfter, 9);
  assert.equal(ranked[0].reductionPct, 75);
  assert.equal(ranked[1].id, 'b');
  assert.equal(ranked[1].rpnBefore, 48);
});

test('new flagship statistical engines (normalInvCdf, raw capability, Gage R&R, Kappa, Power, ARL, DPMO/RTY/OEE) match textbook precision', async () => {
  const {
    normalInvCdf,
    calculateCapabilityFromRawData,
    calculateGageRR,
    calculateAttributeKappa,
    calculatePowerSampleSize,
    calculateSpcArlCurve,
    calculateDpmoSigma,
    calculateRty,
    calculateOee,
  } = await import('./statistics');

  // Acklam inverse normal quantile precision
  assert.ok(Math.abs(normalInvCdf(0.975) - 1.959964) < 1e-5);
  assert.ok(Math.abs(normalInvCdf(0.5) - 0) < 1e-9);
  assert.ok(Math.abs(normalInvCdf(0.9986501) - 3.0) < 1e-4);

  // Raw data capability & Taguchi Cpm
  const rawSamples = [10.1, 10.0, 9.9, 10.2, 9.8, 10.0, 10.1, 9.9, 10.0, 10.0];
  const rawCap = calculateCapabilityFromRawData(rawSamples, 10.6, 9.4);
  assert.equal(rawCap.valid, true);
  assert.equal(rawCap.count, 10);
  assert.ok(rawCap.result.cp > 1.2 && rawCap.result.cpm > 1.2);
  assert.ok(Number.isFinite(rawCap.result.zBench));

  // Gage R&R ANOVA decomposition invariant: %Contribution sums to 100%, %StudyVar > 100%
  const grr = calculateGageRR(0.15, 0.12, 1.0, 6.0);
  assert.ok(Math.abs(grr.varContribGrrPct + grr.varContribPvPct - 100) < 1e-6);
  assert.ok(grr.studyVarGrrPct + grr.studyVarPvPct > 100);
  assert.equal(grr.verdict, 'marginal'); // ~18.9% SV
  assert.ok(grr.ndc >= 5);

  // Attribute Kappa
  const kap = calculateAttributeKappa(45, 5, 3, 47);
  assert.ok(kap.observedAgreement > 0.9);
  assert.ok(kap.kappa > 0.8 && kap.kappa < 0.9);
  assert.equal(kap.verdict, 'acceptable');

  // Power & Sample Size (two-sample alpha=0.05, power=0.80, delta/sigma=1.0 -> n ~= 16 per group)
  const pwr = calculatePowerSampleSize(1.0, 1.0, 0.05, 0.8);
  assert.ok(pwr.requiredNPerGroup >= 15 && pwr.requiredNPerGroup <= 18);
  assert.equal(pwr.totalSamples, pwr.requiredNPerGroup * 2);

  // SPC ARL_0 at 0 shift ~= 370.4, drops sharply at 2 sigma shift
  const arl = calculateSpcArlCurve(5);
  assert.ok(arl[0].arl > 350 && arl[0].arl < 390);
  assert.ok(arl[arl.length - 1].arl < 2);

  // DPMO -> Sigma (3.4 DPMO -> 6.0 sigma ST / 4.5 sigma LT)
  const sixSig = calculateDpmoSigma(3.4, 1_000_000, 1);
  assert.ok(Math.abs(sixSig.zShort - 6.0) < 0.02);
  assert.ok(Math.abs(sixSig.zLong - 4.5) < 0.02);

  // RTY multiplicative waterfall
  const rty = calculateRty([96, 95, 92]);
  assert.ok(Math.abs(rty.rtyPct - 83.904) < 0.05);

  // OEE calculation (world-class >= 85%)
  const oee = calculateOee(90, 95, 99);
  assert.ok(Math.abs(oee.oeePct - 84.645) < 0.05);
  assert.equal(oee.primaryLoss, 'availability');
});

test('exact F-distribution, One-Way ANOVA, and OLS Regression residual diagnostics match Minitab invariants', async () => {
  const { fDistUpperTailPValue, calculateOneWayAnova, calculateLinearRegression } = await import(
    './statistics'
  );

  // Textbook F-critical check: F_{0.05}(3, 20) = 3.0984 => upper-tail p = 0.0500
  const pF = fDistUpperTailPValue(3.0984, 3, 20);
  assert.ok(Math.abs(pF - 0.05) < 1e-3, `Expected ~0.05, got ${pF}`);

  // One-Way ANOVA across 4 clearly separated cavities
  const anova = calculateOneWayAnova([
    { name: 'Cavity 1', values: [10.0, 10.1, 9.9, 10.0, 10.0] },
    { name: 'Cavity 2', values: [10.1, 10.0, 10.2, 10.1, 10.0] },
    { name: 'Cavity 3', values: [10.0, 9.9, 10.1, 10.0, 9.9] },
    { name: 'Cavity 4', values: [11.5, 11.6, 11.4, 11.5, 11.7] },
  ]);
  assert.equal(anova.dfFactor, 3);
  assert.equal(anova.dfError, 16);
  assert.equal(anova.dfTotal, 19);
  assert.ok(Math.abs(anova.ssFactor + anova.ssError - anova.ssTotal) < 1e-8);
  assert.equal(anova.rejectH0, true);
  assert.ok(anova.pValue < 1e-6);
  assert.ok(anova.rSqPct > 90);
  // Cavity 4 pairwise comparisons against Cavities 1, 2, 3 must all be significant
  const cav4Pairs = anova.pairwise.filter(
    (p) => p.groupA === 'Cavity 4' || p.groupB === 'Cavity 4',
  );
  assert.equal(cav4Pairs.length, 3);
  assert.ok(cav4Pairs.every((p) => p.significant));

  // OLS Linear Regression: clean linear signal
  const cleanLinear = calculateLinearRegression([
    { x: 1, y: 3.1 },
    { x: 2, y: 4.9 },
    { x: 3, y: 7.1 },
    { x: 4, y: 8.9 },
    { x: 5, y: 11.1 },
    { x: 6, y: 12.9 },
    { x: 7, y: 15.1 },
    { x: 8, y: 16.9 },
  ]);
  assert.ok(Math.abs(cleanLinear.beta1 - 2.0) < 0.05);
  assert.ok(Math.abs(cleanLinear.beta0 - 1.0) < 0.25);
  assert.ok(cleanLinear.rSqPct > 99);
  assert.equal(cleanLinear.curvatureWarning, false);
  assert.equal(cleanLinear.outlierIndices.length, 0);

  // OLS Linear Regression: quadratic U-shape must trigger curvatureWarning
  const curved = calculateLinearRegression(
    Array.from({ length: 12 }, (_, i) => {
      const x = i - 5.5;
      return { x: i + 1, y: 20 + 0.8 * x * x };
    }),
  );
  assert.equal(curved.curvatureWarning, true);

  // OLS Linear Regression: extreme outlier must be flagged in outlierIndices
  const withOutlier = calculateLinearRegression([
    { x: 1, y: 2.0 },
    { x: 2, y: 4.1 },
    { x: 3, y: 5.9 },
    { x: 4, y: 8.0 },
    { x: 5, y: 10.1 },
    { x: 6, y: 12.0 },
    { x: 7, y: 14.0 },
    { x: 8, y: 16.1 },
    { x: 9, y: 18.0 },
    { x: 5, y: 26.0 }, // stark outlier at index 9
  ]);
  assert.ok(withOutlier.outlierIndices.includes(9));
});

test('extreme boundary inputs never produce NaN or Infinity across all statistical engines', async () => {
  const {
    calculateOneWayAnova,
    calculateLinearRegression,
    calculateDpmoSigma,
    calculateAttributeKappa,
    calculateGageRR,
    calculateRty,
    calculateOee,
  } = await import('./statistics');

  // Degenerate ANOVA (empty / single point)
  const emptyAnova = calculateOneWayAnova([{ name: 'A', values: [] }]);
  assert.ok(Number.isFinite(emptyAnova.pValue));
  assert.ok(Number.isFinite(emptyAnova.fStat));

  // Degenerate Regression (constant X / tiny sample)
  const flatReg = calculateLinearRegression([
    { x: 5, y: 10 },
    { x: 5, y: 12 },
    { x: 5, y: 11 },
  ]);
  assert.ok(Number.isFinite(flatReg.beta0));
  assert.ok(Number.isFinite(flatReg.beta1));
  assert.ok(Number.isFinite(flatReg.rSqPct));
  assert.ok(Number.isFinite(flatReg.pValue));

  // Zero-defect DPMO and zero-sample Kappa
  const zeroDef = calculateDpmoSigma(0, 1000, 10);
  assert.equal(zeroDef.dpmo, 0);
  assert.ok(Number.isFinite(zeroDef.zShort));
  assert.equal(zeroDef.yieldPct, 100);

  const zeroKappa = calculateAttributeKappa(0, 0, 0, 0);
  assert.ok(Number.isFinite(zeroKappa.kappa));

  const zeroGrr = calculateGageRR(0, 0, 0.5, 2.0);
  assert.ok(Number.isFinite(zeroGrr.studyVarGrrPct));
  assert.ok(Number.isFinite(zeroGrr.ndc));

  const emptyRty = calculateRty([]);
  assert.ok(Number.isFinite(emptyRty.rtyPct));

  const clampedOee = calculateOee(150, -10, 100);
  assert.ok(clampedOee.oeePct >= 0 && clampedOee.oeePct <= 100);
});



