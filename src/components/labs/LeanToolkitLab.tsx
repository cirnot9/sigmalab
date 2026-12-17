import { useEffect, useMemo, useState } from 'react';
import { calculateDpmoSigma, calculateOee, calculateRty, sigmaToDpmo } from '../../engine/statistics';

type ToolTab = 'dpmo' | 'rty' | 'oee_little';

function resolveToolTab(presetId?: string): ToolTab {
  if (presetId === 'rty') return 'rty';
  if (presetId === 'oee' || presetId === 'littles_law' || presetId === 'oee_little') {
    return 'oee_little';
  }
  return 'dpmo';
}

interface Props {
  initialPresetId?: string;
}

export function LeanToolkitLab({ initialPresetId }: Props) {
  const [tab, setTab] = useState<ToolTab>(() => resolveToolTab(initialPresetId));

  useEffect(() => {
    if (!initialPresetId) return;
    setTab(resolveToolTab(initialPresetId));
  }, [initialPresetId]);

  // DPMO <-> Sigma
  const [units, setUnits] = useState(4000);
  const [opportunities, setOpportunities] = useState(25);
  const [defects, setDefects] = useState(120);
  const [targetSigma, setTargetSigma] = useState(4.5);

  // RTY multi-step
  const [steps, setSteps] = useState([
    { name: 'S1 冲压成型', yieldPct: 98.2 },
    { name: 'S2 激光焊接', yieldPct: 94.5 },
    { name: 'S3 表面涂装', yieldPct: 96.0 },
    { name: 'S4 精密总装', yieldPct: 97.5 },
    { name: 'S5 气密终检', yieldPct: 99.0 },
  ]);

  // OEE & Little's Law
  const [availability, setAvailability] = useState(90);
  const [performance, setPerformance] = useState(88);
  const [quality, setQuality] = useState(95);
  const [wip, setWip] = useState(120);
  const [throughput, setThroughput] = useState(24); // units/hour

  const dpmoRes = useMemo(
    () => calculateDpmoSigma(defects, units, opportunities),
    [defects, units, opportunities],
  );
  const sigmaPreview = useMemo(() => sigmaToDpmo(targetSigma), [targetSigma]);
  const rtyRes = useMemo(() => calculateRty(steps.map((s) => s.yieldPct)), [steps]);
  const oeeRes = useMemo(
    () => calculateOee(availability, performance, quality),
    [availability, performance, quality],
  );
  const leadTimeHours = throughput > 0 ? wip / throughput : 0;

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="精益与六西格玛工具切换"
        className="inline-flex flex-wrap p-0.5 bg-white border border-[#E2E8F0] rounded-md"
      >
        {(
          [
            { id: 'dpmo', label: 'DPMO ↔ 西格玛换算器' },
            { id: 'rty', label: 'RTY 流通合格率与隐蔽工厂' },
            { id: 'oee_little', label: 'OEE 损失瀑布与利特尔法则' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] transition-colors cursor-pointer ${
              tab === item.id ? 'bg-[#1E3A8A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'dpmo' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
              缺陷数据 → DPMO 与西格玛水平计算
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-[#64748B]">检验单元数 U</span>
                <input
                  type="number"
                  min={1}
                  value={units}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setUnits(Number.isFinite(v) ? Math.max(1, Math.round(v)) : 1);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#64748B]">单件机会数 O</span>
                <input
                  type="number"
                  min={1}
                  value={opportunities}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setOpportunities(Number.isFinite(v) ? Math.max(1, Math.round(v)) : 1);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#64748B]">总缺陷数 D</span>
                <input
                  type="number"
                  min={0}
                  value={defects}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setDefects(Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#E2E8F0] rounded-md"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 font-mono tabular-nums">
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">DPU</div>
                <div className="text-base font-bold text-[#0F172A] mt-0.5">
                  {dpmoRes.dpu.toFixed(4)}
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">DPMO</div>
                <div className="text-base font-bold text-[#1E3A8A] mt-0.5">
                  {dpmoRes.dpmo < 100 ? dpmoRes.dpmo.toFixed(1) : Math.round(dpmoRes.dpmo).toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">短期 Z_ST (+1.5σ)</div>
                <div className="text-base font-bold text-[#0284C7] mt-0.5">
                  {dpmoRes.zShort.toFixed(2)}σ
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">长期良率</div>
                <div className="text-base font-bold text-[#059669] mt-0.5">
                  {dpmoRes.yieldPct.toFixed(3)}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
                反向标尺：目标西格玛水平 → 对应 DPMO 与良率
              </h2>
              <label className="block space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">目标短期西格玛水平 Z_ST</span>
                  <span className="font-mono font-bold text-[#1E3A8A] tabular-nums">
                    {targetSigma.toFixed(2)}σ（Z_LT = {sigmaPreview.zLong.toFixed(2)}σ）
                  </span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={6.0}
                  step={0.1}
                  value={targetSigma}
                  onChange={(e) => setTargetSigma(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div className="p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-md">
                  <div className="text-[11px] text-[#1E3A8A]">对应长期 DPMO</div>
                  <div className="text-2xl font-bold text-[#1E3A8A] mt-1">
                    {sigmaPreview.dpmo < 100
                      ? sigmaPreview.dpmo.toFixed(1)
                      : Math.round(sigmaPreview.dpmo).toLocaleString()}
                  </div>
                </div>
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                  <div className="text-[11px] text-[#64748B]">长期合格率</div>
                  <div className="text-2xl font-bold text-[#0F172A] mt-1">
                    {sigmaPreview.yieldPct >= 99.99
                      ? `${sigmaPreview.yieldPct.toFixed(5)}%`
                      : `${sigmaPreview.yieldPct.toFixed(3)}%`}
                  </div>
                </div>
              </div>
            </div>
            <div className="text-xs text-[#64748B] font-mono">
              注：每提升 1 个西格玛水平，DPMO 约压降一个数量级（3σ=66,807 → 4σ=6,210 → 5σ=233 → 6σ=3.4）。
            </div>
          </div>
        </div>
      )}

      {tab === 'rty' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 items-stretch">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">多工序串联 RTY 衰减瀑布图</h2>
              <span className="font-mono text-sm font-bold text-[#1E3A8A] tabular-nums">
                RTY = {rtyRes.rtyPct.toFixed(2)}%
              </span>
            </div>

            <div className="space-y-3">
              {steps.map((s, idx) => {
                const cum = steps
                  .slice(0, idx + 1)
                  .reduce((acc, cur) => acc * (cur.yieldPct / 100), 1) * 100;
                const isBottleneck = idx === rtyRes.bottleneckIndex;
                return (
                  <div key={s.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0F172A]">
                        {s.name}{' '}
                        {isBottleneck && (
                          <span className="text-[#DC2626] font-semibold ml-1">· 瓶颈工序</span>
                        )}
                      </span>
                      <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                        单步 FTY {s.yieldPct.toFixed(1)}% · 累计 RTY {cum.toFixed(2)}%
                      </span>
                    </div>
                    <div className="h-3 bg-[#F1F5F9] rounded-sm overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          isBottleneck ? 'bg-[#DC2626]' : 'bg-[#0284C7]'
                        }`}
                        style={{ width: `${cum}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0] font-mono tabular-nums">
              <div>
                <div className="text-[11px] text-[#64748B]">末道表面良率</div>
                <div className="text-base font-bold text-[#0F172A]">
                  {steps[steps.length - 1].yieldPct.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">真实流通合格率 RTY</div>
                <div className="text-base font-bold text-[#1E3A8A]">{rtyRes.rtyPct.toFixed(2)}%</div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">隐蔽工厂返工/报废</div>
                <div className="text-base font-bold text-[#DC2626]">
                  {rtyRes.cumulativeLossPct.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3.5">
            <h3 className="text-xs font-bold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
              调节各工序首次通过率（FTY）
            </h3>
            {steps.map((s, idx) => (
              <label key={s.name} className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">{s.name}</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {s.yieldPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={75}
                  max={100}
                  step={0.1}
                  value={s.yieldPct}
                  onChange={(e) => {
                    const nextVal = Number(e.target.value);
                    setSteps((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, yieldPct: nextVal } : item)),
                    );
                  }}
                  className="eng-slider"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === 'oee_little' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* OEE Panel */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">TPM · OEE 设备综合效率分解</h2>
              <span
                className={`font-mono text-base font-bold tabular-nums ${
                  oeeRes.oeePct >= 85 ? 'text-[#059669]' : 'text-[#1E3A8A]'
                }`}
              >
                OEE = {oeeRes.oeePct.toFixed(1)}%
              </span>
            </div>

            {[
              { label: '时间开动率 Availability（故障/换模损失）', val: availability, set: setAvailability },
              { label: '性能开动率 Performance（空转/降速损失）', val: performance, set: setPerformance },
              { label: '合格品率 Quality（废品/开机损耗）', val: quality, set: setQuality },
            ].map((item) => (
              <label key={item.label} className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">{item.label}</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {item.val}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  step={1}
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>
            ))}

            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-[#334155]">
              世界级 OEE 标杆为 85.0%。当前差距{' '}
              <strong className="font-mono text-[#1E3A8A] tabular-nums">
                {oeeRes.worldClassGapPct.toFixed(1)}%
              </strong>
              ，首要损失维度为{' '}
              <strong>
                {oeeRes.primaryLoss === 'availability'
                  ? '时间开动率（建议导入 SMED 快速换模与预防保养）'
                  : oeeRes.primaryLoss === 'performance'
                    ? '性能开动率（建议消除微停机与节拍瓶颈）'
                    : '合格品率（建议导入防错与 SPC 过程控制）'}
              </strong>
              。
            </div>
          </div>

          {/* Little's Law Panel */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
                利特尔法则（Little’s Law）：前置周期与在制品控制
              </h2>
              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">在制品库存 WIP</span>
                  <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                    {wip} 件
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={400}
                  step={5}
                  value={wip}
                  onChange={(e) => setWip(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">瓶颈有效产出率 TH</span>
                  <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
                    {throughput} 件/小时
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={80}
                  step={2}
                  value={throughput}
                  onChange={(e) => setThroughput(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <div className="p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-md font-mono tabular-nums">
                <div className="text-[11px] text-[#1E3A8A]">平均生产前置时间 Lead Time = WIP / TH</div>
                <div className="text-2xl font-bold text-[#1E3A8A] mt-1">
                  {leadTimeHours.toFixed(2)} 小时
                  <span className="text-xs font-normal text-[#475569] ml-2">
                    （约 {(leadTimeHours * 60).toFixed(0)} 分钟）
                  </span>
                </div>
              </div>
            </div>
            <div className="text-xs text-[#475569] leading-relaxed">
              精益启示：当瓶颈产出率 TH 受限于物理设备时，盲目投料堆积 WIP 不会增加任何产出，只会成比例拉长交付周期并掩盖质量缺陷。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
