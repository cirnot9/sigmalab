import { useState } from 'react';
import type { TopicDiagramType } from '../../data/topicVisuals';

function buildGaussianPath(
  mean: number,
  sd: number,
  xMin: number,
  xMax: number,
  left: number,
  width: number,
  baseY: number,
  peakH: number,
  steps = 80,
) {
  const pts: [number, number][] = [];
  const maxPdf = 1 / (sd * Math.sqrt(2 * Math.PI));
  for (let i = 0; i <= steps; i++) {
    const xVal = xMin + ((xMax - xMin) * i) / steps;
    const pdf = Math.exp(-0.5 * ((xVal - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
    const px = left + ((xVal - xMin) / (xMax - xMin)) * width;
    const py = baseY - (pdf / maxPdf) * peakH;
    pts.push([px, py]);
  }
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function NormalShiftDiagram() {
  const [shifted, setShifted] = useState(true);
  const xMin = -7.5;
  const xMax = 7.5;
  const left = 40;
  const width = 560;
  const baseY = 175;
  const mapX = (v: number) => left + ((v - xMin) / (xMax - xMin)) * width;

  const centeredPath = buildGaussianPath(0, 1, xMin, xMax, left, width, baseY, 122);
  const shiftedPath = buildGaussianPath(1.5, 1, xMin, xMax, left, width, baseY, 122);

  // Build shaded tail beyond USL (+6) when shifted (or zoomed illustration at USL=4.5/6)
  const uslX = mapX(6);
  const lslX = mapX(-6);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-md">
          <button
            type="button"
            onClick={() => setShifted(false)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              !shifted ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            短期居中（0σ 漂移）
          </button>
          <button
            type="button"
            onClick={() => setShifted(true)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              shifted ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            长期漂移（+1.5σ）
          </button>
        </div>
        <span className="font-mono text-[11px] text-[#475569] tabular-nums">
          {shifted
            ? 'Cp = 2.00 · Cpk = 1.50 · Z_LT = 4.5σ → 3.4 DPMO'
            : 'Cp = 2.00 · Cpk = 2.00 · Z_ST = 6.0σ → 0.002 DPMO'}
        </span>
      </div>

      <svg viewBox="0 0 640 212" className="w-full h-auto" role="img" aria-label="正态分布与1.5σ漂移图解">
        {/* Baseline */}
        <line x1={left} y1={baseY} x2={left + width} y2={baseY} stroke="#CBD5E1" strokeWidth="1.2" />
        {/* LSL & USL */}
        <line x1={lslX} y1="22" x2={lslX} y2={baseY} stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1={uslX} y1="22" x2={uslX} y2={baseY} stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={lslX} y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
          LSL (-6σ)
        </text>
        <text x={uslX} y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
          USL (+6σ)
        </text>

        {/* Target center line */}
        <line x1={mapX(0)} y1="30" x2={mapX(0)} y2={baseY} stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
        <text
          x={shifted ? mapX(-0.18) : mapX(0)}
          y="196"
          textAnchor={shifted ? 'end' : 'middle'}
          fontSize="10.5"
          fill="#475569"
          fontFamily="JetBrains Mono, monospace"
        >
          Target T (0)
        </text>

        {/* Centered distribution */}
        <path
          d={`${centeredPath} L${left + width},${baseY} L${left},${baseY} Z`}
          fill={shifted ? 'rgba(30, 58, 138, 0.07)' : 'rgba(2, 132, 199, 0.16)'}
        />
        <path
          d={centeredPath}
          fill="none"
          stroke={shifted ? '#94A3B8' : '#1E3A8A'}
          strokeWidth={shifted ? '1.5' : '2.2'}
          strokeDasharray={shifted ? '4 3' : undefined}
        />

        {/* Shifted distribution */}
        {shifted && (
          <>
            <path
              d={`${shiftedPath} L${left + width},${baseY} L${left},${baseY} Z`}
              fill="rgba(2, 132, 199, 0.18)"
            />
            <path d={shiftedPath} fill="none" stroke="#0284C7" strokeWidth="2.4" />
            <line x1={mapX(1.5)} y1="44" x2={mapX(1.5)} y2={baseY} stroke="#0284C7" strokeWidth="1.2" strokeDasharray="3 3" />
            {/* Shift arrow */}
            <line x1={mapX(0)} y1="42" x2={mapX(1.45)} y2="42" stroke="#D97706" strokeWidth="2" />
            <polygon points={`${mapX(1.5)},42 ${mapX(1.32)},38 ${mapX(1.32)},46`} fill="#D97706" />
            <text x={mapX(0.75)} y="35" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309" fontFamily="JetBrains Mono, monospace">
              +1.5σ 漂移
            </text>
            {/* Remaining 4.5σ bracket */}
            <line x1={mapX(1.5)} y1="74" x2={uslX} y2="74" stroke="#1E3A8A" strokeWidth="1.4" />
            <line x1={mapX(1.5)} y1="69" x2={mapX(1.5)} y2="79" stroke="#1E3A8A" strokeWidth="1.4" />
            <line x1={uslX} y1="69" x2={uslX} y2="79" stroke="#1E3A8A" strokeWidth="1.4" />
            <text x={(mapX(1.5) + uslX) / 2} y="67" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
              余量 4.5σ → 3.4 DPMO
            </text>
            <text x={mapX(1.65)} y="196" textAnchor="start" fontSize="10.5" fontWeight="600" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
              μ + 1.5σ
            </text>
          </>
        )}

        {/* Cp bracket */}
        <line x1={mapX(-3)} y1="126" x2={mapX(3)} y2="126" stroke="#059669" strokeWidth="1.4" />
        <line x1={mapX(-3)} y1="121" x2={mapX(-3)} y2="131" stroke="#059669" strokeWidth="1.4" />
        <line x1={mapX(3)} y1="121" x2={mapX(3)} y2="131" stroke="#059669" strokeWidth="1.4" />
        <text x={mapX(0)} y="142" textAnchor="middle" fontSize="10" fontWeight="600" fill="#059669" fontFamily="JetBrains Mono, monospace">
          过程声 6σ（99.73%）
        </text>
      </svg>
    </div>
  );
}

function BeltOrgTeamDiagram() {
  const tiers = [
    { label: '倡导者 Champion', role: '战略选项 · 资源预算 · 关口审批', w: 230, fill: '#1E3A8A', text: '#FFFFFF' },
    { label: '黑带大师 MBB', role: '方法论导师 · 复杂统计与 DOE 评审', w: 320, fill: '#1D4ED8', text: '#FFFFFF' },
    { label: '黑带 BB（全职）', role: '跨职能重大攻关 · 年化收益 ¥100万+', w: 420, fill: '#0284C7', text: '#FFFFFF' },
    { label: '绿带 GB（兼职）', role: '本职部门持续改进 · 数据采集与执行', w: 520, fill: '#E0F2FE', text: '#0F172A' },
    { label: '黄带 / 白带 YB·WB', role: '一线 5S/防错/标准作业与全员质量文化', w: 600, fill: '#F1F5F9', text: '#334155' },
  ];

  return (
    <svg viewBox="0 0 640 218" className="w-full h-auto" role="img" aria-label="六西格玛角色金字塔">
      {tiers.map((t, i) => {
        const x = (640 - t.w) / 2;
        const y = 10 + i * 40;
        return (
          <g key={t.label}>
            <rect x={x} y={y} width={t.w} height="33" rx="5" fill={t.fill} stroke="#CBD5E1" strokeWidth={i >= 3 ? '1' : '0'} />
            <text x="320" y={y + 14} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={t.text}>
              {t.label}
            </text>
            <text x="320" y={y + 27} textAnchor="middle" fontSize="10" fill={i < 3 ? 'rgba(255,255,255,0.88)' : '#475569'}>
              {t.role}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DmaicFunnelDiagram() {
  const stages = [
    { code: 'D', name: '界定', count: '25+ 潜在 X', desc: '章程 · SIPOC · CTQ', h: 112, color: '#1E3A8A' },
    { code: 'M', name: '测量', count: '15 候选 X', desc: 'MSA · 基线 Cpk', h: 94, color: '#1D4ED8' },
    { code: 'A', name: '分析', count: '5–6 显著 X', desc: 'ANOVA · 回归检验', h: 74, color: '#0284C7' },
    { code: 'I', name: '改进', count: '2–3 关键 X', desc: 'DOE · 防错 · 试点', h: 56, color: '#0891B2' },
    { code: 'C', name: '控制', count: '稳态锁定', desc: 'SPC · 控制计划', h: 46, color: '#059669' },
  ];

  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="DMAIC 变异收敛漏斗图">
      {stages.map((s, i) => {
        const x = 18 + i * 124;
        const y = 92 - s.h / 2;
        return (
          <g key={s.code}>
            <rect x={x} y={y} width="106" height={s.h} rx="6" fill={s.color} />
            <text x={x + 53} y={y + 22} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
              {s.code} · {s.name}
            </text>
            <text x={x + 53} y={y + s.h - 12} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="rgba(255,255,255,0.92)" fontFamily="JetBrains Mono, monospace">
              {s.count}
            </text>
            <text x={x + 53} y="170" textAnchor="middle" fontSize="10.5" fill="#334155">
              {s.desc}
            </text>
            {i < stages.length - 1 && (
              <g>
                <line x1={x + 108} y1="92" x2={x + 122} y2="92" stroke="#94A3B8" strokeWidth="1.5" />
                <polygon points={`${x + 123},92 ${x + 117},88 ${x + 117},96`} fill="#94A3B8" />
                <text x={x + 115} y="152" textAnchor="middle" fontSize="9.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
                  G{i + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
      <text x="320" y="191" textAnchor="middle" fontSize="10.5" fill="#64748B">
        G1–G4 为 Champion 阶段关口评审（Tollgate）：数据不达标绝不放行至下一阶段
      </text>
    </svg>
  );
}

function LssSynergyDiagram() {
  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="精益与六西格玛双引擎协同图">
      {/* Left: Lean Speed */}
      <rect x="16" y="16" width="286" height="166" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="32" y="38" fontSize="12" fontWeight="700" fill="#0284C7">
        精益引擎（Lean）· 提速与消除浪费
      </text>
      <text x="32" y="58" fontSize="10.5" fill="#64748B">
        改进前：非增值等待占 92%（交期 6.5 天）
      </text>
      <rect x="32" y="66" width="250" height="18" rx="3" fill="#FEE2E2" stroke="#FCA5A5" />
      <rect x="32" y="66" width="24" height="18" rx="3" fill="#059669" />
      <text x="157" y="79" textAnchor="middle" fontSize="10" fill="#991B1B" fontFamily="JetBrains Mono, monospace">
        WIP 排队 / 换型 / 返工 (92% NVA)
      </text>

      <text x="32" y="108" fontSize="10.5" fill="#0F172A" fontWeight="600">
        SMED + 拉动看板后：交期压缩至 2.1 天
      </text>
      <rect x="32" y="116" width="84" height="18" rx="3" fill="#E0F2FE" stroke="#7DD3FC" />
      <rect x="32" y="116" width="24" height="18" rx="3" fill="#059669" />
      <text x="128" y="129" fontSize="10.5" fontWeight="700" fill="#059669" fontFamily="JetBrains Mono, monospace">
        −68% 周期压缩
      </text>
      <text x="32" y="164" fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
        Little 法则：LT = WIP / 产出率
      </text>

      {/* Right: Six Sigma Variation */}
      <rect x="320" y="16" width="304" height="166" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="336" y="38" fontSize="12" fontWeight="700" fill="#1E3A8A">
        六西格玛引擎（6σ）· 收窄波动与居中
      </text>
      <line x1="340" y1="150" x2="604" y2="150" stroke="#CBD5E1" />
      <line x1="382" y1="54" x2="382" y2="150" stroke="#DC2626" strokeDasharray="3 3" />
      <line x1="562" y1="54" x2="562" y2="150" stroke="#DC2626" strokeDasharray="3 3" />
      <text x="382" y="50" textAnchor="middle" fontSize="9.5" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
        LSL
      </text>
      <text x="562" y="50" textAnchor="middle" fontSize="9.5" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
        USL
      </text>
      {/* Wide off-center before curve */}
      <path
        d={buildGaussianPath(0.9, 1.85, -5, 5, 340, 264, 150, 42)}
        fill="rgba(220, 38, 38, 0.12)"
        stroke="#DC2626"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      {/* Narrow centered after curve */}
      <path
        d={buildGaussianPath(0, 0.65, -5, 5, 340, 264, 150, 88)}
        fill="rgba(2, 132, 199, 0.18)"
        stroke="#1E3A8A"
        strokeWidth="2.2"
      />
      <text x="472" y="168" textAnchor="middle" fontSize="10.5" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
        Cpk 0.81（红虚线）→ 1.62（蓝实线）
      </text>
    </svg>
  );
}

function RtyHiddenFactoryDiagram() {
  const steps = [
    { name: '工序 1', fty: '95%', rework: '5 件返工', pass: 95 },
    { name: '工序 2', fty: '92%', rework: '8 件返工', pass: 87.4 },
    { name: '工序 3', fty: '94%', rework: '6 件返工', pass: 82.2 },
    { name: '工序 4', fty: '96%', rework: '4 件返工', pass: 78.9 },
  ];
  return (
    <svg viewBox="0 0 640 202" className="w-full h-auto" role="img" aria-label="RTY流通合格率与隐蔽工厂示意图">
      <text x="20" y="22" fontSize="11" fontWeight="600" fill="#475569">
        投入 100 件原料
      </text>
      {steps.map((s, i) => {
        const x = 20 + i * 150;
        return (
          <g key={s.name}>
            <rect x={x} y="36" width="116" height="58" rx="6" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.5" />
            <text x={x + 58} y="58" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
              {s.name}
            </text>
            <text x={x + 58} y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
              FTY = {s.fty}
            </text>
            {i < steps.length - 1 && (
              <>
                <line x1={x + 116} y1="65" x2={x + 148} y2="65" stroke="#1E3A8A" strokeWidth="1.6" />
                <polygon points={`${x + 150},65 ${x + 143},61 ${x + 143},69`} fill="#1E3A8A" />
              </>
            )}
            {/* Rework hidden factory loop */}
            <path
              d={`M ${x + 82} 94 L ${x + 82} 122 L ${x + 34} 122 L ${x + 34} 96`}
              fill="none"
              stroke="#D97706"
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
            <polygon points={`${x + 34},95 ${x + 30},101 ${x + 38},101`} fill="#D97706" />
            <text x={x + 58} y="138" textAnchor="middle" fontSize="10" fill="#B45309" fontFamily="JetBrains Mono, monospace">
              {s.rework}
            </text>
          </g>
        );
      })}
      {/* Bottom comparison strip */}
      <rect x="20" y="156" width="290" height="34" rx="5" fill="#FEF2F2" stroke="#FECACA" />
      <text x="165" y="177" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B" fontFamily="JetBrains Mono, monospace">
        传统最终良率 FPY = 96.5%（掩盖 23 次返工）
      </text>
      <rect x="330" y="156" width="290" height="34" rx="5" fill="#EFF6FF" stroke="#BFDBFE" />
      <text x="475" y="177" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
        真实 RTY = 0.95×0.92×0.94×0.96 = 78.9%
      </text>
    </svg>
  );
}

function CopqIcebergDiagram() {
  return (
    <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="COPQ 质量成本冰山模型">
      {/* Waterline */}
      <rect x="0" y="76" width="640" height="134" fill="#EFF6FF" opacity="0.55" />
      <line x1="16" y1="76" x2="624" y2="76" stroke="#0284C7" strokeWidth="1.8" strokeDasharray="5 4" />
      <text x="24" y="70" fontSize="10.5" fontWeight="600" fill="#0284C7">
        财务账面可见水位线
      </text>

      {/* Iceberg geometry */}
      <polygon points="180,14 238,76 122,76" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.8" />
      <polygon points="122,76 238,76 286,154 218,196 108,184 74,132" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.8" />
      <text x="180" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
        4%–5%
      </text>
      <text x="180" y="132" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
        15%–25%
      </text>
      <text x="180" y="150" textAnchor="middle" fontSize="10.5" fill="#1E3A8A">
        隐性劣质质量成本
      </text>

      {/* Right Annotations */}
      <text x="322" y="34" fontSize="12" fontWeight="700" fill="#0F172A">
        显性 COPQ（可直接计入财务硬收益）
      </text>
      <text x="322" y="54" fontSize="11" fill="#475569">
        报废材料 · 返工重检 · 售后三包索赔 · 客诉罚款
      </text>

      <text x="322" y="106" fontSize="12" fontWeight="700" fill="#1E3A8A">
        隐性 COPQ（水面下的利润黑洞）
      </text>
      <text x="322" y="128" fontSize="11" fill="#334155">
        • 产线停机救火、加急空运运费、超额安全库存
      </text>
      <text x="322" y="148" fontSize="11" fill="#334155">
        • 工程变更反复折腾、销售折扣与隐性客户流失
      </text>
      <text x="322" y="176" fontSize="10.5" fontWeight="600" fill="#B45309">
        注：结项审计仅将实际削减损益表支出的部分计为硬收益（Hard Savings）
      </text>
    </svg>
  );
}

function BscStrategyDiagram() {
  const layers = [
    { name: '财务维度', kpi: 'COPQ 降本 · 净硬收益 · ROI', color: '#1E3A8A' },
    { name: '客户维度', kpi: '准时交付 OTD · 客诉 PPM · NPS', color: '#0284C7' },
    { name: '内部流程', kpi: '过程能力 Cpk · RTY · 交付周期', color: '#0891B2' },
    { name: '学习与成长', kpi: '绿带/黑带认证率 · 标准化与防错能力', color: '#059669' },
  ];
  return (
    <svg viewBox="0 0 640 202" className="w-full h-auto" role="img" aria-label="平衡计分卡四维因果战略地图">
      {layers.map((l, i) => {
        const y = 14 + i * 46;
        return (
          <g key={l.name}>
            <rect x="64" y={y} width="144" height="34" rx="5" fill={l.color} />
            <text x="136" y={y + 21} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
              {l.name}
            </text>
            <rect x="218" y={y} width="358" height="34" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
            <text x="234" y={y + 21} fontSize="11.5" fill="#0F172A">
              {l.kpi}
            </text>
            {i > 0 && (
              <g>
                <line x1="136" y1={y} x2="136" y2={y - 11} stroke="#64748B" strokeWidth="1.6" />
                <polygon points={`136,${y - 12} 132,${y - 6} 140,${y - 6}`} fill="#64748B" />
              </g>
            )}
          </g>
        );
      })}
      <text x="34" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#64748B" transform="rotate(-90 34 106)">
        自下而上因果驱动
      </text>
    </svg>
  );
}

function PertPlanningDiagram() {
  return (
    <svg viewBox="0 0 640 188" className="w-full h-auto" role="img" aria-label="PERT 关键路径网络图">
      {/* Critical Path Edges (Red/Navy bold) */}
      <line x1="120" y1="62" x2="220" y2="62" stroke="#DC2626" strokeWidth="2.4" />
      <line x1="330" y1="62" x2="430" y2="62" stroke="#DC2626" strokeWidth="2.4" />
      <line x1="540" y1="62" x2="588" y2="96" stroke="#DC2626" strokeWidth="2.4" />
      {/* Non-critical Edges */}
      <line x1="120" y1="74" x2="220" y2="130" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="330" y1="130" x2="430" y2="130" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="540" y1="130" x2="588" y2="104" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Nodes */}
      {[
        { x: 18, y: 40, title: 'A · 界定与MSA', dur: '4周 · Slack 0', crit: true },
        { x: 220, y: 40, title: 'C · 根因DOE', dur: '7周 · Slack 0', crit: true },
        { x: 430, y: 40, title: 'E · 试点控稳', dur: '5周 · Slack 0', crit: true },
        { x: 220, y: 108, title: 'B · 夹具加工', dur: '3周 · Slack 4', crit: false },
        { x: 430, y: 108, title: 'D · SOP编写', dur: '4周 · Slack 4', crit: false },
      ].map((n) => (
        <g key={n.title}>
          <rect
            x={n.x}
            y={n.y}
            width="110"
            height="44"
            rx="6"
            fill={n.crit ? '#FEF2F2' : '#FFFFFF'}
            stroke={n.crit ? '#DC2626' : '#CBD5E1'}
            strokeWidth={n.crit ? '1.8' : '1.2'}
          />
          <text x={n.x + 55} y={n.y + 19} textAnchor="middle" fontSize="11" fontWeight="700" fill={n.crit ? '#991B1B' : '#0F172A'}>
            {n.title}
          </text>
          <text x={n.x + 55} y={n.y + 35} textAnchor="middle" fontSize="10" fill={n.crit ? '#DC2626' : '#64748B'} fontFamily="JetBrains Mono, monospace">
            {n.dur}
          </text>
        </g>
      ))}
      <circle cx="602" cy="100" r="18" fill="#1E3A8A" />
      <text x="602" y="104" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
        结项
      </text>
      <text x="320" y="178" textAnchor="middle" fontSize="11" fontWeight="600" fill="#991B1B" fontFamily="JetBrains Mono, monospace">
        关键路径 = A(4) + C(7) + E(5) = 16 周（总时差 Slack = 0）
      </text>
    </svg>
  );
}

function SipocBlueprintDiagram() {
  const cols = [
    { k: 'S', title: '供应商', items: ['正极浆料厂', '铝箔供应商', '设备运维部'], accent: '#475569' },
    { k: 'I', title: '输入 (X)', items: ['浆料固含量', '铝箔厚度', '涂布参数'], accent: '#0284C7' },
    { k: 'P', title: '宏观流程 (≤5步)', items: ['1. 上料配浆', '2. 挤压涂布', '3. 烘箱干燥', '4. 在线测厚'], accent: '#1E3A8A' },
    { k: 'O', title: '输出 (Y)', items: ['涂布极片卷', '面密度 Cpk', 'SPC 批次卡'], accent: '#059669' },
    { k: 'C', title: '客户', items: ['辊压下工序', '电芯装配厂', '终端车企'], accent: '#0F172A' },
  ];
  return (
    <svg viewBox="0 0 640 176" className="w-full h-auto" role="img" aria-label="SIPOC 宏观流程图">
      {cols.map((c, i) => {
        const x = 12 + i * 125;
        return (
          <g key={c.k}>
            <rect x={x} y="14" width="114" height="32" rx="5" fill={c.accent} />
            <text x={x + 57} y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
              {c.k} · {c.title}
            </text>
            <rect x={x} y="52" width="114" height="108" rx="5" fill="#FFFFFF" stroke="#CBD5E1" />
            {c.items.map((it, idx) => (
              <text key={it} x={x + 12} y={74 + idx * 22} fontSize="10.5" fill="#334155">
                {it}
              </text>
            ))}
            {i < cols.length - 1 && (
              <polygon points={`${x + 123},30 ${x + 116},26 ${x + 116},34`} fill="#94A3B8" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function KanoCtqDiagram() {
  const [focus, setFocus] = useState<'all' | 'must' | 'perf' | 'delight'>('all');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {(
          [
            { id: 'all', label: '全部曲线' },
            { id: 'must', label: '必备属性 (Must-be)' },
            { id: 'perf', label: '期望属性 (1-D)' },
            { id: 'delight', label: '魅力属性 (Delighter)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFocus(item.id)}
            className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer transition-colors ${
              focus === item.id
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 640 215" className="w-full h-auto" role="img" aria-label="Kano 模型曲线图">
        {/* Axes */}
        <line x1="60" y1="108" x2="410" y2="108" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="235" y1="18" x2="235" y2="196" stroke="#94A3B8" strokeWidth="1.2" />
        <text x="235" y="13" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">
          客户极度满意 (+)
        </text>
        <text x="235" y="210" textAnchor="middle" fontSize="10.5" fill="#64748B">
          极度不满 (−)
        </text>
        <text x="415" y="112" fontSize="10.5" fill="#475569">
          实现充分 →
        </text>
        <text x="12" y="112" fontSize="10.5" fill="#64748B">
          ← 缺失
        </text>

        {/* Attractive / Delighter */}
        <path
          d="M 85 104 Q 235 102 382 26"
          fill="none"
          stroke="#059669"
          strokeWidth={focus === 'delight' ? 3.2 : 2.2}
          opacity={focus === 'all' || focus === 'delight' ? 1 : 0.22}
        />
        <text x="342" y="34" fontSize="10.5" fontWeight="700" fill="#059669">
          魅力型
        </text>

        {/* One-Dimensional */}
        <line
          x1="92"
          y1="178"
          x2="378"
          y2="38"
          stroke="#0284C7"
          strokeWidth={focus === 'perf' ? 3.2 : 2.2}
          opacity={focus === 'all' || focus === 'perf' ? 1 : 0.22}
        />
        <text x="366" y="64" fontSize="10.5" fontWeight="700" fill="#0284C7">
          期望型
        </text>

        {/* Must-Be */}
        <path
          d="M 92 190 Q 235 118 386 113"
          fill="none"
          stroke="#DC2626"
          strokeWidth={focus === 'must' ? 3.2 : 2.2}
          opacity={focus === 'all' || focus === 'must' ? 1 : 0.22}
        />
        <text x="352" y="132" fontSize="10.5" fontWeight="700" fill="#DC2626">
          必备型
        </text>

        {/* Right VOC -> CTQ tree */}
        <rect x="470" y="24" width="154" height="164" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <text x="547" y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
          VOC → CTQ 展开树
        </text>
        <rect x="488" y="56" width="118" height="24" rx="4" fill="#F1F5F9" />
        <text x="547" y="72" textAnchor="middle" fontSize="10" fill="#0F172A">
          VOC：不要等太久
        </text>
        <line x1="547" y1="80" x2="547" y2="96" stroke="#94A3B8" strokeWidth="1.2" />
        <rect x="488" y="96" width="118" height="24" rx="4" fill="#EFF6FF" />
        <text x="547" y="112" textAnchor="middle" fontSize="10" fill="#1E3A8A">
          驱动：快速出报告
        </text>
        <line x1="547" y1="120" x2="547" y2="136" stroke="#94A3B8" strokeWidth="1.2" />
        <rect x="482" y="136" width="130" height="36" rx="4" fill="#ECFDF5" stroke="#A7F3D0" />
        <text x="547" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46" fontFamily="JetBrains Mono, monospace">
          CTQ：TAT ≤ 45 min
        </text>
        <text x="547" y="166" textAnchor="middle" fontSize="9.5" fill="#059669">
          可量化 · 有红线规格
        </text>
      </svg>
    </div>
  );
}

function VsmTimelineDiagram() {
  const stations = [
    { name: '机加', va: '42s', wait: '1.8 天', wip: '140件' },
    { name: '珩磨(瓶颈)', va: '62s', wait: '3.2 天', wip: '280件' },
    { name: '装配', va: '41s', wait: '1.1 天', wip: '95件' },
    { name: '终检', va: '39s', wait: '0.4 天', wip: '45件' },
  ];
  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="VSM 价值流时间阶梯图">
      {stations.map((st, i) => {
        const x = 18 + i * 154;
        const isBn = i === 1;
        return (
          <g key={st.name}>
            {/* WIP triangle before station */}
            <polygon points={`${x + 18},48 ${x + 34},74 ${x + 2},74`} fill="#FEF3C7" stroke="#D97706" />
            <text x={x + 18} y="70" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#B45309">
              I
            </text>
            <text x={x + 18} y="88" textAnchor="middle" fontSize="9.5" fill="#B45309" fontFamily="JetBrains Mono, monospace">
              {st.wip}
            </text>

            {/* Process Box */}
            <rect
              x={x + 44}
              y="32"
              width="98"
              height="52"
              rx="5"
              fill={isBn ? '#FEF2F2' : '#FFFFFF'}
              stroke={isBn ? '#DC2626' : '#1E3A8A'}
              strokeWidth="1.5"
            />
            <text x={x + 93} y="53" textAnchor="middle" fontSize="11" fontWeight="700" fill={isBn ? '#991B1B' : '#0F172A'}>
              {st.name}
            </text>
            <text x={x + 93} y="72" textAnchor="middle" fontSize="10.5" fill={isBn ? '#DC2626' : '#0284C7'} fontFamily="JetBrains Mono, monospace">
              C/T = {st.va}
            </text>

            {/* Lead-time castle wall (High = Wait NVA, Low = VA) */}
            <polyline
              points={`${x},118 ${x + 42},118 ${x + 42},144 ${x + 144},144 ${x + 144},118`}
              fill="none"
              stroke="#1E3A8A"
              strokeWidth="1.6"
            />
            <text x={x + 21} y="112" textAnchor="middle" fontSize="9.5" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
              {st.wait}
            </text>
            <text x={x + 93} y="138" textAnchor="middle" fontSize="9.5" fill="#059669" fontFamily="JetBrains Mono, monospace">
              VA {st.va}
            </text>
          </g>
        );
      })}
      <rect x="18" y="162" width="604" height="28" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
      <text x="320" y="180" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F172A" fontFamily="JetBrains Mono, monospace">
        总交付周期 Lead Time = 6.5 天 · 纯增值时间 VA = 184 秒 · 流程周期效率 PCE ≈ 0.1%
      </text>
    </svg>
  );
}

function SamplingSubgroupsDiagram() {
  const groups = [
    { label: '子组 1 (早班)', pts: [98, 102, 100, 99, 101], mean: 100 },
    { label: '子组 2 (早班)', pts: [100, 103, 99, 102, 101], mean: 101 },
    { label: '子组 3 (中班)', pts: [106, 109, 107, 108, 107], mean: 107.4 },
    { label: '子组 4 (夜班)', pts: [93, 96, 95, 94, 97], mean: 95 },
  ];
  const mapY = (v: number) => 154 - (v - 90) * 5.6;
  return (
    <svg viewBox="0 0 640 192" className="w-full h-auto" role="img" aria-label="合理子组组内与组间变异示意图">
      <line x1="40" y1="158" x2="610" y2="158" stroke="#CBD5E1" />
      {groups.map((g, gi) => {
        const cx = 110 + gi * 145;
        return (
          <g key={g.label}>
            <rect x={cx - 46} y="22" width="92" height="130" rx="5" fill="#FFFFFF" stroke="#E2E8F0" />
            {g.pts.map((v, pi) => (
              <circle key={pi} cx={cx - 24 + pi * 12} cy={mapY(v)} r="3.6" fill="#0284C7" />
            ))}
            <line x1={cx - 34} y1={mapY(g.mean)} x2={cx + 34} y2={mapY(g.mean)} stroke="#1E3A8A" strokeWidth="2" />
            <text x={cx} y="176" textAnchor="middle" fontSize="10.5" fill="#475569">
              {g.label}
            </text>
          </g>
        );
      })}
      {/* Connect group means to show between-subgroup shift */}
      <polyline
        fill="none"
        stroke="#DC2626"
        strokeWidth="1.6"
        strokeDasharray="4 3"
        points={groups.map((g, gi) => `${110 + gi * 145},${mapY(g.mean)}`).join(' ')}
      />
      <text x="320" y="14" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E3A8A">
        蓝点簇 = 组内短期变异 σ_within（普通原因） · 红虚线 = 组间班次漂移 σ_between（特殊原因）
      </text>
    </svg>
  );
}

function ServqualGapsDiagram() {
  const gaps = [
    { id: 'Gap 1', title: '认知差距', desc: '管理层误解客户真实期望' },
    { id: 'Gap 2', title: '标准差距', desc: '服务规范未对齐质量目标' },
    { id: 'Gap 3', title: '交付差距', desc: '一线执行偏离既定 SOP' },
    { id: 'Gap 4', title: '沟通差距', desc: '对外宣传过度承诺难兑现' },
  ];
  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="SERVQUAL 服务质量五差距模型">
      {/* Top Gap 5 Customer Banner */}
      <rect x="20" y="14" width="600" height="52" rx="6" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.6" />
      <text x="320" y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E3A8A">
        Gap 5 · 客户最终感知质量差距 = 客户实际感知（P） − 客户期望（E）
      </text>
      <text x="320" y="55" textAnchor="middle" fontSize="10.5" fill="#475569">
        衡量五维度：可靠性 · 响应性 · 保证性 · 移情性 · 有形性（其中可靠性权重最高）
      </text>

      {/* Arrows up from Gap 1-4 */}
      {gaps.map((g, i) => {
        const x = 20 + i * 154;
        return (
          <g key={g.id}>
            <line x1={x + 69} y1="100" x2={x + 69} y2="69" stroke="#0284C7" strokeWidth="1.6" />
            <polygon points={`${x + 69},67 ${x + 65},74 ${x + 73},74`} fill="#0284C7" />
            <rect x={x} y="102" width="138" height="80" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
            <text x={x + 69} y="124" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
              {g.id}
            </text>
            <text x={x + 69} y="144" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
              {g.title}
            </text>
            <text x={x + 69} y="166" textAnchor="middle" fontSize="10" fill="#475569">
              {g.desc}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function MsaBullseyeGrrDiagram() {
  const targets = [
    {
      title: '准且精（理想）',
      sub: '低偏倚 · 低波动',
      cx: 96,
      pts: [
        [-3, -2],
        [4, 2],
        [-2, 4],
        [2, -4],
        [0, 1],
      ],
      color: '#059669',
    },
    {
      title: '精但不准（偏倚）',
      sub: '可校准归零',
      cx: 268,
      pts: [
        [20, -18],
        [25, -14],
        [18, -22],
        [24, -20],
        [22, -16],
      ],
      color: '#D97706',
    },
    {
      title: '准但不精（GRR大）',
      sub: '需整改 EV/AV',
      cx: 440,
      pts: [
        [-22, -16],
        [24, 18],
        [-18, 22],
        [20, -24],
        [4, -2],
      ],
      color: '#DC2626',
    },
  ];
  return (
    <svg viewBox="0 0 640 202" className="w-full h-auto" role="img" aria-label="准确度与精密度靶心及 Gage R&R 方差分解">
      {targets.map((t) => (
        <g key={t.title}>
          <circle cx={t.cx} cy="72" r="46" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx={t.cx} cy="72" r="28" fill="none" stroke="#E2E8F0" strokeWidth="1" />
          <circle cx={t.cx} cy="72" r="10" fill="none" stroke="#94A3B8" strokeWidth="1" />
          <line x1={t.cx - 48} y1="72" x2={t.cx + 48} y2="72" stroke="#E2E8F0" />
          <line x1={t.cx} y1="24" x2={t.cx} y2="120" stroke="#E2E8F0" />
          {t.pts.map(([dx, dy], idx) => (
            <circle key={idx} cx={t.cx + dx} cy={72 + dy} r="3.6" fill={t.color} />
          ))}
          <text x={t.cx} y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
            {t.title}
          </text>
          <text x={t.cx} y="153" textAnchor="middle" fontSize="10" fill="#64748B">
            {t.sub}
          </text>
        </g>
      ))}
      {/* Right variance bar summary */}
      <rect x="520" y="24" width="104" height="128" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="572" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A8A">
        方差分解
      </text>
      <rect x="538" y="52" width="68" height="62" fill="#E0F2FE" stroke="#0284C7" />
      <text x="572" y="87" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1" fontFamily="JetBrains Mono, monospace">
        PV (零件)
      </text>
      <rect x="538" y="114" width="68" height="14" fill="#FEF3C7" stroke="#D97706" />
      <text x="572" y="124" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#92400E" fontFamily="JetBrains Mono, monospace">
        EV 重复
      </text>
      <rect x="538" y="128" width="68" height="14" fill="#FEE2E2" stroke="#DC2626" />
      <text x="572" y="138" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#991B1B" fontFamily="JetBrains Mono, monospace">
        AV 再现
      </text>
      <text x="320" y="186" textAnchor="middle" fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
        AIAG 判据：%SV &lt; 10% 优秀 · 10%–30% 条件接受 · &gt;30% 不可接受 · ndc ≥ 5
      </text>
    </svg>
  );
}

function MsaKappaMatrixDiagram() {
  return (
    <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="计数型 MSA 混淆矩阵 α 与 β 风险">
      {/* Column headers */}
      <text x="275" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A8A">
        检验员判定：合格 (Pass)
      </text>
      <text x="485" y="22" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A8A">
        检验员判定：不合格 (Fail)
      </text>

      {/* Row 1: True Good */}
      <text x="90" y="72" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
        真实良品
      </text>
      <rect x="176" y="34" width="198" height="62" rx="6" fill="#ECFDF5" stroke="#10B981" />
      <text x="275" y="61" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">
        正确放行（OK）
      </text>
      <text x="275" y="80" textAnchor="middle" fontSize="10" fill="#047857" fontFamily="JetBrains Mono, monospace">
        True Pass
      </text>

      <rect x="386" y="34" width="198" height="62" rx="6" fill="#FFFBEB" stroke="#F59E0B" />
      <text x="485" y="61" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">
        α 风险 · 误杀良品
      </text>
      <text x="485" y="80" textAnchor="middle" fontSize="10" fill="#92400E">
        生产方风险（增加内部报废成本）
      </text>

      {/* Row 2: True Bad */}
      <text x="90" y="144" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
        真实不良
      </text>
      <rect x="176" y="106" width="198" height="62" rx="6" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.8" />
      <text x="275" y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#991B1B">
        β 风险 · 漏判流出（致命）
      </text>
      <text x="275" y="152" textAnchor="middle" fontSize="10" fill="#DC2626">
        使用方风险（安全件召回红线）
      </text>

      <rect x="386" y="106" width="198" height="62" rx="6" fill="#ECFDF5" stroke="#10B981" />
      <text x="485" y="133" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">
        成功拦截（OK）
      </text>
      <text x="485" y="152" textAnchor="middle" fontSize="10" fill="#047857" fontFamily="JetBrains Mono, monospace">
        True Reject
      </text>
    </svg>
  );
}

function NonNormalBoxCoxDiagram() {
  const [transformed, setTransformed] = useState(false);

  // Build right-skewed lognormal-like path
  const skewedPts: [number, number][] = [];
  for (let i = 0; i <= 70; i++) {
    const t = 0.08 + (i / 70) * 4.8;
    const pdf = (1 / (t * 0.62 * Math.sqrt(2 * Math.PI))) * Math.exp(-((Math.log(t) - 0.15) ** 2) / (2 * 0.62 * 0.62));
    const px = 42 + (i / 70) * 230;
    const py = 160 - Math.min(118, pdf * 145);
    skewedPts.push([px, py]);
  }
  const skewedPath = skewedPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const normalPath = buildGaussianPath(0, 1, -4, 4, 368, 232, 160, 114);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-md">
          <button
            type="button"
            onClick={() => setTransformed(false)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              !transformed ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B]'
            }`}
          >
            聚焦原始右偏风险
          </button>
          <button
            type="button"
            onClick={() => setTransformed(true)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              transformed ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B]'
            }`}
          >
            Box-Cox 转换后对称建模
          </button>
        </div>
        <span className="font-mono text-[11px] text-[#475569]">
          {transformed ? 'AD 检验 P = 0.48 > 0.05（满足正态）' : 'AD 检验 P < 0.005（严禁直套正态 Ppk）'}
        </span>
      </div>

      <svg viewBox="0 0 640 192" className="w-full h-auto" role="img" aria-label="非正态右偏与Box-Cox转换对比图">
        {/* Left: Raw Right-Skewed */}
        <rect
          x="18"
          y="14"
          width="274"
          height="168"
          rx="6"
          fill="#FFFFFF"
          stroke={!transformed ? '#DC2626' : '#E2E8F0'}
          strokeWidth={!transformed ? '1.6' : '1'}
        />
        <text x="155" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">
          原始周期时间（严重右偏长尾）
        </text>
        <line x1="36" y1="160" x2="276" y2="160" stroke="#CBD5E1" />
        <path d={`${skewedPath} L272,160 L42,160 Z`} fill="rgba(220, 38, 38, 0.14)" />
        <path d={skewedPath} fill="none" stroke="#DC2626" strokeWidth="2.2" />
        <line x1="196" y1="42" x2="196" y2="160" stroke="#DC2626" strokeDasharray="3 3" strokeWidth="1.4" />
        <text x="202" y="54" fontSize="10" fontWeight="600" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
          USL (45m)
        </text>
        <text x="234" y="140" fontSize="9.5" fill="#991B1B">
          长尾超时区
        </text>

        {/* Middle Transformation Arrow */}
        <line x1="298" y1="98" x2="342" y2="98" stroke="#1E3A8A" strokeWidth="2" />
        <polygon points="346,98 338,93 338,103" fill="#1E3A8A" />
        <text x="320" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
          Y^λ
        </text>

        {/* Right: Transformed Symmetric Normal */}
        <rect
          x="352"
          y="14"
          width="270"
          height="168"
          rx="6"
          fill="#FFFFFF"
          stroke={transformed ? '#059669' : '#E2E8F0'}
          strokeWidth={transformed ? '1.6' : '1'}
        />
        <text x="487" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">
          Box-Cox 转换后（对称正态）
        </text>
        <line x1="366" y1="160" x2="604" y2="160" stroke="#CBD5E1" />
        <path d={`${normalPath} L600,160 L368,160 Z`} fill="rgba(5, 150, 105, 0.15)" />
        <path d={normalPath} fill="none" stroke="#059669" strokeWidth="2.2" />
        <line x1="550" y1="42" x2="550" y2="160" stroke="#0284C7" strokeDasharray="3 3" strokeWidth="1.4" />
        <text x="554" y="54" fontSize="10" fontWeight="600" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
          USL*
        </text>
      </svg>
    </div>
  );
}

export function renderProcessAndQualityDiagram(type: TopicDiagramType) {
  switch (type) {
    case 'normal_shift':
      return <NormalShiftDiagram />;
    case 'belt_org_team':
      return <BeltOrgTeamDiagram />;
    case 'dmaic_funnel':
      return <DmaicFunnelDiagram />;
    case 'lss_synergy':
      return <LssSynergyDiagram />;
    case 'rty_hidden_factory':
      return <RtyHiddenFactoryDiagram />;
    case 'copq_iceberg':
      return <CopqIcebergDiagram />;
    case 'bsc_strategy':
      return <BscStrategyDiagram />;
    case 'pert_planning':
      return <PertPlanningDiagram />;
    case 'sipoc_blueprint':
      return <SipocBlueprintDiagram />;
    case 'kano_ctq':
      return <KanoCtqDiagram />;
    case 'vsm_timeline':
      return <VsmTimelineDiagram />;
    case 'sampling_subgroups':
      return <SamplingSubgroupsDiagram />;
    case 'servqual_gaps':
      return <ServqualGapsDiagram />;
    case 'msa_bullseye_grr':
      return <MsaBullseyeGrrDiagram />;
    case 'msa_kappa_matrix':
      return <MsaKappaMatrixDiagram />;
    case 'nonnormal_boxcox':
      return <NonNormalBoxCoxDiagram />;
    default:
      return null;
  }
}
