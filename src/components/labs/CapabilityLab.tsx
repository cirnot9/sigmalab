import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CAPABILITY_PRESETS } from '../../data/labPresets';
import {
  calculateCapability,
  calculateCapabilityFromRawData,
  normalPdf,
} from '../../engine/statistics';
import type { CapabilityInput } from '../../types';

interface Props {
  initialPresetId?: string;
}

const DEFAULT_RAW_SAMPLE =
  '50.12, 49.85, 50.34, 49.91, 50.08, 50.45, 50.22, 49.76, 50.19, 50.31, 51.05, 50.88, 50.62, 50.94, 51.12, 50.15, 49.98, 50.27, 50.04, 50.11, 50.72, 50.55, 50.81, 50.68, 50.49';

export function CapabilityLab({ initialPresetId }: Props) {
  const defaultPreset =
    CAPABILITY_PRESETS.find((p) => p.id === initialPresetId) ?? CAPABILITY_PRESETS[0];
  const [dataMode, setDataMode] = useState<'sliders' | 'raw'>('sliders');
  const [rawText, setRawText] = useState(DEFAULT_RAW_SAMPLE);
  const [rawSubgroupSize, setRawSubgroupSize] = useState(5);
  const [presetId, setPresetId] = useState(defaultPreset.id);
  const [unit, setUnit] = useState(defaultPreset.unit);
  const [input, setInput] = useState<CapabilityInput>(defaultPreset.input);

  useEffect(() => {
    if (!initialPresetId) return;
    const found = CAPABILITY_PRESETS.find((p) => p.id === initialPresetId);
    if (found) {
      setPresetId(found.id);
      setUnit(found.unit);
      setInput(found.input);
    }
  }, [initialPresetId]);

  const rawParsed = useMemo(() => {
    const nums = rawText
      .split(/[\s,;，；\n\t]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return calculateCapabilityFromRawData(nums, input.usl, input.lsl, rawSubgroupSize);
  }, [rawText, input.usl, input.lsl, rawSubgroupSize]);

  const activeInput = dataMode === 'raw' && rawParsed.valid ? rawParsed.input : input;
  const result = useMemo(() => calculateCapability(activeInput), [activeInput]);

  const selectPreset = (id: string) => {
    const found = CAPABILITY_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setUnit(found.unit);
    setInput(found.input);
  };

  // Compute SVG geometry for dual Normal distributions (Short-Term vs Long-Term)
  const svgGeom = useMemo(() => {
    const width = 680;
    const height = 340;
    const pad = { top: 34, right: 28, bottom: 44, left: 42 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const specSpan = Math.max(result.usl - result.lsl, 1);
    const spread = Math.max(result.sigmaOverall * 4.2, specSpan * 0.85);
    const center = (result.usl + result.lsl) / 2;
    const xMin = Math.min(result.lsl - specSpan * 0.45, result.mean - spread, center - spread);
    const xMax = Math.max(result.usl + specSpan * 0.45, result.mean + spread, center + spread);

    const maxPdf = Math.max(
      normalPdf(result.mean, result.mean, result.sigmaWithin),
      normalPdf(result.mean, result.mean, result.sigmaOverall),
      0.01,
    );

    const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
    const toY = (y: number) => pad.top + plotH - (y / (maxPdf * 1.15)) * plotH;
    const baseY = pad.top + plotH;

    const steps = 160;
    const shortPts: string[] = [];
    const longPts: string[] = [];
    const leftOosPts: string[] = [];
    const rightOosPts: string[] = [];

    for (let i = 0; i <= steps; i += 1) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const yShort = normalPdf(x, result.mean, result.sigmaWithin);
      const yLong = normalPdf(x, result.mean, result.sigmaOverall);
      const sx = toX(x).toFixed(1);
      shortPts.push(`${i === 0 ? 'M' : 'L'} ${sx} ${toY(yShort).toFixed(1)}`);
      longPts.push(`${i === 0 ? 'M' : 'L'} ${sx} ${toY(yLong).toFixed(1)}`);

      if (x <= result.lsl) {
        leftOosPts.push(`${sx},${toY(yLong).toFixed(1)}`);
      }
      if (x >= result.usl) {
        rightOosPts.push(`${sx},${toY(yLong).toFixed(1)}`);
      }
    }

    const leftOosPath =
      leftOosPts.length > 1
        ? `M ${toX(xMin).toFixed(1)},${baseY} L ${leftOosPts.join(' L ')} L ${toX(result.lsl).toFixed(1)},${toY(normalPdf(result.lsl, result.mean, result.sigmaOverall)).toFixed(1)} L ${toX(result.lsl).toFixed(1)},${baseY} Z`
        : '';

    const rightOosPath =
      rightOosPts.length > 1
        ? `M ${toX(result.usl).toFixed(1)},${baseY} L ${toX(result.usl).toFixed(1)},${toY(normalPdf(result.usl, result.mean, result.sigmaOverall)).toFixed(1)} L ${rightOosPts.join(' L ')} L ${toX(xMax).toFixed(1)},${baseY} Z`
        : '';

    const ticks = Array.from({ length: 7 }, (_, i) => {
      const val = xMin + (i / 6) * (xMax - xMin);
      return { val, x: toX(val) };
    });

    return {
      width,
      height,
      pad,
      baseY,
      shortPath: shortPts.join(' '),
      longPath: longPts.join(' '),
      leftOosPath,
      rightOosPath,
      lslX: toX(result.lsl),
      uslX: toX(result.usl),
      meanX: toX(result.mean),
      targetX: toX((result.usl + result.lsl) / 2),
      ticks,
    };
  }, [result]);

  const statusMeta =
    result.status === 'capable'
      ? { label: '过程达标', cls: 'text-[#059669]' }
      : result.status === 'marginal'
        ? { label: '临界预警', cls: 'text-[#D97706]' }
        : { label: '能力不足', cls: 'text-[#DC2626]' };

  const specMid = (result.usl + result.lsl) / 2;
  const specHalf = Math.max((result.usl - result.lsl) / 2, 1);

  return (
    <div className="space-y-4">
      {/* Preset strip & Raw Data Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-md text-xs">
            <button
              type="button"
              onClick={() => setDataMode('sliders')}
              className={`px-3 py-1 rounded-[4px] font-medium cursor-pointer ${
                dataMode === 'sliders' ? 'bg-[#1E3A8A] text-white' : 'text-[#475569]'
              }`}
            >
              参数仿真
            </button>
            <button
              type="button"
              onClick={() => {
                setDataMode('raw');
                setInput((p) => ({ ...p, lsl: 47, usl: 53 }));
                setUnit('mm');
              }}
              className={`px-3 py-1 rounded-[4px] font-medium cursor-pointer ${
                dataMode === 'raw' ? 'bg-[#1E3A8A] text-white' : 'text-[#475569]'
              }`}
            >
              实测数据粘贴
            </button>
          </div>

          {dataMode === 'sliders' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {CAPABILITY_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    presetId === p.id
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (dataMode === 'raw') {
              setRawText(DEFAULT_RAW_SAMPLE);
            } else {
              selectPreset(presetId);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] bg-white rounded-md cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          重置参数
        </button>
      </div>

      {dataMode === 'raw' && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0F172A]">
              粘贴现场实测数据（逗号/空格/换行分隔，自动按子组极差 R̄/d₂ 估算组内 σ）
            </span>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span className="text-[#0284C7]">
                有效样本 n = {rawParsed.count} {rawParsed.valid ? '· 解析正常' : '· 至少需 4 个数'}
              </span>
              <label className="inline-flex items-center gap-1.5 text-[#475569]">
                子组大小
                <select
                  value={rawSubgroupSize}
                  onChange={(e) => setRawSubgroupSize(Number(e.target.value))}
                  className="px-2 py-0.5 border border-[#E2E8F0] rounded bg-[#F8FAFC] text-[#0F172A]"
                >
                  <option value={1}>n=1 (I-MR)</option>
                  <option value={3}>n=3</option>
                  <option value={5}>n=5</option>
                </select>
              </label>
            </div>
          </div>
          <textarea
            rows={2}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            aria-label="现场原始测量数据输入"
            className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      )}

      {/* Two-Zone Sandbox: 65% SVG Plot + 35% Controls & Tabular Readouts */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-5 items-stretch">
        {/* Left: Precision SVG Distribution Plot */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#1E3A8A] font-medium">
                <span className="w-4 h-0 border-t-2 border-dashed border-[#1E3A8A]" />
                短期潜力 (Within)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0284C7] font-medium">
                <span className="w-4 h-0.5 bg-[#0284C7]" />
                长期性能 (Overall)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#DC2626] font-medium">
                <span className="w-3 h-2.5 bg-[#DC2626]/20 border border-[#DC2626]/50" />
                超差 DPMO
              </span>
            </div>
            <span className={`text-xs font-semibold ${statusMeta.cls}`}>
              {statusMeta.label}
              {result.driftWarning ? ' · 组间漂移显著' : ''}
            </span>
          </div>

          <div className="py-2">
            <svg
              viewBox={`0 0 ${svgGeom.width} ${svgGeom.height}`}
              className="w-full h-auto"
              role="img"
              aria-label="短长期正态过程能力分布图"
              data-testid="capability-svg"
            >
              {/* Baseline */}
              <line
                x1={svgGeom.pad.left}
                y1={svgGeom.baseY}
                x2={svgGeom.width - svgGeom.pad.right}
                y2={svgGeom.baseY}
                stroke="#CBD5E1"
                strokeWidth="1"
              />

              {/* OOS Shaded Tails */}
              {svgGeom.leftOosPath && <path d={svgGeom.leftOosPath} fill="rgba(220,38,38,0.18)" />}
              {svgGeom.rightOosPath && (
                <path d={svgGeom.rightOosPath} fill="rgba(220,38,38,0.18)" />
              )}

              {/* Target centerline */}
              <line
                x1={svgGeom.targetX}
                y1={svgGeom.pad.top}
                x2={svgGeom.targetX}
                y2={svgGeom.baseY}
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={svgGeom.targetX}
                y={svgGeom.pad.top - 10}
                textAnchor="middle"
                fill="#64748B"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                T={specMid.toFixed(1)}
              </text>

              {/* LSL & USL Spec Lines */}
              <line
                x1={svgGeom.lslX}
                y1={svgGeom.pad.top}
                x2={svgGeom.lslX}
                y2={svgGeom.baseY}
                stroke="#DC2626"
                strokeWidth="1.5"
              />
              <text
                x={svgGeom.lslX}
                y={svgGeom.pad.top - 10}
                textAnchor="middle"
                fill="#DC2626"
                fontSize="11"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                LSL {result.lsl.toFixed(1)}
              </text>

              <line
                x1={svgGeom.uslX}
                y1={svgGeom.pad.top}
                x2={svgGeom.uslX}
                y2={svgGeom.baseY}
                stroke="#DC2626"
                strokeWidth="1.5"
              />
              <text
                x={svgGeom.uslX}
                y={svgGeom.pad.top - 10}
                textAnchor="middle"
                fill="#DC2626"
                fontSize="11"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                USL {result.usl.toFixed(1)}
              </text>

              {/* Process Mean Pin */}
              <line
                x1={svgGeom.meanX}
                y1={svgGeom.pad.top + 8}
                x2={svgGeom.meanX}
                y2={svgGeom.baseY}
                stroke="#0284C7"
                strokeWidth="1.25"
              />

              {/* Curves */}
              <path
                d={svgGeom.shortPath}
                fill="none"
                stroke="#1E3A8A"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <path d={svgGeom.longPath} fill="none" stroke="#0284C7" strokeWidth="2.5" />

              {/* X Axis Ticks */}
              {svgGeom.ticks.map((t, i) => (
                <g key={i}>
                  <line
                    x1={t.x}
                    y1={svgGeom.baseY}
                    x2={t.x}
                    y2={svgGeom.baseY + 5}
                    stroke="#94A3B8"
                    strokeWidth="1"
                  />
                  <text
                    x={t.x}
                    y={svgGeom.baseY + 19}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {t.val.toFixed(1)}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Bottom Tabular KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#E2E8F0] border border-[#E2E8F0] rounded-md overflow-hidden mt-2">
            <div className="bg-white p-3">
              <div className="text-[11px] text-[#64748B]">Cp / Cpk (短期)</div>
              <div className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums mt-0.5">
                {result.cp.toFixed(2)} / {result.cpk.toFixed(2)}
              </div>
            </div>
            <div className="bg-white p-3">
              <div className="text-[11px] text-[#64748B]">Pp / Ppk (长期)</div>
              <div className="font-mono text-sm font-semibold text-[#0284C7] tabular-nums mt-0.5">
                {result.pp.toFixed(2)} / {result.ppk.toFixed(2)}
              </div>
            </div>
            <div className="bg-white p-3">
              <div className="text-[11px] text-[#64748B]">长期 DPMO</div>
              <div className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums mt-0.5">
                {result.dpmoLong < 100
                  ? result.dpmoLong.toFixed(1)
                  : Math.round(result.dpmoLong).toLocaleString()}
              </div>
            </div>
            <div className="bg-white p-3">
              <div className="text-[11px] text-[#64748B]">长期良率 / Z_LT</div>
              <div className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums mt-0.5">
                {result.yieldLongPct >= 99.99
                  ? result.yieldLongPct.toFixed(5)
                  : result.yieldLongPct.toFixed(3)}
                % · {result.zLong.toFixed(2)}σ
              </div>
            </div>
          </div>
        </div>

        {/* Right: Parameter Control Deck */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            {dataMode === 'raw' && (
              <div className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[11px] text-[#475569]">
                实测数据模式下 μ 与 σ 由上方样本自动反算，可继续调节下方 LSL / USL
              </div>
            )}
            <label
              className={`block space-y-1.5 ${dataMode === 'raw' ? 'opacity-55' : ''}`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F172A]">过程均值 μ</span>
                <span className="font-mono tabular-nums text-[#1E3A8A] font-semibold">
                  {activeInput.mean.toFixed(2)} {unit}
                </span>
              </div>
              <input
                type="range"
                className="eng-slider"
                disabled={dataMode === 'raw'}
                min={specMid - specHalf * 1.4}
                max={specMid + specHalf * 1.4}
                step={0.1}
                value={activeInput.mean}
                onChange={(e) => setInput((prev) => ({ ...prev, mean: Number(e.target.value) }))}
              />
            </label>

            <label
              className={`block space-y-1.5 ${dataMode === 'raw' ? 'opacity-55' : ''}`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F172A]">组内标准差 σ_within</span>
                <span className="font-mono tabular-nums text-[#1E3A8A] font-semibold">
                  {activeInput.sigmaWithin.toFixed(2)} {unit}
                </span>
              </div>
              <input
                type="range"
                className="eng-slider"
                disabled={dataMode === 'raw'}
                min={0.3}
                max={specHalf * 0.85}
                step={0.05}
                value={activeInput.sigmaWithin}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, sigmaWithin: Number(e.target.value) }))
                }
              />
            </label>

            <label
              className={`block space-y-1.5 ${dataMode === 'raw' ? 'opacity-55' : ''}`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F172A]">组间漂移 σ_between</span>
                <span className="font-mono tabular-nums text-[#0284C7] font-semibold">
                  {activeInput.sigmaBetween.toFixed(2)} {unit}
                </span>
              </div>
              <input
                type="range"
                className="eng-slider"
                disabled={dataMode === 'raw'}
                min={0}
                max={specHalf * 0.85}
                step={0.05}
                value={activeInput.sigmaBetween}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, sigmaBetween: Number(e.target.value) }))
                }
              />
            </label>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#475569]">规格下限 LSL</span>
                <input
                  type="number"
                  step={0.5}
                  value={input.lsl}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isFinite(val) && val < input.usl - 0.5) {
                      setInput((prev) => ({ ...prev, lsl: val }));
                    }
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#475569]">规格上限 USL</span>
                <input
                  type="number"
                  step={0.5}
                  value={input.usl}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isFinite(val) && val > input.lsl + 0.5) {
                      setInput((prev) => ({ ...prev, usl: val }));
                    }
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-[#E2E8F0] rounded-md"
                />
              </label>
            </div>
          </div>

          {/* Compact Diagnostic Table */}
          <div className="border-t border-[#E2E8F0] pt-4 space-y-2 text-xs">
            <div className="flex justify-between font-mono tabular-nums">
              <span className="text-[#64748B]">总标准差 σ_overall</span>
              <span className="font-semibold text-[#0F172A]">
                {result.sigmaOverall.toFixed(3)} {unit}
              </span>
            </div>
            <div className="flex justify-between font-mono tabular-nums">
              <span className="text-[#64748B]">单侧 Cpu / Cpl</span>
              <span className="text-[#0F172A]">
                {result.cpu.toFixed(2)} / {result.cpl.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between font-mono tabular-nums">
              <span className="text-[#64748B]">田口能力指数 Cpm / Z_bench</span>
              <span className="font-semibold text-[#1E3A8A]">
                {result.cpm.toFixed(2)} / {result.zBench.toFixed(2)}σ
              </span>
            </div>
            <div className="flex justify-between font-mono tabular-nums">
              <span className="text-[#64748B]">短期 DPMO (潜力)</span>
              <span className="text-[#0F172A]">
                {result.dpmoShort < 100
                  ? result.dpmoShort.toFixed(1)
                  : Math.round(result.dpmoShort).toLocaleString()}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E2E8F0] text-[#334155] leading-relaxed">
              {result.driftWarning
                ? '诊断：Cpk 与 Ppk 差值 ≥ 0.25，短期潜力充足但组间漂移剧烈，优先通过 SPC 稳定班次/换模变异。'
                : result.cp >= 1.33 && result.cpk < 1.33
                  ? '诊断：Cp 达标而 Cpk 偏低，过程精度足够但均值偏心，首要动作为调中对齐目标值。'
                  : result.cp < 1.0
                    ? '诊断：固有短期变异 σ_within 过大，仅靠调中无法达标，需通过 DOE 或设备改造缩减分散度。'
                    : '诊断：短长期过程能力同步达标，维持 SPC 控制计划监控。'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
