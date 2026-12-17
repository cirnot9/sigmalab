import { useEffect, useMemo, useState } from 'react';
import { DOE_PRESETS, TTEST_PRESETS } from '../../data/labPresets';
import {
  calculateDoe2x2,
  calculatePowerCurve,
  calculatePowerSampleSize,
  calculateTwoSampleTTest,
  studentTPdf,
} from '../../engine/statistics';
import type { Doe2x2Input, TTestInput } from '../../types';

interface Props {
  initialPresetId?: string;
}

export function HypothesisDoeLab({ initialPresetId }: Props) {
  const initSubMode: 'ttest' | 'power' | 'doe' =
    initialPresetId === 'power'
      ? 'power'
      : initialPresetId === 'doe' || initialPresetId?.startsWith('doe_')
        ? 'doe'
        : 'ttest';
  const [subMode, setSubMode] = useState<'ttest' | 'power' | 'doe'>(initSubMode);

  // t-test state
  const initT = TTEST_PRESETS.find((p) => p.id === initialPresetId) ?? TTEST_PRESETS[0];
  const [tPresetId, setTPresetId] = useState(initT.id);
  const [tInput, setTInput] = useState<TTestInput>(initT.input);

  // Power & Sample Size state
  const [pwDelta, setPwDelta] = useState(3.0);
  const [pwSigma, setPwSigma] = useState(4.0);
  const [pwAlpha, setPwAlpha] = useState(0.05);
  const [pwTarget, setPwTarget] = useState(0.9);

  // DOE state
  const initD = DOE_PRESETS.find((p) => p.id === initialPresetId) ?? DOE_PRESETS[0];
  const [dPresetId, setDPresetId] = useState(initD.id);
  const [dInput, setDInput] = useState<Doe2x2Input>(initD.input);

  useEffect(() => {
    if (!initialPresetId) return;
    if (initialPresetId === 'power') {
      setSubMode('power');
    } else if (initialPresetId === 'doe' || initialPresetId.startsWith('doe_')) {
      setSubMode('doe');
      const found = DOE_PRESETS.find((p) => p.id === initialPresetId);
      if (found) {
        setDPresetId(found.id);
        setDInput(found.input);
      }
    } else if (initialPresetId === 'ttest' || initialPresetId.startsWith('ttest_')) {
      setSubMode('ttest');
      const found = TTEST_PRESETS.find((p) => p.id === initialPresetId);
      if (found) {
        setTPresetId(found.id);
        setTInput(found.input);
      }
    }
  }, [initialPresetId]);

  const tRes = useMemo(() => calculateTwoSampleTTest(tInput), [tInput]);
  const pwRes = useMemo(
    () => calculatePowerSampleSize(pwDelta, pwSigma, pwAlpha, pwTarget),
    [pwDelta, pwSigma, pwAlpha, pwTarget],
  );
  const pwCurve = useMemo(
    () => calculatePowerCurve(pwSigma, pwAlpha, pwRes.requiredNPerGroup, Math.max(pwDelta * 2, pwSigma * 2)),
    [pwSigma, pwAlpha, pwRes.requiredNPerGroup, pwDelta],
  );
  const dRes = useMemo(() => calculateDoe2x2(dInput), [dInput]);

  // Student-t SVG geometry
  const tSvg = useMemo(() => {
    const w = 640;
    const h = 290;
    const pad = { top: 28, right: 24, bottom: 38, left: 32 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    const baseY = pad.top + plotH;

    const bound = Math.max(4.5, Math.min(8, Math.abs(tRes.tStat) + 1.2, tRes.criticalT + 1.8));
    const maxY = studentTPdf(0, tRes.df) * 1.15;
    const toX = (t: number) => pad.left + ((t + bound) / (2 * bound)) * plotW;
    const toY = (y: number) => pad.top + plotH - (y / maxY) * plotH;

    const steps = 160;
    const curvePts: string[] = [];
    const leftTail: string[] = [];
    const rightTail: string[] = [];

    for (let i = 0; i <= steps; i += 1) {
      const t = -bound + (i / steps) * (2 * bound);
      const y = studentTPdf(t, tRes.df);
      const sx = toX(t).toFixed(1);
      const sy = toY(y).toFixed(1);
      curvePts.push(`${i === 0 ? 'M' : 'L'} ${sx} ${sy}`);
      if (t <= -tRes.criticalT) leftTail.push(`${sx},${sy}`);
      if (t >= tRes.criticalT) rightTail.push(`${sx},${sy}`);
    }

    const leftPath =
      leftTail.length > 1
        ? `M ${toX(-bound).toFixed(1)},${baseY} L ${leftTail.join(' L ')} L ${toX(-tRes.criticalT).toFixed(1)},${baseY} Z`
        : '';
    const rightPath =
      rightTail.length > 1
        ? `M ${toX(tRes.criticalT).toFixed(1)},${baseY} L ${rightTail.join(' L ')} L ${toX(bound).toFixed(1)},${baseY} Z`
        : '';

    const clampedT = Math.max(-bound + 0.15, Math.min(bound - 0.15, tRes.tStat));

    return {
      w,
      h,
      pad,
      baseY,
      curvePath: curvePts.join(' '),
      leftPath,
      rightPath,
      critNegX: toX(-tRes.criticalT),
      critPosX: toX(tRes.criticalT),
      zeroX: toX(0),
      obsX: toX(clampedT),
    };
  }, [tRes]);

  // DOE SVG Y-scale
  const doeYBounds = useMemo(() => {
    const vals = [dInput.y00, dInput.y10, dInput.y01, dInput.y11];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const margin = Math.max((max - min) * 0.2, 2);
    return { min: min - margin, max: max + margin };
  }, [dInput]);

  const toDoeY = (val: number, h: number, top: number, bottom: number) =>
    top + ((doeYBounds.max - val) / Math.max(doeYBounds.max - doeYBounds.min, 1)) * (h - top - bottom);

  return (
    <div className="space-y-4">
      {/* Sub-mode switcher & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="假设检验与 DOE 分析模式"
          className="inline-flex flex-wrap p-0.5 bg-white border border-[#E2E8F0] rounded-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'ttest'}
            onClick={() => setSubMode('ttest')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] cursor-pointer ${
              subMode === 'ttest'
                ? 'bg-[#1E3A8A] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            双样本 Student-t 检验
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'power'}
            onClick={() => setSubMode('power')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] cursor-pointer ${
              subMode === 'power'
                ? 'bg-[#1E3A8A] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            功效与样本量规划 (1−β)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'doe'}
            onClick={() => setSubMode('doe')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] cursor-pointer ${
              subMode === 'doe'
                ? 'bg-[#1E3A8A] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            2² 全因子 DOE 与等高线
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {subMode === 'ttest' &&
            TTEST_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setTPresetId(p.id);
                  setTInput(p.input);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  tPresetId === p.id
                    ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]'
                    : 'bg-white text-[#475569] border-[#E2E8F0]'
                }`}
              >
                {p.label}
              </button>
            ))}
          {subMode === 'doe' &&
            DOE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setDPresetId(p.id);
                  setDInput(p.input);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  dPresetId === p.id
                    ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]'
                    : 'bg-white text-[#475569] border-[#E2E8F0]'
                }`}
              >
                {p.label}
              </button>
            ))}
        </div>
      </div>

      {subMode === 'ttest' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-5 items-stretch">
          {/* Student-t Curve */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <span className="text-xs font-mono text-[#475569] tabular-nums">
                精确 Student-t 分布 (df = {tRes.df.toFixed(1)} · α = {tInput.alpha})
              </span>
              <span
                className={`text-xs font-semibold ${
                  tRes.rejectH0 ? 'text-[#059669]' : 'text-[#D97706]'
                }`}
              >
                {tRes.rejectH0 ? '拒绝 H₀ · 均值差异显著' : '不拒绝 H₀ · 证据不足'}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${tSvg.w} ${tSvg.h}`}
              className="w-full h-auto my-2"
              role="img"
              aria-label="Student-t 双侧拒绝域分布图"
              data-testid="ttest-svg"
            >
              <line
                x1={tSvg.pad.left}
                y1={tSvg.baseY}
                x2={tSvg.w - tSvg.pad.right}
                y2={tSvg.baseY}
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              {tSvg.leftPath && <path d={tSvg.leftPath} fill="rgba(220,38,38,0.22)" />}
              {tSvg.rightPath && <path d={tSvg.rightPath} fill="rgba(220,38,38,0.22)" />}
              <line
                x1={tSvg.zeroX}
                y1={tSvg.pad.top}
                x2={tSvg.zeroX}
                y2={tSvg.baseY}
                stroke="#CBD5E1"
                strokeDasharray="3 3"
              />
              <line
                x1={tSvg.critNegX}
                y1={tSvg.pad.top + 10}
                x2={tSvg.critNegX}
                y2={tSvg.baseY}
                stroke="#DC2626"
                strokeDasharray="4 3"
              />
              <line
                x1={tSvg.critPosX}
                y1={tSvg.pad.top + 10}
                x2={tSvg.critPosX}
                y2={tSvg.baseY}
                stroke="#DC2626"
                strokeDasharray="4 3"
              />
              <text
                x={tSvg.critPosX}
                y={tSvg.baseY + 18}
                textAnchor="middle"
                fill="#DC2626"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                +{tRes.criticalT.toFixed(2)}
              </text>
              <text
                x={tSvg.critNegX}
                y={tSvg.baseY + 18}
                textAnchor="middle"
                fill="#DC2626"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                -{tRes.criticalT.toFixed(2)}
              </text>

              <path d={tSvg.curvePath} fill="none" stroke="#1E3A8A" strokeWidth="2.2" />

              {/* Observed t marker */}
              <line
                x1={tSvg.obsX}
                y1={tSvg.pad.top}
                x2={tSvg.obsX}
                y2={tSvg.baseY}
                stroke="#0284C7"
                strokeWidth="2.2"
              />
              <text
                x={tSvg.obsX}
                y={tSvg.pad.top - 8}
                textAnchor="middle"
                fill="#0284C7"
                fontSize="11"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                t={tRes.tStat.toFixed(2)}
              </text>
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#E2E8F0] border border-[#E2E8F0] rounded-md overflow-hidden">
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">精确双侧 P-Value</div>
                <div
                  className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                    tRes.rejectH0 ? 'text-[#059669]' : 'text-[#D97706]'
                  }`}
                >
                  {tRes.pValue < 0.0001 ? '< 0.0001' : tRes.pValue.toFixed(4)}
                </div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">t 统计量 / 临界 t</div>
                <div className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums mt-0.5">
                  {tRes.tStat.toFixed(2)} / ±{tRes.criticalT.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">差值 95% CI</div>
                <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums mt-1">
                  [{tRes.ciLower.toFixed(2)}, {tRes.ciUpper.toFixed(2)}]
                </div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">Cohen’s d 效应量</div>
                <div className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {Math.abs(tRes.cohensD).toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Right: t-test Parameters */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-[#475569]">组1 均值 X̄₁</span>
                <input
                  type="number"
                  step={0.1}
                  value={tInput.mean1}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setTInput((p) => ({ ...p, mean1: v }));
                  }}
                  className="w-full px-2.5 py-1.5 font-mono tabular-nums border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-[#475569]">组2 均值 X̄₂</span>
                <input
                  type="number"
                  step={0.1}
                  value={tInput.mean2}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setTInput((p) => ({ ...p, mean2: v }));
                  }}
                  className="w-full px-2.5 py-1.5 font-mono tabular-nums border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-[#475569]">组1 标准差 s₁</span>
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={tInput.sd1}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setTInput((p) => ({ ...p, sd1: Math.max(0.1, v) }));
                  }}
                  className="w-full px-2.5 py-1.5 font-mono tabular-nums border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-[#475569]">组2 标准差 s₂</span>
                <input
                  type="number"
                  min={0.1}
                  step={0.1}
                  value={tInput.sd2}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setTInput((p) => ({ ...p, sd2: Math.max(0.1, v) }));
                  }}
                  className="w-full px-2.5 py-1.5 font-mono tabular-nums border border-[#E2E8F0] rounded-md"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#475569]">每组样本量 n₁ = n₂</span>
                <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                  {tInput.n1} / {tInput.n2}
                </span>
              </div>
              <input
                type="range"
                className="eng-slider"
                min={3}
                max={40}
                step={1}
                value={tInput.n1}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setTInput((p) => ({ ...p, n1: n, n2: n }));
                }}
              />
            </label>

            <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
              <span className="text-[#475569]">显著性水平 α</span>
              <div className="inline-flex gap-1">
                {[0.01, 0.05, 0.1].map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setTInput((p) => ({ ...p, alpha: a }))}
                    className={`px-2.5 py-1 font-mono rounded border cursor-pointer ${
                      tInput.alpha === a
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-white text-[#475569] border-[#E2E8F0]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#475569]">方差假定</span>
              <div className="inline-flex gap-1">
                <button
                  type="button"
                  onClick={() => setTInput((p) => ({ ...p, pooled: false }))}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    !tInput.pooled
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white text-[#475569] border-[#E2E8F0]'
                  }`}
                >
                  Welch
                </button>
                <button
                  type="button"
                  onClick={() => setTInput((p) => ({ ...p, pooled: true }))}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    tInput.pooled
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white text-[#475569] border-[#E2E8F0]'
                  }`}
                >
                  等方差合并
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {subMode === 'doe' && (
        /* 2^2 Full Factorial DOE View */
        <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-5 items-stretch">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <span className="text-xs font-semibold text-[#0F172A]">
                主效应图 & 交互作用图 · {dInput.responseName}
              </span>
              <span
                className={`text-xs font-semibold ${
                  dRes.linesCross ? 'text-[#DC2626]' : 'text-[#059669]'
                }`}
              >
                {dRes.linesCross
                  ? '存在交叉强交互 · 不可孤立优化单因子'
                  : dRes.interactionStrength === 'moderate'
                    ? '存在中度交互'
                    : '交互微弱 · 可按主效应叠加寻优'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Main Effects Plot */}
              <div className="border border-[#E2E8F0] rounded-md p-3">
                <div className="text-[11px] font-medium text-[#64748B] mb-1">主效应图 (A / B)</div>
                <svg
                  viewBox="0 0 300 200"
                  className="w-full h-auto"
                  role="img"
                  aria-label="DOE主效应图"
                  data-testid="doe-main-svg"
                >
                  <line
                    x1="36"
                    y1={toDoeY(dRes.grandMean, 200, 22, 32)}
                    x2="282"
                    y2={toDoeY(dRes.grandMean, 200, 22, 32)}
                    stroke="#CBD5E1"
                    strokeDasharray="3 3"
                  />
                  {/* Factor A line */}
                  <line
                    x1="60"
                    y1={toDoeY(dRes.meanALow, 200, 22, 32)}
                    x2="132"
                    y2={toDoeY(dRes.meanAHigh, 200, 22, 32)}
                    stroke="#1E3A8A"
                    strokeWidth="2.5"
                  />
                  <circle cx="60" cy={toDoeY(dRes.meanALow, 200, 22, 32)} r="4" fill="#1E3A8A" />
                  <circle cx="132" cy={toDoeY(dRes.meanAHigh, 200, 22, 32)} r="4" fill="#1E3A8A" />
                  <text x="96" y="190" textAnchor="middle" fontSize="10" fill="#1E3A8A">
                    {dInput.factorAName}
                  </text>

                  {/* Factor B line */}
                  <line
                    x1="186"
                    y1={toDoeY(dRes.meanBLow, 200, 22, 32)}
                    x2="258"
                    y2={toDoeY(dRes.meanBHigh, 200, 22, 32)}
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  <circle cx="186" cy={toDoeY(dRes.meanBLow, 200, 22, 32)} r="4" fill="#0284C7" />
                  <circle cx="258" cy={toDoeY(dRes.meanBHigh, 200, 22, 32)} r="4" fill="#0284C7" />
                  <text x="222" y="190" textAnchor="middle" fontSize="10" fill="#0284C7">
                    {dInput.factorBName}
                  </text>
                </svg>
              </div>

              {/* Interaction Plot */}
              <div className="border border-[#E2E8F0] rounded-md p-3">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-medium text-[#64748B]">A × B 交互作用图</span>
                  <span className="font-mono text-[#475569]">
                    <span className="text-[#1E3A8A]">— B−</span> ·{' '}
                    <span className="text-[#DC2626]">-- B+</span>
                  </span>
                </div>
                <svg
                  viewBox="0 0 300 200"
                  className="w-full h-auto"
                  role="img"
                  aria-label="DOE交互作用图"
                  data-testid="doe-interaction-svg"
                >
                  {/* B Low: (A-,B-) to (A+,B-) */}
                  <line
                    x1="70"
                    y1={toDoeY(dInput.y00, 200, 22, 32)}
                    x2="230"
                    y2={toDoeY(dInput.y10, 200, 22, 32)}
                    stroke="#1E3A8A"
                    strokeWidth="2.5"
                  />
                  <circle cx="70" cy={toDoeY(dInput.y00, 200, 22, 32)} r="4.5" fill="#1E3A8A" />
                  <circle cx="230" cy={toDoeY(dInput.y10, 200, 22, 32)} r="4.5" fill="#1E3A8A" />

                  {/* B High: (A-,B+) to (A+,B+) */}
                  <line
                    x1="70"
                    y1={toDoeY(dInput.y01, 200, 22, 32)}
                    x2="230"
                    y2={toDoeY(dInput.y11, 200, 22, 32)}
                    stroke="#DC2626"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <circle cx="70" cy={toDoeY(dInput.y01, 200, 22, 32)} r="4.5" fill="#DC2626" />
                  <circle cx="230" cy={toDoeY(dInput.y11, 200, 22, 32)} r="4.5" fill="#DC2626" />

                  <text x="70" y="190" textAnchor="middle" fontSize="10" fill="#64748B">
                    {dInput.factorALow}
                  </text>
                  <text x="230" y="190" textAnchor="middle" fontSize="10" fill="#64748B">
                    {dInput.factorAHigh}
                  </text>
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#E2E8F0] border border-[#E2E8F0] rounded-md overflow-hidden">
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">主效应 E_A</div>
                <div className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums mt-0.5">
                  {dRes.effectA >= 0 ? '+' : ''}
                  {dRes.effectA.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">主效应 E_B</div>
                <div className="font-mono text-sm font-semibold text-[#0284C7] tabular-nums mt-0.5">
                  {dRes.effectB >= 0 ? '+' : ''}
                  {dRes.effectB.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">交互效应 E_AB</div>
                <div
                  className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                    dRes.linesCross ? 'text-[#DC2626]' : 'text-[#0F172A]'
                  }`}
                >
                  {dRes.interactionAB >= 0 ? '+' : ''}
                  {dRes.interactionAB.toFixed(2)}
                </div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[11px] text-[#64748B]">最优角点组合</div>
                <div className="font-mono text-xs font-semibold text-[#059669] tabular-nums mt-1 truncate">
                  {dRes.bestCorner.label} ({dRes.bestCorner.value.toFixed(1)})
                </div>
              </div>
            </div>
          </div>

          {/* Right: 2^2 Design Matrix Editor */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="text-xs font-semibold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
              2² 正交试验矩阵（编辑响应均值）
            </div>
            <div className="space-y-3">
              {[
                { key: 'y00' as const, code: 'A− / B−', label: `${dInput.factorALow} · ${dInput.factorBLow}` },
                { key: 'y10' as const, code: 'A+ / B−', label: `${dInput.factorAHigh} · ${dInput.factorBLow}` },
                { key: 'y01' as const, code: 'A− / B+', label: `${dInput.factorALow} · ${dInput.factorBHigh}` },
                { key: 'y11' as const, code: 'A+ / B+', label: `${dInput.factorAHigh} · ${dInput.factorBHigh}` },
              ].map((row) => (
                <label
                  key={row.key}
                  className="flex items-center justify-between gap-3 py-1.5 border-b border-[#F1F5F9]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-[#1E3A8A]">{row.code}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{row.label}</div>
                  </div>
                  <input
                    type="number"
                    step={0.5}
                    value={dInput[row.key]}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v)) setDInput((p) => ({ ...p, [row.key]: v }));
                    }}
                    className="w-24 px-2.5 py-1.5 text-right font-mono text-xs tabular-nums border border-[#E2E8F0] rounded-md"
                  />
                </label>
              ))}
            </div>
            {/* 2D Bilinear Response Contour Heatmap */}
            <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0F172A]">2D 响应曲面热力等高图</span>
                <span className="font-mono text-[11px] text-[#64748B]">
                  深蓝 = 高响应 · 浅白 = 低响应
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {Array.from({ length: 25 }, (_, idx) => {
                  const row = Math.floor(idx / 5); // 0 = B high, 4 = B low
                  const col = idx % 5; // 0 = A low, 4 = A high
                  const u = col / 4;
                  const v = 1 - row / 4;
                  const val =
                    (1 - u) * (1 - v) * dInput.y00 +
                    u * (1 - v) * dInput.y10 +
                    (1 - u) * v * dInput.y01 +
                    u * v * dInput.y11;
                  const minV = Math.min(dInput.y00, dInput.y10, dInput.y01, dInput.y11);
                  const maxV = Math.max(dInput.y00, dInput.y10, dInput.y01, dInput.y11);
                  const ratio = maxV > minV ? (val - minV) / (maxV - minV) : 0.5;
                  return (
                    <div
                      key={idx}
                      className="h-9 rounded flex items-center justify-center font-mono text-[10px] tabular-nums border border-[#E2E8F0]/60"
                      style={{
                        backgroundColor: `rgba(30, 58, 138, ${(0.08 + ratio * 0.78).toFixed(2)})`,
                        color: ratio > 0.55 ? '#FFFFFF' : '#0F172A',
                      }}
                    >
                      {val.toFixed(1)}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {subMode === 'power' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-5 items-stretch">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <span className="text-xs font-bold text-[#0F172A]">
                双样本均值检验功效曲线（Power 1−β vs 效应量 δ）
              </span>
              <span className="font-mono text-xs text-[#1E3A8A] font-semibold tabular-nums">
                每组需 n = {pwRes.requiredNPerGroup}（总样本 {pwRes.totalSamples}）
              </span>
            </div>

            <svg
              viewBox="0 0 600 250"
              className="w-full h-auto"
              role="img"
              aria-label="统计功效曲线"
            >
              {[0.2, 0.5, 0.8, 0.9, 1.0].map((yVal) => {
                const py = 215 - yVal * 185;
                return (
                  <g key={yVal}>
                    <line x1="48" y1={py} x2="570" y2={py} stroke="#F1F5F9" strokeWidth="1" />
                    <text
                      x="40"
                      y={py + 3}
                      textAnchor="end"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#64748B"
                    >
                      {(yVal * 100).toFixed(0)}%
                    </text>
                  </g>
                );
              })}
              {/* Target power horizontal line */}
              <line
                x1="48"
                y1={215 - pwTarget * 185}
                x2="570"
                y2={215 - pwTarget * 185}
                stroke="#059669"
                strokeDasharray="4 3"
              />
              {/* Curve path */}
              <path
                d={pwCurve
                  .map((pt, idx) => {
                    const maxD = pwCurve[pwCurve.length - 1]?.delta || 1;
                    const px = 48 + (pt.delta / maxD) * 522;
                    const py = 215 - pt.power * 185;
                    return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#1E3A8A"
                strokeWidth="2.4"
              />
              {/* Selected delta marker */}
              {(() => {
                const maxD = pwCurve[pwCurve.length - 1]?.delta || 1;
                const px = 48 + (pwDelta / maxD) * 522;
                const py = 215 - pwRes.actualPower * 185;
                return (
                  <g>
                    <line x1={px} y1="30" x2={px} y2="215" stroke="#0284C7" strokeDasharray="3 3" />
                    <circle cx={px} cy={py} r="5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
                  </g>
                );
              })()}
            </svg>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0] font-mono tabular-nums text-xs">
              <div>
                <div className="text-[#64748B]">每组最少样本量 n</div>
                <div className="text-lg font-bold text-[#1E3A8A]">{pwRes.requiredNPerGroup}</div>
              </div>
              <div>
                <div className="text-[#64748B]">实际达成功效 1−β</div>
                <div className="text-lg font-bold text-[#059669]">
                  {(pwRes.actualPower * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">临界值 Z_α/2 / Z_β</div>
                <div className="text-sm font-semibold text-[#0F172A] mt-1">
                  {pwRes.zAlpha.toFixed(2)} / {pwRes.zBeta.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-bold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              功效与样本量输入参数
            </h3>
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#475569]">拟检出最小均值差 δ</span>
                <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                  {pwDelta.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={10}
                step={0.5}
                value={pwDelta}
                onChange={(e) => setPwDelta(Number(e.target.value))}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#475569]">估计总体标准差 σ</span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {pwSigma.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={1.0}
                max={12}
                step={0.5}
                value={pwSigma}
                onChange={(e) => setPwSigma(Number(e.target.value))}
                className="eng-slider"
              />
            </label>

            <div className="space-y-2 pt-1">
              <div className="text-xs text-[#475569]">显著性水平 α（第一类错误）</div>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
                {[0.01, 0.05, 0.1].map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setPwAlpha(a)}
                    className={`py-1.5 rounded border cursor-pointer ${
                      pwAlpha === a
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-white text-[#475569] border-[#E2E8F0]'
                    }`}
                  >
                    α = {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs text-[#475569]">目标统计功效 1−β</div>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
                {[0.8, 0.9, 0.95].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPwTarget(p)}
                    className={`py-1.5 rounded border cursor-pointer ${
                      pwTarget === p
                        ? 'bg-[#059669] text-white border-[#059669]'
                        : 'bg-white text-[#475569] border-[#E2E8F0]'
                    }`}
                  >
                    {(p * 100).toFixed(0)}%
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs font-mono text-[#475569] leading-relaxed">
              公式：n ≈ 2·σ²·(Z_α/2 + Z_β)² / δ²。将 δ 减半，所需样本量严格增至 4 倍。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
