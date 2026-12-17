import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { calculateAttributeKappa, calculateGageRR } from '../../engine/statistics';

type MsaSubMode = 'gage_rr' | 'kappa';

const GRR_PRESETS = [
  {
    id: 'grr_pass',
    label: '达标精密三坐标',
    ev: 0.04,
    av: 0.03,
    pv: 0.85,
    tolerance: 6.0,
  },
  {
    id: 'grr_av_fail',
    label: '操作员再现性失控',
    ev: 0.09,
    av: 0.28,
    pv: 0.72,
    tolerance: 5.0,
  },
  {
    id: 'grr_ev_marginal',
    label: '量具重复性临界',
    ev: 0.22,
    av: 0.06,
    pv: 0.95,
    tolerance: 6.0,
  },
];

interface Props {
  initialPresetId?: string;
}

export function MsaLab({ initialPresetId }: Props) {
  const [subMode, setSubMode] = useState<MsaSubMode>(
    initialPresetId === 'kappa' ? 'kappa' : 'gage_rr',
  );

  // Gage R&R state
  const initGrr = GRR_PRESETS.find((p) => p.id === initialPresetId) ?? GRR_PRESETS[1];
  const [presetId, setPresetId] = useState(initGrr.id);
  const [ev, setEv] = useState(initGrr.ev);
  const [av, setAv] = useState(initGrr.av);
  const [pv, setPv] = useState(initGrr.pv);
  const [tolerance, setTolerance] = useState(initGrr.tolerance);

  useEffect(() => {
    if (!initialPresetId) return;
    if (initialPresetId === 'kappa') {
      setSubMode('kappa');
      return;
    }
    setSubMode('gage_rr');
    const found = GRR_PRESETS.find((item) => item.id === initialPresetId);
    if (found) {
      setPresetId(found.id);
      setEv(found.ev);
      setAv(found.av);
      setPv(found.pv);
      setTolerance(found.tolerance);
    }
  }, [initialPresetId]);

  // Attribute Kappa state (2x2 matrix)
  const [tp, setTp] = useState(23);
  const [fp, setFp] = useState(2);
  const [fn, setFn] = useState(3);
  const [tn, setTn] = useState(22);

  const grr = useMemo(() => calculateGageRR(ev, av, pv, tolerance), [ev, av, pv, tolerance]);
  const kappa = useMemo(() => calculateAttributeKappa(tp, fp, fn, tn), [tp, fp, fn, tn]);

  const applyPreset = (id: string) => {
    const p = GRR_PRESETS.find((item) => item.id === id);
    if (!p) return;
    setPresetId(p.id);
    setEv(p.ev);
    setAv(p.av);
    setPv(p.pv);
    setTolerance(p.tolerance);
  };

  const grrVerdictMeta =
    grr.verdict === 'acceptable'
      ? { label: '系统优秀（可接受）', cls: 'text-[#059669]', barCls: 'bg-[#059669]' }
      : grr.verdict === 'marginal'
        ? { label: '临界区间（需按成本权衡改善）', cls: 'text-[#D97706]', barCls: 'bg-[#D97706]' }
        : { label: '测量系统不可接受（须先整改）', cls: 'text-[#DC2626]', barCls: 'bg-[#DC2626]' };

  const kappaVerdictMeta =
    kappa.verdict === 'excellent'
      ? { label: '一致性优秀（κ ≥ 0.90）', cls: 'text-[#059669]' }
      : kappa.verdict === 'acceptable'
        ? { label: '满足最低标准（0.75 ≤ κ < 0.90）', cls: 'text-[#D97706]' }
        : { label: '一致性不可接受（κ < 0.75）', cls: 'text-[#DC2626]' };

  return (
    <div className="space-y-4">
      {/* Sub-mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="MSA 分析模式"
          className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'gage_rr'}
            onClick={() => setSubMode('gage_rr')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] transition-colors cursor-pointer ${
              subMode === 'gage_rr' ? 'bg-[#1E3A8A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            计量型 Gage R&R（ANOVA 方差分解）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'kappa'}
            onClick={() => setSubMode('kappa')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] transition-colors cursor-pointer ${
              subMode === 'kappa' ? 'bg-[#1E3A8A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            计数型 Kappa 一致性矩阵
          </button>
        </div>

        {subMode === 'gage_rr' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {GRR_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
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

      {subMode === 'gage_rr' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-5 items-stretch">
          {/* Left Stage: Variance Decomposition Charts + Minitab Session Output */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">
                AIAG 第四版 Gage R&R 方差分量与 %StudyVar 诊断
              </h2>
              <span className={`text-xs font-semibold ${grrVerdictMeta.cls}`}>
                {grrVerdictMeta.label}
              </span>
            </div>

            {/* 4 Key KPI Readouts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">%Study Var (GRR)</div>
                <div className={`text-lg font-bold mt-0.5 ${grrVerdictMeta.cls}`}>
                  {grr.studyVarGrrPct.toFixed(2)}%
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">%Tolerance (P/T)</div>
                <div className="text-lg font-bold text-[#0F172A] mt-0.5">
                  {grr.toleranceGrrPct.toFixed(2)}%
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">%Contribution</div>
                <div className="text-lg font-bold text-[#0284C7] mt-0.5">
                  {grr.varContribGrrPct.toFixed(2)}%
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">分辨类别数 ndc</div>
                <div
                  className={`text-lg font-bold mt-0.5 ${
                    grr.ndc >= 5 ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {grr.ndc}{' '}
                  <span className="text-[11px] font-normal text-[#64748B]">(≥5)</span>
                </div>
              </div>
            </div>

            {/* Visual Horizontal Bar Comparison: %Contribution vs %StudyVar vs %Tolerance */}
            <div className="space-y-3">
              {[
                { label: 'Total Gage R&R', contrib: grr.varContribGrrPct, sv: grr.studyVarGrrPct, color: '#1E3A8A' },
                { label: 'Repeatability (EV 重复性)', contrib: grr.varContribEvPct, sv: grr.studyVarEvPct, color: '#0284C7' },
                { label: 'Reproducibility (AV 再现性)', contrib: grr.varContribAvPct, sv: grr.studyVarAvPct, color: '#D97706' },
                { label: 'Part-To-Part (PV 零件间)', contrib: grr.varContribPvPct, sv: grr.studyVarPvPct, color: '#059669' },
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">{row.label}</span>
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                      %Contrib {row.contrib.toFixed(1)}% · %StudyVar {row.sv.toFixed(1)}%
                    </span>
                  </div>
                  <div className="relative h-3 bg-[#F1F5F9] rounded-sm overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${Math.min(100, row.sv)}%`,
                        backgroundColor: row.color,
                      }}
                    />
                    {/* 10% and 30% AIAG reference thresholds */}
                    <span
                      className="absolute top-0 bottom-0 w-px bg-[#059669]/60"
                      style={{ left: '10%' }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute top-0 bottom-0 w-px bg-[#DC2626]/60"
                      style={{ left: '30%' }}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B] pt-1">
                <span>AIAG 阈值线：10% 优秀 / 30% 不可接受</span>
                <span>注意：%Contribution 总和 = 100%，%StudyVar 总和 &gt; 100%</span>
              </div>
            </div>

            {/* Authentic Minitab Session Output Table */}
            <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
              <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                    <th className="py-2 px-3 font-semibold">Source (Minitab 输出模拟)</th>
                    <th className="py-2 px-3 font-semibold text-right">StdDev (SD)</th>
                    <th className="py-2 px-3 font-semibold text-right">StudyVar (6×SD)</th>
                    <th className="py-2 px-3 font-semibold text-right">%Contribution</th>
                    <th className="py-2 px-3 font-semibold text-right">%Study Var</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr className="font-semibold bg-[#F8FAFC]/60">
                    <td className="py-2 px-3">Total Gage R&R</td>
                    <td className="py-2 px-3 text-right">{grr.grr.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{(6 * grr.grr).toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{grr.varContribGrrPct.toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right">{grr.studyVarGrrPct.toFixed(2)}%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 pl-5">Repeatability (EV)</td>
                    <td className="py-2 px-3 text-right">{grr.ev.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{(6 * grr.ev).toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{grr.varContribEvPct.toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right">{grr.studyVarEvPct.toFixed(2)}%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 pl-5">Reproducibility (AV)</td>
                    <td className="py-2 px-3 text-right">{grr.av.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{(6 * grr.av).toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{grr.varContribAvPct.toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right">{grr.studyVarAvPct.toFixed(2)}%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3">Part-To-Part (PV)</td>
                    <td className="py-2 px-3 text-right">{grr.pv.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{(6 * grr.pv).toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{grr.varContribPvPct.toFixed(2)}%</td>
                    <td className="py-2 px-3 text-right">{grr.studyVarPvPct.toFixed(2)}%</td>
                  </tr>
                  <tr className="font-semibold">
                    <td className="py-2 px-3">Total Variation (TV)</td>
                    <td className="py-2 px-3 text-right">{grr.tv.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">{(6 * grr.tv).toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">100.00%</td>
                    <td className="py-2 px-3 text-right">100.00%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Controls */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
                <h3 className="text-xs font-bold text-[#0F172A]">方差分量参数调节</h3>
                <button
                  type="button"
                  onClick={() => applyPreset(presetId)}
                  className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  重置
                </button>
              </div>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">量具重复性 σ_EV</span>
                  <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                    {ev.toFixed(3)} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={0.01}
                  max={0.5}
                  step={0.01}
                  value={ev}
                  onChange={(e) => setEv(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">人员再现性 σ_AV</span>
                  <span className="font-mono font-semibold text-[#D97706] tabular-nums">
                    {av.toFixed(3)} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.5}
                  step={0.01}
                  value={av}
                  onChange={(e) => setAv(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">零件间真实波动 σ_PV</span>
                  <span className="font-mono font-semibold text-[#059669] tabular-nums">
                    {pv.toFixed(2)} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={2.0}
                  step={0.05}
                  value={pv}
                  onChange={(e) => setPv(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">规格公差宽度 (USL − LSL)</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {tolerance.toFixed(2)} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={12.0}
                  step={0.25}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>
            </div>

            <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs text-[#334155] leading-relaxed space-y-1.5">
              <div className="font-semibold text-[#0F172A]">工程诊断建议</div>
              {grr.verdict === 'acceptable' ? (
                <p>测量系统分辨力充分（ndc = {grr.ndc} ≥ 5），可直接进入过程能力分析与 SPC 控制阶段。</p>
              ) : grr.primaryDriver === 'reproducibility' ? (
                <p>
                  再现性（AV = {av.toFixed(3)}）显著大于重复性，首要矛盾在于<strong>人员操作手法差异或装夹定位不统一</strong>，优先标准化测量 SOP 与定位夹具。
                </p>
              ) : grr.primaryDriver === 'repeatability' ? (
                <p>
                  重复性（EV = {ev.toFixed(3)}）主导总测量误差，首要矛盾在于<strong>量具本身精度不足、磨损或分辨率过粗</strong>，需校准维修或升级高分辨量仪。
                </p>
              ) : (
                <p>重复性与再现性误差相当，需同步核查量具校准状态与操作员定位规范。</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Attribute MSA Kappa Matrix */
        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-5 items-stretch">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">计数型 MSA · 2×2 一致性混淆矩阵</h2>
              <span className={`text-xs font-semibold ${kappaVerdictMeta.cls}`}>
                {kappaVerdictMeta.label}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">Cohen’s Kappa</div>
                <div className={`text-xl font-bold mt-0.5 ${kappaVerdictMeta.cls}`}>
                  {kappa.kappa.toFixed(3)}
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">观测一致率 Po</div>
                <div className="text-xl font-bold text-[#0F172A] mt-0.5">
                  {(kappa.observedAgreement * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">漏检率 (客户风险 β)</div>
                <div className="text-xl font-bold text-[#DC2626] mt-0.5">
                  {(kappa.falseAcceptRate * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                <div className="text-[11px] text-[#64748B]">误杀率 (生产风险 α)</div>
                <div className="text-xl font-bold text-[#D97706] mt-0.5">
                  {(kappa.falseRejectRate * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
              <table className="w-full text-center border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                    <th className="py-2.5 px-3 text-left">检验员判定 \ 专家基准</th>
                    <th className="py-2.5 px-3">基准：合格 (Pass)</th>
                    <th className="py-2.5 px-3">基准：不合格 (Fail)</th>
                    <th className="py-2.5 px-3">行合计</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr>
                    <td className="py-3 px-3 text-left font-semibold text-[#0F172A]">判为合格</td>
                    <td className="py-3 px-3 bg-[#ECFDF5] text-[#065F46] font-bold">
                      {tp}（正确放行）
                    </td>
                    <td className="py-3 px-3 bg-[#FEF2F2] text-[#991B1B] font-bold">
                      {fp}（漏检流出）
                    </td>
                    <td className="py-3 px-3 text-[#64748B]">{tp + fp}</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3 text-left font-semibold text-[#0F172A]">判为不合格</td>
                    <td className="py-3 px-3 bg-[#FFFBEB] text-[#92400E] font-bold">
                      {fn}（误判报废）
                    </td>
                    <td className="py-3 px-3 bg-[#ECFDF5] text-[#065F46] font-bold">
                      {tn}（准确拦截）
                    </td>
                    <td className="py-3 px-3 text-[#64748B]">{fn + tn}</td>
                  </tr>
                  <tr className="bg-[#F8FAFC] text-[#475569] font-semibold">
                    <td className="py-2.5 px-3 text-left">列合计（N = {kappa.total}）</td>
                    <td className="py-2.5 px-3">{tp + fn}</td>
                    <td className="py-2.5 px-3">{fp + tn}</td>
                    <td className="py-2.5 px-3">{kappa.total}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-bold text-[#0F172A] pb-2.5 border-b border-[#E2E8F0]">
              调节 50 件标准盲测样品判定频数
            </h3>
            {[
              { label: '合格判合格（TP）', val: tp, set: setTp, max: 40 },
              { label: '不良漏检为合格（FP · β 风险）', val: fp, set: setFp, max: 20 },
              { label: '合格误杀为不良（FN · α 风险）', val: fn, set: setFn, max: 20 },
              { label: '不良准确拦截（TN）', val: tn, set: setTn, max: 40 },
            ].map((ctrl) => (
              <label key={ctrl.label} className="block space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#475569]">{ctrl.label}</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {ctrl.val} 件
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={ctrl.max}
                  step={1}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>
            ))}
            <div className="pt-3 border-t border-[#E2E8F0] text-xs font-mono text-[#475569] leading-relaxed">
              公式：κ = (Po − Pe) / (1 − Pe) = ({kappa.observedAgreement.toFixed(3)} −{' '}
              {kappa.expectedAgreement.toFixed(3)}) / (1 − {kappa.expectedAgreement.toFixed(3)}) ={' '}
              <strong className="text-[#1E3A8A]">{kappa.kappa.toFixed(3)}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
