import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SPC_PRESETS } from '../../data/labPresets';
import { calculateSpcArlCurve, calculateSpcXbarR } from '../../engine/statistics';

interface Props {
  initialPresetId?: string;
}

export function SpcLab({ initialPresetId }: Props) {
  const initial = SPC_PRESETS.find((p) => p.id === initialPresetId) ?? SPC_PRESETS[0];
  const [presetId, setPresetId] = useState(initial.id);
  const [subgroupSize, setSubgroupSize] = useState(initial.subgroupSize);
  const [subgroups, setSubgroups] = useState(initial.subgroups);
  const [selectedIndex, setSelectedIndex] = useState<number>(10);

  useEffect(() => {
    if (!initialPresetId) return;
    const found = SPC_PRESETS.find((p) => p.id === initialPresetId);
    if (found) {
      setPresetId(found.id);
      setSubgroupSize(found.subgroupSize);
      setSubgroups(found.subgroups);
    }
  }, [initialPresetId]);

  const selectPreset = (id: string) => {
    const found = SPC_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setSubgroupSize(found.subgroupSize);
    setSubgroups(found.subgroups);
  };

  const result = useMemo(
    () => calculateSpcXbarR(subgroups, subgroupSize),
    [subgroups, subgroupSize],
  );
  const arlCurve = useMemo(() => calculateSpcArlCurve(subgroupSize), [subgroupSize]);

  const xViolationPoints = useMemo(
    () => new Set(result.xViolations.map((v) => v.pointIndex)),
    [result.xViolations],
  );
  const rViolationPoints = useMemo(
    () => new Set(result.rViolations.map((v) => v.pointIndex)),
    [result.rViolations],
  );

  const uniqueRuleSummaries = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const v of [...result.rViolations, ...result.xViolations]) {
      const key = `${v.chart}:${v.ruleName}`;
      const list = map.get(key) ?? [];
      list.push(v.pointIndex + 1);
      map.set(key, list);
    }
    return Array.from(map.entries()).map(([key, pts]) => {
      const [chart, name] = key.split(':');
      return { chart, name, points: pts };
    });
  }, [result]);

  const width = 700;
  const xHeight = 200;
  const rHeight = 150;
  const pad = { top: 20, right: 64, bottom: 26, left: 48 };
  const plotW = width - pad.left - pad.right;

  const toX = (idx: number) =>
    pad.left + (idx / Math.max(subgroups.length - 1, 1)) * plotW;

  const xMin = Math.min(result.lclX, ...result.xbarSeries) - result.sigmaXbar * 0.6;
  const xMax = Math.max(result.uclX, ...result.xbarSeries) + result.sigmaXbar * 0.6;
  const toYX = (v: number) =>
    pad.top + ((xMax - v) / Math.max(xMax - xMin, 0.01)) * (xHeight - pad.top - pad.bottom);

  const rMax = Math.max(result.uclR, ...result.rSeries) * 1.15;
  const toYR = (v: number) =>
    pad.top + ((rMax - v) / Math.max(rMax, 0.01)) * (rHeight - pad.top - pad.bottom);

  const xLinePath = result.xbarSeries
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toYX(v).toFixed(1)}`)
    .join(' ');
  const rLinePath = result.rSeries
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toYR(v).toFixed(1)}`)
    .join(' ');

  const currentPoint = subgroups[selectedIndex] ?? subgroups[0];

  const updatePoint = (field: 'xbar' | 'r', value: number) => {
    setSubgroups((prev) =>
      prev.map((pt, i) => (i === selectedIndex ? { ...pt, [field]: value } : pt)),
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Preset & Subgroup Size Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {SPC_PRESETS.map((p) => (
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

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1 bg-white border border-[#E2E8F0] rounded-md p-0.5 text-xs">
            <span className="px-2 text-[#64748B] font-mono">n=</span>
            {[3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSubgroupSize(n)}
                className={`px-2 py-1 font-mono rounded-[4px] cursor-pointer ${
                  subgroupSize === n
                    ? 'bg-[#1E3A8A] text-white font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => selectPreset(presetId)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] bg-white rounded-md cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            重置
          </button>
        </div>
      </div>

      {/* Main Split: Left Synchronized Xbar-R Charts + Right Diagnostics & Point Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-5 items-stretch">
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div className="text-xs font-mono text-[#475569] tabular-nums">
              A₂={result.constants.a2} · D₃={result.constants.d3} · D₄={result.constants.d4} · d₂=
              {result.constants.d2}
            </div>
            <div
              className={`text-xs font-semibold ${
                result.overallStable ? 'text-[#059669]' : 'text-[#DC2626]'
              }`}
            >
              {result.xbarValidityWarning
                ? 'R图失控 · X̄图控制限已失效'
                : result.overallStable
                  ? '统计受控 · 无判异触发'
                  : `过程失控 · 检出 ${uniqueRuleSummaries.length} 类异常`}
            </div>
          </div>

          {/* X-bar Chart */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-[#0F172A]">X̄ 均值控制图</span>
              <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                UCL {result.uclX.toFixed(2)} · CL {result.xDoubleBar.toFixed(2)} · LCL{' '}
                {result.lclX.toFixed(2)}
              </span>
            </div>
            <svg
              viewBox={`0 0 ${width} ${xHeight}`}
              className="w-full h-auto"
              role="img"
              aria-label="Xbar均值控制图"
              data-testid="spc-xbar-svg"
            >
              {/* ±1σ and ±2σ Zone lines */}
              {[1, -1, 2, -2].map((k) => {
                const y = toYX(result.xDoubleBar + k * result.sigmaXbar);
                return (
                  <line
                    key={k}
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                );
              })}
              {/* UCL / CL / LCL */}
              {[
                { label: 'UCL', val: result.uclX, color: '#DC2626' },
                { label: 'CL', val: result.xDoubleBar, color: '#059669' },
                { label: 'LCL', val: result.lclX, color: '#DC2626' },
              ].map((line) => (
                <g key={line.label}>
                  <line
                    x1={pad.left}
                    y1={toYX(line.val)}
                    x2={width - pad.right}
                    y2={toYX(line.val)}
                    stroke={line.color}
                    strokeWidth={line.label === 'CL' ? '1.25' : '1'}
                    strokeDasharray={line.label === 'CL' ? undefined : '4 3'}
                  />
                  <text
                    x={width - pad.right + 6}
                    y={toYX(line.val) + 3.5}
                    fill={line.color}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {line.label}
                  </text>
                </g>
              ))}

              {/* Series Polyline */}
              <path d={xLinePath} fill="none" stroke="#1E3A8A" strokeWidth="1.75" />

              {/* Points */}
              {result.xbarSeries.map((val, i) => {
                const isViol = xViolationPoints.has(i);
                const isSel = i === selectedIndex;
                return (
                  <g key={i} className="cursor-pointer" onClick={() => setSelectedIndex(i)}>
                    {isSel && (
                      <circle
                        cx={toX(i)}
                        cy={toYX(val)}
                        r="8"
                        fill="rgba(2,132,199,0.16)"
                      />
                    )}
                    <circle
                      cx={toX(i)}
                      cy={toYX(val)}
                      r={isViol ? '4.5' : '3.2'}
                      fill={isViol ? '#DC2626' : '#0284C7'}
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* R Chart */}
          <div className="pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-[#0F172A]">R 极差控制图（先验判稳）</span>
              <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                UCL {result.uclR.toFixed(2)} · R̄ {result.rBar.toFixed(2)} · LCL{' '}
                {result.lclR.toFixed(2)}
              </span>
            </div>
            <svg
              viewBox={`0 0 ${width} ${rHeight}`}
              className="w-full h-auto"
              role="img"
              aria-label="R极差控制图"
              data-testid="spc-r-svg"
            >
              {[
                { label: 'UCL', val: result.uclR, color: '#DC2626' },
                { label: 'R̄', val: result.rBar, color: '#059669' },
                { label: 'LCL', val: result.lclR, color: '#94A3B8' },
              ].map((line) => (
                <g key={line.label}>
                  <line
                    x1={pad.left}
                    y1={toYR(line.val)}
                    x2={width - pad.right}
                    y2={toYR(line.val)}
                    stroke={line.color}
                    strokeWidth={line.label === 'R̄' ? '1.25' : '1'}
                    strokeDasharray={line.label === 'R̄' ? undefined : '4 3'}
                  />
                  <text
                    x={width - pad.right + 6}
                    y={toYR(line.val) + 3.5}
                    fill={line.color}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {line.label}
                  </text>
                </g>
              ))}

              <path d={rLinePath} fill="none" stroke="#0284C7" strokeWidth="1.75" />

              {result.rSeries.map((val, i) => {
                const isViol = rViolationPoints.has(i);
                const isSel = i === selectedIndex;
                return (
                  <g key={i} className="cursor-pointer" onClick={() => setSelectedIndex(i)}>
                    {isSel && (
                      <circle cx={toX(i)} cy={toYR(val)} r="8" fill="rgba(2,132,199,0.16)" />
                    )}
                    <circle
                      cx={toX(i)}
                      cy={toYR(val)}
                      r={isViol ? '4.5' : '3.2'}
                      fill={isViol ? '#DC2626' : '#1E3A8A'}
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                    {(i + 1) % 5 === 0 || i === 0 ? (
                      <text
                        x={toX(i)}
                        y={rHeight - 6}
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        #{i + 1}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Subgroup Perturbation Control + Violation Audit Log */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="text-xs font-semibold text-[#0F172A]">
                子组 #{selectedIndex + 1} 微调
              </span>
              <span className="text-xs font-mono tabular-nums text-[#64748B]">
                σ̂_within = {(result.rBar / result.constants.d2).toFixed(3)}
              </span>
            </div>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#475569]">子组均值 X̄</span>
                <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                  {currentPoint.xbar.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                className="eng-slider"
                min={48.0}
                max={52.0}
                step={0.05}
                value={currentPoint.xbar}
                onChange={(e) => updatePoint('xbar', Number(e.target.value))}
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#475569]">子组极差 R</span>
                <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
                  {currentPoint.r.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                className="eng-slider"
                min={0.2}
                max={4.2}
                step={0.1}
                value={currentPoint.r}
                onChange={(e) => updatePoint('r', Number(e.target.value))}
              />
            </label>

            {/* Quick subgroup selector */}
            <div className="grid grid-cols-10 gap-1 pt-1">
              {subgroups.map((_, i) => {
                const viol = xViolationPoints.has(i) || rViolationPoints.has(i);
                const sel = i === selectedIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedIndex(i)}
                    className={`h-7 text-[11px] font-mono tabular-nums rounded border transition-colors cursor-pointer ${
                      sel
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : viol
                          ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FCA5A5] font-semibold'
                          : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            {/* One-click anomaly injection buttons */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              <button
                type="button"
                onClick={() => updatePoint('xbar', Number((result.uclX + result.sigmaXbar * 0.7).toFixed(2)))}
                className="px-2.5 py-1 text-[11px] font-medium border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] rounded cursor-pointer"
              >
                注入 X̄ 越界点
              </button>
              <button
                type="button"
                onClick={() => updatePoint('r', Number((result.uclR * 1.25).toFixed(2)))}
                className="px-2.5 py-1 text-[11px] font-medium border border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] rounded cursor-pointer"
              >
                注入 R 图尖峰
              </button>
            </div>
          </div>

          {/* Violations List */}
          <div className="border-t border-[#E2E8F0] pt-4 space-y-2">
            <div className="text-xs font-semibold text-[#64748B]">判异规则实时检测</div>
            {result.xbarValidityWarning && (
              <div className="p-2.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-xs text-[#991B1B] leading-relaxed">
                先验阻断：R 图存在越界点导致 R̄ 失真，X̄ 图控制限（依赖 A₂R̄）不可信，必须先消除组内特殊原因。
              </div>
            )}
            {uniqueRuleSummaries.length === 0 ? (
              <div className="p-3 bg-[#ECFDF5] border border-[#A7F3D0] rounded-md text-xs text-[#065F46]">
                R 图与 X̄ 图均通过 Western Electric 八大规则检验，过程处于统计受控状态。
              </div>
            ) : (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                {uniqueRuleSummaries.map((item, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs flex flex-col gap-0.5"
                  >
                    <span className="font-medium text-[#DC2626]">{item.name}</span>
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      触发子组：#{item.points.join(', #')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Live ARL (Average Run Length) Detection Power Bar Strip */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
          <h3 className="text-xs font-bold text-[#0F172A]">
            平均运行链长（ARL）检出灵敏度 · 子组大小 n = {subgroupSize}
          </h3>
          <span className="text-[11px] font-mono text-[#64748B] tabular-nums">
            受控误报 ARL₀ ≈ 370 · 偏移 kσ 越大检出越快
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 font-mono tabular-nums">
          {arlCurve.map((pt) => (
            <div
              key={pt.shiftSigma}
              className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-center"
            >
              <div className="text-[10px] text-[#64748B]">{pt.shiftSigma.toFixed(2)}σ</div>
              <div
                className={`text-xs font-bold mt-0.5 ${
                  pt.shiftSigma === 0
                    ? 'text-[#059669]'
                    : pt.arl <= 3
                      ? 'text-[#1E3A8A]'
                      : 'text-[#0284C7]'
                }`}
              >
                {pt.arl >= 100 ? Math.round(pt.arl) : pt.arl.toFixed(1)}
              </div>
              <div className="text-[10px] text-[#94A3B8]">{(pt.detectProb * 100).toFixed(1)}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
