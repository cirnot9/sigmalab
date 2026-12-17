import { useState } from 'react';
import type { TopicDiagramType } from '../../data/topicVisuals';

function buildCurve(
  mean: number,
  sd: number,
  xMin: number,
  xMax: number,
  left: number,
  width: number,
  baseY: number,
  peakH: number,
  steps = 75,
) {
  const pts: [number, number][] = [];
  const maxPdf = 1 / (sd * Math.sqrt(2 * Math.PI));
  for (let i = 0; i <= steps; i++) {
    const xv = xMin + ((xMax - xMin) * i) / steps;
    const pdf = Math.exp(-0.5 * ((xv - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
    const px = left + ((xv - xMin) / (xMax - xMin)) * width;
    const py = baseY - (pdf / maxPdf) * peakH;
    pts.push([px, py]);
  }
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function Pareto8020Diagram() {
  const items = [
    { label: '垫片磨损', count: 48, cum: 48 },
    { label: '背压漂移', count: 31, cum: 79 },
    { label: '温度波动', count: 11, cum: 90 },
    { label: '上料气泡', count: 6, cum: 96 },
    { label: '其他', count: 4, cum: 100 },
  ];
  const baseY = 162;
  const maxH = 122;
  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="帕累托 80/20 累积曲线图">
      <line x1="48" y1={baseY} x2="592" y2={baseY} stroke="#CBD5E1" />
      {/* 80% horizontal dashed line */}
      <line x1="48" y1={baseY - maxH * 0.8} x2="592" y2={baseY - maxH * 0.8} stroke="#D97706" strokeDasharray="4 3" />
      <text x="596" y={baseY - maxH * 0.8 + 4} fontSize="10" fontWeight="700" fill="#B45309" fontFamily="JetBrains Mono, monospace">
        80%
      </text>

      {/* Bars */}
      {items.map((it, i) => {
        const x = 68 + i * 102;
        const h = (it.count / 50) * maxH;
        const isVital = i < 2;
        return (
          <g key={it.label}>
            <rect x={x} y={baseY - h} width="64" height={h} rx="3" fill={isVital ? '#1E3A8A' : '#CBD5E1'} />
            <text x={x + 32} y={baseY - h - 6} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={isVital ? '#1E3A8A' : '#64748B'} fontFamily="JetBrains Mono, monospace">
              {it.count}%
            </text>
            <text x={x + 32} y="180" textAnchor="middle" fontSize="10.5" fill="#334155">
              {it.label}
            </text>
          </g>
        );
      })}

      {/* Cumulative Lorenz polyline */}
      <polyline
        fill="none"
        stroke="#0284C7"
        strokeWidth="2.2"
        points={items.map((it, i) => `${100 + i * 102},${baseY - (it.cum / 100) * maxH}`).join(' ')}
      />
      {items.map((it, i) => (
        <circle
          key={`c_${it.label}`}
          cx={100 + i * 102}
          cy={baseY - (it.cum / 100) * maxH}
          r="3.8"
          fill="#0284C7"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      ))}
      <text x="152" y="24" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
        前 2 项占比 79%（关键少数 Vital Few）
      </text>
    </svg>
  );
}

function FishboneFmeaDiagram() {
  const topBones = [
    { x: 105, label: 'Man 人', sub: '校准手法' },
    { x: 225, label: 'Machine 机', sub: '模唇垫片' },
    { x: 345, label: 'Material 料', sub: '浆料粘度' },
  ];
  const botBones = [
    { x: 105, label: 'Method 法', sub: '泵压曲线' },
    { x: 225, label: 'Measure 测', sub: '零点漂移' },
    { x: 345, label: 'Env 环', sub: '温湿度' },
  ];
  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="6M 鱼骨因果图与 FMEA 严重度优先规则">
      {/* Main Spine */}
      <line x1="34" y1="100" x2="424" y2="100" stroke="#1E3A8A" strokeWidth="2.4" />
      <polygon points="430,100 421,95 421,105" fill="#1E3A8A" />
      <rect x="432" y="76" width="84" height="48" rx="6" fill="#1E3A8A" />
      <text x="474" y="98" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
        核心结果 Y
      </text>
      <text x="474" y="114" textAnchor="middle" fontSize="9.5" fill="rgba(255,255,255,0.85)">
        质量缺陷/波动
      </text>

      {topBones.map((b) => (
        <g key={b.label}>
          <line x1={b.x} y1="30" x2={b.x + 32} y2="100" stroke="#0284C7" strokeWidth="1.6" />
          <text x={b.x} y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
            {b.label}
          </text>
          <text x={b.x + 26} y="66" fontSize="9.5" fill="#64748B">
            {b.sub}
          </text>
        </g>
      ))}
      {botBones.map((b) => (
        <g key={b.label}>
          <line x1={b.x} y1="170" x2={b.x + 32} y2="100" stroke="#0284C7" strokeWidth="1.6" />
          <text x={b.x} y="186" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
            {b.label}
          </text>
          <text x={b.x + 26} y="142" fontSize="9.5" fill="#64748B">
            {b.sub}
          </text>
        </g>
      ))}

      {/* Right FMEA Priority Rule Box */}
      <rect x="528" y="20" width="100" height="158" rx="6" fill="#FEF2F2" stroke="#FECACA" />
      <text x="578" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991B1B">
        FMEA 铁律
      </text>
      <text x="578" y="68" textAnchor="middle" fontSize="12" fontWeight="700" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
        S ≥ 9
      </text>
      <text x="578" y="88" textAnchor="middle" fontSize="9.5" fill="#7F1D1D">
        安全红线
      </text>
      <text x="578" y="104" textAnchor="middle" fontSize="9.5" fill="#7F1D1D">
        强制最高优先
      </text>
      <line x1="540" y1="120" x2="616" y2="120" stroke="#FECACA" />
      <text x="578" y="142" textAnchor="middle" fontSize="9.5" fill="#991B1B">
        不唯 RPN
      </text>
      <text x="578" y="158" textAnchor="middle" fontSize="9.5" fill="#991B1B">
        大小排序
      </text>
    </svg>
  );
}

function HypothesisPowerDiagram() {
  const [largeN, setLargeN] = useState(false);
  const sd = largeN ? 0.56 : 1.0;
  const critX = largeN ? 1.1 : 1.96;
  const xMin = -3.5;
  const xMax = 6.2;
  const left = 34;
  const width = 572;
  const baseY = 166;
  const mapX = (v: number) => left + ((v - xMin) / (xMax - xMin)) * width;

  const h0Path = buildCurve(0, sd, xMin, xMax, left, width, baseY, 114);
  const h1Path = buildCurve(2.2, sd, xMin, xMax, left, width, baseY, 114);
  const critPx = mapX(critX);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-md">
          <button
            type="button"
            onClick={() => setLargeN(false)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              !largeN ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B]'
            }`}
          >
            小样本 n = 15（曲线重叠大）
          </button>
          <button
            type="button"
            onClick={() => setLargeN(true)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              largeN ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B]'
            }`}
          >
            大样本 n = 60（双曲线收窄）
          </button>
        </div>
        <span className="font-mono text-[11px] font-semibold text-[#0284C7] tabular-nums">
          {largeN ? 'α = 0.05 · β = 0.03 · 功效 1−β = 97%' : 'α = 0.05 · β = 0.41 · 功效 1−β = 59%'}
        </span>
      </div>

      <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="假设检验 α β 与检验功效曲线">
        <line x1={left} y1={baseY} x2={left + width} y2={baseY} stroke="#CBD5E1" />

        {/* H0 curve */}
        <path d={`${h0Path} L${left + width},${baseY} L${left},${baseY} Z`} fill="rgba(30, 58, 138, 0.09)" />
        <path d={h0Path} fill="none" stroke="#1E3A8A" strokeWidth="2.1" />

        {/* H1 curve */}
        <path d={`${h1Path} L${left + width},${baseY} L${left},${baseY} Z`} fill="rgba(2, 132, 199, 0.14)" />
        <path d={h1Path} fill="none" stroke="#0284C7" strokeWidth="2.1" />

        {/* Critical threshold */}
        <line x1={critPx} y1="22" x2={critPx} y2={baseY} stroke="#DC2626" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x={critPx} y="16" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626">
          拒绝域临界线 (α = 0.05)
        </text>

        {/* Labels */}
        <text x={mapX(0)} y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
          H₀ (无差异)
        </text>
        <text x={mapX(2.2)} y="42" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
          H₁ (真实差异 δ)
        </text>

        <text x={critPx - 28} y="148" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#B45309">
          β（取伪）
        </text>
        <text x={critPx + 14} y="148" fontSize="10.5" fontWeight="700" fill="#DC2626">
          α（弃真）
        </text>
        <text x={mapX(3.3)} y="114" fontSize="11" fontWeight="700" fill="#0369A1">
          功效 1 − β
        </text>
        <text x="320" y="188" textAnchor="middle" fontSize="10.5" fill="#475569">
          标准误 SE = σ / √n：增大样本量 n 可在不牺牲 α 的前提下大幅压缩 β、拉升统计功效
        </text>
      </svg>
    </div>
  );
}

function AnovaIntervalsDiagram() {
  const groups = [
    { name: '流道 1', mean: 179.4, lo: 178.9, hi: 179.9, sig: false },
    { name: '流道 2', mean: 179.9, lo: 179.4, hi: 180.4, sig: false },
    { name: '流道 3', mean: 180.1, lo: 179.6, hi: 180.6, sig: false },
    { name: '流道 4 (异常)', mean: 181.8, lo: 181.3, hi: 182.3, sig: true },
  ];
  const mapY = (v: number) => 156 - (v - 178.5) * 30;
  return (
    <svg viewBox="0 0 640 194" className="w-full h-auto" role="img" aria-label="单因子 ANOVA 95% 置信区间图">
      <line x1="60" y1="160" x2="580" y2="160" stroke="#CBD5E1" />
      <line x1="60" y1="24" x2="60" y2="160" stroke="#CBD5E1" />
      {/* Grand Mean dashed line */}
      <line x1="60" y1={mapY(180.3)} x2="580" y2={mapY(180.3)} stroke="#94A3B8" strokeDasharray="4 3" />
      <text x="586" y={mapY(180.3) + 4} fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">
        总均值
      </text>

      {groups.map((g, i) => {
        const cx = 140 + i * 124;
        const yMean = mapY(g.mean);
        const yLo = mapY(g.lo);
        const yHi = mapY(g.hi);
        const col = g.sig ? '#DC2626' : '#1E3A8A';
        return (
          <g key={g.name}>
            <line x1={cx} y1={yHi} x2={cx} y2={yLo} stroke={col} strokeWidth="2.2" />
            <line x1={cx - 10} y1={yHi} x2={cx + 10} y2={yHi} stroke={col} strokeWidth="2" />
            <line x1={cx - 10} y1={yLo} x2={cx + 10} y2={yLo} stroke={col} strokeWidth="2" />
            <circle cx={cx} cy={yMean} r="5" fill={col} />
            <text x={cx} y={yHi - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill={col} fontFamily="JetBrains Mono, monospace">
              {g.mean.toFixed(1)}
            </text>
            <text x={cx} y="178" textAnchor="middle" fontSize="10.5" fontWeight={g.sig ? '700' : '500'} fill={g.sig ? '#DC2626' : '#334155'}>
              {g.name}
            </text>
          </g>
        );
      })}
      <text x="320" y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
        F = MS_Factor / MS_Error = 16.42 (P = 0.000) · 流道 4 与前 3 组 95% CI 完全不重叠
      </text>
    </svg>
  );
}

function MultiVariTreeDiagram() {
  const shifts = [
    {
      name: '早班',
      units: [
        [124, 134, 129],
        [118, 128, 123],
      ],
    },
    {
      name: '中班',
      units: [
        [86, 98, 92],
        [80, 92, 86],
      ],
    },
    {
      name: '夜班',
      units: [
        [44, 58, 51],
        [48, 60, 54],
      ],
    },
  ];
  return (
    <svg viewBox="0 0 640 192" className="w-full h-auto" role="img" aria-label="多变异图三层变异分解">
      <line x1="48" y1="156" x2="600" y2="156" stroke="#CBD5E1" />
      <line x1="48" y1="22" x2="48" y2="156" stroke="#CBD5E1" />
      {/* Connect shift means */}
      <polyline fill="none" stroke="#DC2626" strokeWidth="2" points="145,126 325,89 505,53" />
      {shifts.map((s, si) => {
        const baseX = 120 + si * 180;
        return (
          <g key={s.name}>
            {s.units.map(([lo, hi, mid], ui) => {
              const ux = baseX + ui * 50;
              return (
                <g key={ui}>
                  <line x1={ux} y1={lo} x2={ux} y2={hi} stroke="#0284C7" strokeWidth="2.4" />
                  <circle cx={ux} cy={lo} r="3" fill="#0284C7" />
                  <circle cx={ux} cy={hi} r="3" fill="#0284C7" />
                  <circle cx={ux} cy={mid} r="3.5" fill="#1E3A8A" />
                </g>
              );
            })}
            <text x={baseX + 25} y="175" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
              {s.name}
            </text>
          </g>
        );
      })}
      <text x="320" y="16" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">
        蓝短竖线 = 件内位置变异（极小） · 红折线跨度 = 班次时间变异（主导变异源！）
      </text>
    </svg>
  );
}

function LineBalanceTaktDiagram() {
  const stations = [
    { name: '工位 1', ct: 38, bn: false },
    { name: '工位 2 (瓶颈)', ct: 62, bn: true },
    { name: '工位 3', ct: 41, bn: false },
    { name: '工位 4', ct: 34, bn: false },
    { name: '工位 5', ct: 43, bn: false },
  ];
  const baseY = 160;
  const scale = 1.9;
  const taktY = baseY - 45 * scale;
  return (
    <svg viewBox="0 0 640 198" className="w-full h-auto" role="img" aria-label="山积表产线平衡与节拍红线图">
      <line x1="48" y1={baseY} x2="600" y2={baseY} stroke="#CBD5E1" />
      <line x1="48" y1={taktY} x2="600" y2={taktY} stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 3" />
      <text x="598" y={taktY - 6} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
        客户节拍 Takt Time = 45s
      </text>
      {stations.map((s, i) => {
        const x = 72 + i * 102;
        const h = s.ct * scale;
        return (
          <g key={s.name}>
            <rect x={x} y={baseY - h} width="64" height={h} rx="4" fill={s.bn ? '#DC2626' : '#0284C7'} />
            <text x={x + 32} y={baseY - h - 6} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={s.bn ? '#DC2626' : '#0F172A'} fontFamily="JetBrains Mono, monospace">
              {s.ct}s
            </text>
            <text x={x + 32} y="180" textAnchor="middle" fontSize="10.5" fontWeight={s.bn ? '700' : '500'} fill={s.bn ? '#991B1B' : '#334155'}>
              {s.name}
            </text>
          </g>
        );
      })}
      <text x="320" y="18" textAnchor="middle" fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
        平衡率 LOB = (38+62+41+34+43) / (5 × 62) = 70.3% · 瓶颈超节拍 +17s
      </text>
    </svg>
  );
}

function RegressionResidualsDiagram() {
  const panels = [
    {
      title: '① 随机带状（模型健康）',
      verdict: '满足独立同方差假设',
      color: '#059669',
      pts: [
        [20, -10], [40, 14], [60, -6], [80, 12], [100, -14], [120, 8], [140, -10], [160, 11],
      ],
    },
    {
      title: '② U 形弯曲（漏二次项）',
      verdict: '需增补 X² 非线性项',
      color: '#D97706',
      pts: [
        [20, -24], [40, -6], [60, 12], [80, 22], [100, 20], [120, 10], [140, -8], [160, -24],
      ],
    },
    {
      title: '③ 喇叭发散（异方差）',
      verdict: '需做 Y 变换或加权回归',
      color: '#DC2626',
      pts: [
        [20, -3], [40, 4], [60, -8], [80, 11], [100, -16], [120, 20], [140, -26], [160, 29],
      ],
    },
  ];
  return (
    <svg viewBox="0 0 640 176" className="w-full h-auto" role="img" aria-label="回归残差三大诊断形态">
      {panels.map((p, idx) => {
        const ox = 14 + idx * 208;
        return (
          <g key={p.title}>
            <rect x={ox} y="12" width="196" height="154" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
            <text x={ox + 98} y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill={p.color}>
              {p.title}
            </text>
            <line x1={ox + 14} y1="92" x2={ox + 182} y2="92" stroke="#94A3B8" strokeDasharray="3 3" />
            {p.pts.map(([dx, dy], i) => (
              <circle key={i} cx={ox + 8 + dx} cy={92 + dy} r="3.6" fill={p.color} />
            ))}
            <text x={ox + 98} y="152" textAnchor="middle" fontSize="10" fill="#475569">
              {p.verdict}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function PokayokeTocDiagram() {
  const levels = [
    { lv: '1 级 · 物理消除/互锁', desc: '设计防呆、夹具不对称定位、扭矩超窗 PLC 锁死放行', w: 280, fill: '#059669', txt: '#FFFFFF' },
    { lv: '2 级 · 自动预警拦截', desc: '传感器声光安灯报警、自动停机剔除不良品', w: 410, fill: '#0284C7', txt: '#FFFFFF' },
    { lv: '3 级 · 人工目视提示（最弱）', desc: '贴警示标语、口头培训复检（易疲劳失效）', w: 540, fill: '#F1F5F9', txt: '#334155' },
  ];
  return (
    <svg viewBox="0 0 640 184" className="w-full h-auto" role="img" aria-label="防错三层级金字塔">
      {levels.map((l, i) => {
        const x = (640 - l.w) / 2;
        const y = 16 + i * 54;
        return (
          <g key={l.lv}>
            <rect x={x} y={y} width={l.w} height="44" rx="6" fill={l.fill} stroke="#CBD5E1" strokeWidth={i === 2 ? '1' : '0'} />
            <text x="320" y={y + 18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={l.txt}>
              {l.lv}
            </text>
            <text x="320" y={y + 34} textAnchor="middle" fontSize="10" fill={i < 2 ? 'rgba(255,255,255,0.9)' : '#475569'}>
              {l.desc}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DoeInteractionDiagram() {
  const [hasInteraction, setHasInteraction] = useState(true);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex p-0.5 bg-white border border-[#E2E8F0] rounded-md">
          <button
            type="button"
            onClick={() => setHasInteraction(false)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              !hasInteraction ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B]'
            }`}
          >
            无交互（两线平行）
          </button>
          <button
            type="button"
            onClick={() => setHasInteraction(true)}
            className={`px-2.5 py-1 rounded-[4px] font-medium cursor-pointer transition-colors ${
              hasInteraction ? 'bg-[#1E3A8A] text-white' : 'text-[#64748B]'
            }`}
          >
            强交互 A×B（两线交叉）
          </button>
        </div>
        <span className="font-mono text-[11px] text-[#475569]">
          {hasInteraction ? '必须联立设定 A 与 B，严禁孤立看主效应' : '因子 A 与 B 效应独立可叠加'}
        </span>
      </div>

      <svg viewBox="0 0 640 186" className="w-full h-auto" role="img" aria-label="2² DOE 交互作用图">
        {/* Left: Interaction Plot */}
        <rect x="18" y="12" width="330" height="162" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <line x1="68" y1="142" x2="314" y2="142" stroke="#CBD5E1" />
        <line x1="68" y1="30" x2="68" y2="142" stroke="#CBD5E1" />
        <text x="118" y="158" textAnchor="middle" fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
          A− (低温)
        </text>
        <text x="272" y="158" textAnchor="middle" fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
          A+ (高温)
        </text>

        {/* B- line */}
        <line
          x1="118"
          y1={hasInteraction ? 122 : 122}
          x2="272"
          y2={hasInteraction ? 56 : 78}
          stroke="#1E3A8A"
          strokeWidth="2.4"
        />
        <circle cx="118" cy="122" r="4.2" fill="#1E3A8A" />
        <circle cx="272" cy={hasInteraction ? 56 : 78} r="4.2" fill="#1E3A8A" />
        <text x="282" y={hasInteraction ? 60 : 82} fontSize="10" fontWeight="700" fill="#1E3A8A" fontFamily="JetBrains Mono, monospace">
          B−
        </text>

        {/* B+ line */}
        <line
          x1="118"
          y1={hasInteraction ? 52 : 90}
          x2="272"
          y2={hasInteraction ? 116 : 46}
          stroke="#0284C7"
          strokeWidth="2.4"
          strokeDasharray="5 3"
        />
        <circle cx="118" cy={hasInteraction ? 52 : 90} r="4.2" fill="#0284C7" />
        <circle cx="272" cy={hasInteraction ? 116 : 46} r="4.2" fill="#0284C7" />
        <text x="282" y={hasInteraction ? 120 : 50} fontSize="10" fontWeight="700" fill="#0284C7" fontFamily="JetBrains Mono, monospace">
          B+
        </text>

        {/* Right: 2^2 + Center Point square */}
        <rect x="372" y="12" width="250" height="162" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
        <text x="497" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
          2² 析因 + 中心点弯曲探测
        </text>
        <rect x="444" y="54" width="106" height="82" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="1.6" />
        {[
          [444, 54, '(-,+)'],
          [550, 54, '(+,+)'],
          [444, 136, '(-,-)'],
          [550, 136, '(+,-)'],
        ].map(([cx, cy, lbl]) => (
          <g key={String(lbl)}>
            <circle cx={Number(cx)} cy={Number(cy)} r="4.5" fill="#1E3A8A" />
            <text
              x={Number(cx) + (Number(cx) < 490 ? -24 : 24)}
              y={Number(cy) + 4}
              textAnchor="middle"
              fontSize="9.5"
              fill="#475569"
              fontFamily="JetBrains Mono, monospace"
            >
              {lbl}
            </text>
          </g>
        ))}
        {/* Center point */}
        <circle cx="497" cy="95" r="5.5" fill="#D97706" />
        <text x="497" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">
          中心点 (0,0) 检弯曲
        </text>
      </svg>
    </div>
  );
}

function RsmTaguchiLossDiagram() {
  return (
    <svg viewBox="0 0 640 192" className="w-full h-auto" role="img" aria-label="CCD 响应曲面等高线与田口二次损失函数">
      {/* Left: CCD Contours */}
      <rect x="16" y="12" width="294" height="168" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="163" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
        CCD 响应曲面等高线（增补 α=1.414 星点）
      </text>
      <ellipse cx="163" cy="104" rx="92" ry="52" fill="#EFF6FF" stroke="#93C5FD" />
      <ellipse cx="163" cy="104" rx="58" ry="33" fill="#DBEAFE" stroke="#3B82F6" />
      <ellipse cx="163" cy="104" rx="26" ry="15" fill="#0284C7" opacity="0.32" stroke="#1E3A8A" strokeWidth="1.5" />
      <circle cx="163" cy="104" r="4" fill="#1E3A8A" />
      {/* Axial Star points */}
      {[
        [163, 46],
        [163, 162],
        [66, 104],
        [260, 104],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="4" fill="#D97706" />
      ))}
      <text x="163" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1E3A8A">
        最优甜点
      </text>

      {/* Right: Taguchi Quadratic Loss */}
      <rect x="328" y="12" width="296" height="168" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="476" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
        田口二次损失 L(y) = k(y − T)² vs 阶梯合格观
      </text>
      <line x1="352" y1="154" x2="600" y2="154" stroke="#CBD5E1" />
      {/* Goalpost step */}
      <polyline points="362,56 410,56 410,154 542,154 542,56 590,56" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
      {/* Taguchi parabola */}
      <path d="M 366 48 Q 476 258 586 48" fill="none" stroke="#DC2626" strokeWidth="2.4" />
      <text x="476" y="170" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669" fontFamily="JetBrains Mono, monospace">
        LSL ← 目标值 T (损失=0) → USL
      </text>
    </svg>
  );
}

function SpcZonesRulesDiagram() {
  const [ruleFocus, setRuleFocus] = useState<1 | 2 | 3>(1);
  const basePts = [
    100, 98, 102, 101, 99, 100, 103, 98, 101, 99, 102, 100, 99, 101, 100,
  ];
  const pts =
    ruleFocus === 1
      ? [100, 99, 102, 101, 98, 100, 102, 111.5, 101, 99, 102, 100, 99, 101, 100]
      : ruleFocus === 2
        ? [99, 100, 98, 101.4, 102.0, 101.6, 102.3, 101.8, 102.5, 101.9, 102.1, 102.4, 100, 99, 100]
        : [100, 99, 101, 98, 97, 98.4, 99.8, 101.3, 102.9, 104.5, 106.2, 101, 100, 99, 100];

  const mapY = (v: number) => 100 - (v - 100) * 6.4;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {[
          { id: 1 as const, label: '规则 1：单点超出 ±3σ' },
          { id: 2 as const, label: '规则 2：连续 9 点同侧' },
          { id: 3 as const, label: '规则 3：连续 6 点递增' },
        ].map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRuleFocus(r.id)}
            className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer transition-colors ${
              ruleFocus === r.id
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-[#475569] border-[#E2E8F0]'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 640 196" className="w-full h-auto" role="img" aria-label="SPC 控制图三区划分与判异规则">
        {/* Zone bands (±3σ = ±9 => ±57.6px) */}
        <rect x="44" y={mapY(109)} width="540" height={mapY(106) - mapY(109)} fill="#FEF2F2" opacity="0.6" />
        <rect x="44" y={mapY(106)} width="540" height={mapY(103) - mapY(106)} fill="#FFFBEB" opacity="0.6" />
        <rect x="44" y={mapY(103)} width="540" height={mapY(97) - mapY(103)} fill="#F0FDF4" opacity="0.5" />
        <rect x="44" y={mapY(97)} width="540" height={mapY(94) - mapY(97)} fill="#FFFBEB" opacity="0.6" />
        <rect x="44" y={mapY(94)} width="540" height={mapY(91) - mapY(94)} fill="#FEF2F2" opacity="0.6" />

        {/* UCL / CL / LCL */}
        <line x1="44" y1={mapY(109)} x2="584" y2={mapY(109)} stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="44" y1={mapY(100)} x2="584" y2={mapY(100)} stroke="#059669" strokeWidth="1.5" />
        <line x1="44" y1={mapY(91)} x2="584" y2={mapY(91)} stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 3" />

        <text x="590" y={mapY(109) + 4} fontSize="10" fontWeight="700" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
          UCL (+3σ)
        </text>
        <text x="590" y={mapY(100) + 4} fontSize="10" fontWeight="700" fill="#059669" fontFamily="JetBrains Mono, monospace">
          CL (X̄̄)
        </text>
        <text x="590" y={mapY(91) + 4} fontSize="10" fontWeight="700" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
          LCL (−3σ)
        </text>

        <text x="26" y={mapY(107.5) + 3} fontSize="9.5" fill="#991B1B" fontFamily="JetBrains Mono, monospace">
          A区
        </text>
        <text x="26" y={mapY(104.5) + 3} fontSize="9.5" fill="#B45309" fontFamily="JetBrains Mono, monospace">
          B区
        </text>
        <text x="26" y={mapY(100) + 3} fontSize="9.5" fill="#065F46" fontFamily="JetBrains Mono, monospace">
          C区
        </text>

        {/* Data series */}
        <polyline
          fill="none"
          stroke="#1E3A8A"
          strokeWidth="1.8"
          points={pts.map((v, i) => `${66 + i * 35},${mapY(v)}`).join(' ')}
        />
        {pts.map((v, i) => {
          const isAlert =
            (ruleFocus === 1 && i === 7) ||
            (ruleFocus === 2 && i >= 3 && i <= 11) ||
            (ruleFocus === 3 && i >= 4 && i <= 10);
          return (
            <circle
              key={`${i}_${basePts[i]}`}
              cx={66 + i * 35}
              cy={mapY(v)}
              r={isAlert ? 5 : 3.4}
              fill={isAlert ? '#DC2626' : '#1E3A8A'}
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
          );
        })}
        <text x="320" y="186" textAnchor="middle" fontSize="10.5" fill="#475569">
          {ruleFocus === 1
            ? '第 8 点突破 +3σ 上控制限（突发特殊原因，立即停机排查）'
            : ruleFocus === 2
              ? '第 4–12 点连续 9 点位于中心线同侧（过程均值已发生系统性偏移）'
              : '第 5–11 点连续 6 点单调递增（典型刀具磨损或温度缓慢漂移）'}
        </text>
      </svg>
    </div>
  );
}

function EwmaArlDiagram() {
  const shifts = [0.25, 0.5, 0.75, 1.0, 1.5, 2.0];
  const shewhart = [120, 44, 18, 8.5, 2.6, 1.4];
  const ewma = [48, 16, 8.2, 4.8, 2.4, 1.6];
  const mapX = (s: number) => 64 + ((s - 0.25) / 1.75) * 516;
  const mapY = (arl: number) => 158 - Math.min(126, (arl / 120) * 126);
  return (
    <svg viewBox="0 0 640 194" className="w-full h-auto" role="img" aria-label="休哈特图与EWMA平均链长ARL曲线对比">
      <line x1="56" y1="158" x2="594" y2="158" stroke="#CBD5E1" />
      <line x1="56" y1="22" x2="56" y2="158" stroke="#CBD5E1" />
      <polyline
        fill="none"
        stroke="#DC2626"
        strokeWidth="2.2"
        strokeDasharray="5 3"
        points={shifts.map((s, i) => `${mapX(s)},${mapY(shewhart[i])}`).join(' ')}
      />
      <polyline
        fill="none"
        stroke="#0284C7"
        strokeWidth="2.6"
        points={shifts.map((s, i) => `${mapX(s)},${mapY(ewma[i])}`).join(' ')}
      />
      {shifts.map((s, i) => (
        <g key={s}>
          <circle cx={mapX(s)} cy={mapY(shewhart[i])} r="3.6" fill="#DC2626" />
          <circle cx={mapX(s)} cy={mapY(ewma[i])} r="4" fill="#0284C7" />
          <text x={mapX(s)} y="176" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="JetBrains Mono, monospace">
            {s}σ
          </text>
        </g>
      ))}
      <text x="190" y="54" fontSize="11" fontWeight="700" fill="#DC2626">
        休哈特 X̄ 图（0.5σ 漂移需 44 组才报警）
      </text>
      <text x="205" y="128" fontSize="11" fontWeight="700" fill="#0284C7">
        EWMA (λ=0.2) 仅需 16 组即报警（提速 2.7×）
      </text>
    </svg>
  );
}

function ControlPlanLayersDiagram() {
  const layers = [
    { step: '第 1 道防线', title: '源头防错（Poka-Yoke）', desc: '夹具防呆 / 参数权限锁 / PLC 互锁，让缺陷无法产生', color: '#059669' },
    { step: '第 2 道防线', title: '实时 SPC + OCAP 反应计划', desc: '电子控制图自动预警，明确失控后“谁在几分钟内做什么”', color: '#0284C7' },
    { step: '第 3 道防线', title: '标准作业 SOP + 分层审计（LPA）', desc: '移交流程所有者，月度复核 Cpk 与财务硬收益防回退', color: '#1E3A8A' },
  ];
  return (
    <svg viewBox="0 0 640 184" className="w-full h-auto" role="img" aria-label="控制计划三道防线架构">
      {layers.map((l, i) => {
        const x = 18 + i * 206;
        return (
          <g key={l.step}>
            <rect x={x} y="20" width="192" height="142" rx="7" fill="#FFFFFF" stroke={l.color} strokeWidth="1.6" />
            <rect x={x} y="20" width="192" height="32" rx="6" fill={l.color} />
            <text x={x + 96} y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
              {l.step}
            </text>
            <text x={x + 96} y="76" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">
              {l.title}
            </text>
            <foreignObject x={x + 14} y="88" width="164" height="64">
              <div className="text-[11px] text-[#475569] leading-relaxed text-center">{l.desc}</div>
            </foreignObject>
          </g>
        );
      })}
    </svg>
  );
}

function QfdHouseDiagram() {
  return (
    <svg viewBox="0 0 640 208" className="w-full h-auto" role="img" aria-label="QFD 质量屋结构图">
      {/* Roof: Technical Correlation */}
      <polygon points="320,10 460,64 180,64" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="1.6" />
      <text x="320" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A8A">
        屋顶：技术参数冲突矩阵 (+ / −)
      </text>

      {/* Ceiling: HOWs */}
      <rect x="180" y="64" width="280" height="30" fill="#1E3A8A" />
      <text x="320" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
        天花板：工程技术特性（HOWs）
      </text>

      {/* Left Wall: WHATs */}
      <rect x="26" y="94" width="154" height="80" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="103" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
        左墙：客户需求
      </text>
      <text x="103" y="146" textAnchor="middle" fontSize="10" fill="#64748B">
        WHATs + 重要度权重
      </text>

      {/* Center: Relationship Matrix */}
      <rect x="180" y="94" width="280" height="80" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.4" />
      <text x="320" y="128" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284C7">
        中心房间：关系评分矩阵（●9 / ○3 / △1）
      </text>
      <text x="320" y="148" textAnchor="middle" fontSize="10" fill="#475569">
        空行 = 客户需求遗漏 · 空列 = 冗余过度设计
      </text>

      {/* Right Wall: Competitive Benchmark */}
      <rect x="460" y="94" width="154" height="80" fill="#F8FAFC" stroke="#CBD5E1" />
      <text x="537" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
        右墙：竞品标杆对比
      </text>
      <text x="537" y="146" textAnchor="middle" fontSize="10" fill="#64748B">
        市场竞争性评估
      </text>

      {/* Basement: Technical Targets */}
      <rect x="180" y="174" width="280" height="26" fill="#ECFDF5" stroke="#10B981" />
      <text x="320" y="191" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46">
        地下室：技术重要度排序与工程规格目标值
      </text>
    </svg>
  );
}

function BathtubRssDiagram() {
  return (
    <svg viewBox="0 0 640 192" className="w-full h-auto" role="img" aria-label="可靠性浴盆曲线与RSS统计公差">
      {/* Left: Bathtub curve */}
      <rect x="16" y="12" width="356" height="168" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="194" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
        可靠性浴盆曲线（失效率 λ vs 时间）
      </text>
      <line x1="42" y1="150" x2="352" y2="150" stroke="#CBD5E1" />
      <line x1="42" y1="44" x2="42" y2="150" stroke="#CBD5E1" />
      <line x1="120" y1="48" x2="120" y2="150" stroke="#E2E8F0" strokeDasharray="3 3" />
      <line x1="274" y1="48" x2="274" y2="150" stroke="#E2E8F0" strokeDasharray="3 3" />
      <path d="M 52 54 Q 76 126 120 128 L 274 128 Q 318 126 342 54" fill="none" stroke="#0284C7" strokeWidth="2.6" />
      <text x="82" y="166" textAnchor="middle" fontSize="9.5" fill="#DC2626">
        早期失效(β&lt;1)
      </text>
      <text x="197" y="166" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
        偶然稳定期(β=1)
      </text>
      <text x="312" y="166" textAnchor="middle" fontSize="9.5" fill="#D97706">
        耗损期(β&gt;1)
      </text>

      {/* Right: Worst-Case vs RSS Tolerance */}
      <rect x="386" y="12" width="238" height="168" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
      <text x="505" y="32" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
        公差叠加对比（4 个 ±0.10 零件）
      </text>
      <text x="404" y="64" fontSize="10" fill="#64748B">
        极值法（Worst-Case）：±0.40 mm
      </text>
      <rect x="404" y="72" width="200" height="18" rx="3" fill="#FEE2E2" stroke="#FCA5A5" />
      <text x="404" y="114" fontSize="10" fontWeight="700" fill="#059669">
        统计法（RSS = √ΣT²）：±0.20 mm
      </text>
      <rect x="404" y="122" width="100" height="18" rx="3" fill="#ECFDF5" stroke="#10B981" />
      <text x="404" y="162" fontSize="10" fill="#475569">
        同等装配精度下零件公差可放宽 2×
      </text>
    </svg>
  );
}

function ConcurrentCostCurveDiagram() {
  const pts = [
    { label: '概念设计', mult: '1×', x: 96, h: 16, color: '#059669' },
    { label: '详细工程', mult: '10×', x: 236, h: 40, color: '#0284C7' },
    { label: '试产验证', mult: '100×', x: 376, h: 80, color: '#D97706' },
    { label: '量产召回', mult: '1000×', x: 516, h: 126, color: '#DC2626' },
  ];
  const baseY = 160;
  return (
    <svg viewBox="0 0 640 194" className="w-full h-auto" role="img" aria-label="设计变更成本 1-10-100-1000 指数规律">
      <line x1="44" y1={baseY} x2="596" y2={baseY} stroke="#CBD5E1" />
      {pts.map((p) => (
        <g key={p.label}>
          <rect x={p.x - 36} y={baseY - p.h} width="72" height={p.h} rx="4" fill={p.color} />
          <text x={p.x} y={baseY - p.h - 7} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={p.color} fontFamily="JetBrains Mono, monospace">
            {p.mult}
          </text>
          <text x={p.x} y="180" textAnchor="middle" fontSize="11" fill="#334155">
            {p.label}
          </text>
        </g>
      ))}
      <text x="320" y="18" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1E3A8A">
        DFSS / 并行工程杠杆：越早拦截失效模式，整改成本呈数量级骤降
      </text>
    </svg>
  );
}

export function renderStatAndDesignDiagram(type: TopicDiagramType) {
  switch (type) {
    case 'pareto_8020':
      return <Pareto8020Diagram />;
    case 'fishbone_fmea':
      return <FishboneFmeaDiagram />;
    case 'hypothesis_power':
      return <HypothesisPowerDiagram />;
    case 'anova_intervals':
      return <AnovaIntervalsDiagram />;
    case 'multivari_tree':
      return <MultiVariTreeDiagram />;
    case 'line_balance_takt':
      return <LineBalanceTaktDiagram />;
    case 'regression_residuals':
      return <RegressionResidualsDiagram />;
    case 'pokayoke_toc':
      return <PokayokeTocDiagram />;
    case 'doe_interaction':
      return <DoeInteractionDiagram />;
    case 'rsm_taguchi_loss':
      return <RsmTaguchiLossDiagram />;
    case 'spc_zones_rules':
      return <SpcZonesRulesDiagram />;
    case 'ewma_arl_curve':
      return <EwmaArlDiagram />;
    case 'control_plan_layers':
      return <ControlPlanLayersDiagram />;
    case 'qfd_house':
      return <QfdHouseDiagram />;
    case 'bathtub_rss_tolerance':
      return <BathtubRssDiagram />;
    case 'concurrent_cost_curve':
      return <ConcurrentCostCurveDiagram />;
    default:
      return null;
  }
}
