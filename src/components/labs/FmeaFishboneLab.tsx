import { useMemo, useState } from 'react';
import { Download, Plus, RotateCcw } from 'lucide-react';
import { FMEA_INITIAL_ITEMS } from '../../data/labPresets';
import { formatLocalDateKey } from '../../engine/learning';
import { evaluateFmea } from '../../engine/statistics';
import type { FishboneCategory, FmeaItem } from '../../types';

const CATEGORY_LABELS: Record<FishboneCategory, string> = {
  Man: '人 (Man)',
  Machine: '机 (Machine)',
  Material: '料 (Material)',
  Method: '法 (Method)',
  Measurement: '测 (Measure)',
  Environment: '环 (Env)',
};

const TOP_BRANCHES: { id: FishboneCategory; x: number }[] = [
  { id: 'Man', x: 145 },
  { id: 'Machine', x: 310 },
  { id: 'Material', x: 475 },
];

const BOTTOM_BRANCHES: { id: FishboneCategory; x: number }[] = [
  { id: 'Method', x: 145 },
  { id: 'Measurement', x: 310 },
  { id: 'Environment', x: 475 },
];

export function FmeaFishboneLab() {
  const [items, setItems] = useState<FmeaItem[]>(FMEA_INITIAL_ITEMS);
  const [activeCategory, setActiveCategory] = useState<FishboneCategory | 'ALL'>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);
  const [draftStep, setDraftStep] = useState('');
  const [draftMode, setDraftMode] = useState('');
  const [draftAction, setDraftAction] = useState('');
  const [draftCat, setDraftCat] = useState<FishboneCategory>('Machine');
  const [draftS, setDraftS] = useState(8);
  const [draftO, setDraftO] = useState(5);
  const [draftD, setDraftD] = useState(5);

  const evaluated = useMemo(() => evaluateFmea(items), [items]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMode.trim()) return;
    const newItem: FmeaItem = {
      id: `f_custom_${Date.now()}`,
      category: draftCat,
      processStep: draftStep.trim() || '自定义工序',
      failureMode: draftMode.trim(),
      failureEffect: '影响关键质量特性',
      cause: '过程变异/防错缺失',
      severity: draftS,
      occurrence: draftO,
      detection: draftD,
      action: draftAction.trim() || '建立防错夹具与 SPC 监控',
      occurrenceAfter: Math.max(1, Math.round(draftO / 2)),
      detectionAfter: Math.max(1, Math.round(draftD / 2)),
    };
    setItems((prev) => [...prev, newItem]);
    setDraftStep('');
    setDraftMode('');
    setDraftAction('');
    setShowAddForm(false);
  };

  const handleExportCsv = () => {
    const sanitizeCsvCell = (val: string | number) => {
      const raw = String(val);
      const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = ['优先级', '6M分类', '工序', '失效模式', 'S', 'O', 'D', '原RPN', '纠正措施', 'O后', 'D后', '改善后RPN'];
    const rows = evaluated.map((i) => [
      i.severityOverride ? 'S>=9优先' : i.priority,
      CATEGORY_LABELS[i.category],
      i.processStep,
      i.failureMode,
      i.severity,
      i.occurrence,
      i.detection,
      i.rpnBefore,
      i.action,
      i.occurrenceAfter,
      i.detectionAfter,
      i.rpnAfter,
    ]);
    const csv = [header, ...rows].map((r) => r.map(sanitizeCsvCell).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sigmalab-pfmea-${formatLocalDateKey()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const visibleItems = useMemo(
    () =>
      activeCategory === 'ALL'
        ? evaluated
        : evaluated.filter((item) => item.category === activeCategory),
    [evaluated, activeCategory],
  );

  const summary = useMemo(() => {
    const totalBefore = evaluated.reduce((acc, i) => acc + i.rpnBefore, 0);
    const totalAfter = evaluated.reduce((acc, i) => acc + i.rpnAfter, 0);
    const reduction = totalBefore > 0 ? ((totalBefore - totalAfter) / totalBefore) * 100 : 0;
    const highSevCount = evaluated.filter((i) => i.severityOverride).length;
    return { totalBefore, totalAfter, reduction, highSevCount };
  }, [evaluated]);

  const clampRating = (val: number) =>
    Number.isFinite(val) ? Math.min(10, Math.max(1, Math.round(val))) : 1;

  const updateRating = (
    id: string,
    field: 'severity' | 'occurrence' | 'detection' | 'occurrenceAfter' | 'detectionAfter',
    val: number,
  ) => {
    const clamped = clampRating(val);
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: clamped } : it)));
  };

  return (
    <div className="space-y-5">
      {/* Top 6M Fishbone Diagram + Summary Strip */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
            <span className="text-[#0F172A] font-semibold">
              总 RPN：{summary.totalBefore} →{' '}
              <span className="text-[#059669]">{summary.totalAfter}</span> (↓
              {summary.reduction.toFixed(1)}%)
            </span>
            <span className="text-[#DC2626] font-semibold">
              S≥9 高严酷度置顶：{summary.highSevCount} 项
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeCategory !== 'ALL' && (
              <button
                type="button"
                onClick={() => setActiveCategory('ALL')}
                className="px-2.5 py-1 text-xs border border-[#E2E8F0] rounded-md text-[#1E3A8A] bg-[#EFF6FF] cursor-pointer"
              >
                显示全部 6M
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-[#1E3A8A] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              新增失效项
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-md cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              导出 CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setItems(FMEA_INITIAL_ITEMS);
                setActiveCategory('ALL');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              重置评分
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddItem}
            className="mt-4 p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs"
          >
            <select
              value={draftCat}
              onChange={(e) => setDraftCat(e.target.value as FishboneCategory)}
              aria-label="新增项 6M 分类"
              className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded"
            >
              {(Object.keys(CATEGORY_LABELS) as FishboneCategory[]).map((k) => (
                <option key={k} value={k}>
                  {CATEGORY_LABELS[k]}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="工序名称"
              value={draftStep}
              onChange={(e) => setDraftStep(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded"
            />
            <input
              type="text"
              required
              placeholder="潜在失效模式（必填）"
              value={draftMode}
              onChange={(e) => setDraftMode(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded"
            />
            <input
              type="text"
              placeholder="建议预防/防错措施"
              value={draftAction}
              onChange={(e) => setDraftAction(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded"
            />
            <div className="flex items-center gap-1.5 font-mono">
              <input
                type="number"
                min={1}
                max={10}
                value={draftS}
                onChange={(e) => setDraftS(clampRating(Number(e.target.value)))}
                aria-label="新增项 S"
                className="w-full px-2 py-1.5 bg-white border border-[#E2E8F0] rounded text-center"
                title="严重度 S"
              />
              <input
                type="number"
                min={1}
                max={10}
                value={draftO}
                onChange={(e) => setDraftO(clampRating(Number(e.target.value)))}
                aria-label="新增项 O"
                className="w-full px-2 py-1.5 bg-white border border-[#E2E8F0] rounded text-center"
                title="发生度 O"
              />
              <input
                type="number"
                min={1}
                max={10}
                value={draftD}
                onChange={(e) => setDraftD(clampRating(Number(e.target.value)))}
                aria-label="新增项 D"
                className="w-full px-2 py-1.5 bg-white border border-[#E2E8F0] rounded text-center"
                title="探测度 D"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 bg-[#1E3A8A] text-white font-semibold rounded cursor-pointer"
            >
              加入矩阵
            </button>
          </form>
        )}

        <svg
          viewBox="0 0 740 210"
          className="w-full h-auto mt-3"
          role="img"
          aria-label="6M因果鱼骨图"
          data-testid="fishbone-svg"
        >
          {/* Main spine */}
          <line x1="40" y1="105" x2="575" y2="105" stroke="#1E3A8A" strokeWidth="2.5" />
          <polygon points="575,99 590,105 575,111" fill="#1E3A8A" />
          <rect
            x="592"
            y="80"
            width="138"
            height="50"
            rx="4"
            fill="#F8FAFC"
            stroke="#1E3A8A"
            strokeWidth="1.5"
          />
          <text x="661" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
            制动模块失效率
          </text>
          <text
            x="661"
            y="119"
            textAnchor="middle"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            fill="#64748B"
          >
            CTQ · Y 特性
          </text>

          {/* Upper 3M */}
          {TOP_BRANCHES.map((b) => {
            const selected = activeCategory === b.id;
            const catItems = evaluated.filter((i) => i.category === b.id);
            const hasCritical = catItems.some((i) => i.severityOverride);
            return (
              <g
                key={b.id}
                className="cursor-pointer"
                onClick={() => setActiveCategory(selected ? 'ALL' : b.id)}
              >
                <line
                  x1={b.x - 42}
                  y1="30"
                  x2={b.x}
                  y2="105"
                  stroke={selected ? '#0284C7' : hasCritical ? '#DC2626' : '#94A3B8'}
                  strokeWidth={selected ? '2.5' : '1.5'}
                />
                <rect
                  x={b.x - 98}
                  y="8"
                  width="112"
                  height="24"
                  rx="4"
                  fill={selected ? '#1E3A8A' : '#FFFFFF'}
                  stroke={selected ? '#1E3A8A' : hasCritical ? '#DC2626' : '#CBD5E1'}
                />
                <text
                  x={b.x - 42}
                  y="24"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={selected ? '#FFFFFF' : '#0F172A'}
                >
                  {CATEGORY_LABELS[b.id]}
                </text>
                {catItems[0] && (
                  <text
                    x={b.x - 24}
                    y="64"
                    textAnchor="end"
                    fontSize="10"
                    fill="#475569"
                  >
                    {catItems[0].failureMode.slice(0, 8)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Lower 3M */}
          {BOTTOM_BRANCHES.map((b) => {
            const selected = activeCategory === b.id;
            const catItems = evaluated.filter((i) => i.category === b.id);
            const hasCritical = catItems.some((i) => i.severityOverride);
            return (
              <g
                key={b.id}
                className="cursor-pointer"
                onClick={() => setActiveCategory(selected ? 'ALL' : b.id)}
              >
                <line
                  x1={b.x - 42}
                  y1="180"
                  x2={b.x}
                  y2="105"
                  stroke={selected ? '#0284C7' : hasCritical ? '#DC2626' : '#94A3B8'}
                  strokeWidth={selected ? '2.5' : '1.5'}
                />
                <rect
                  x={b.x - 98}
                  y="178"
                  width="112"
                  height="24"
                  rx="4"
                  fill={selected ? '#1E3A8A' : '#FFFFFF'}
                  stroke={selected ? '#1E3A8A' : hasCritical ? '#DC2626' : '#CBD5E1'}
                />
                <text
                  x={b.x - 42}
                  y="194"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={selected ? '#FFFFFF' : '#0F172A'}
                >
                  {CATEGORY_LABELS[b.id]}
                </text>
                {catItems[0] && (
                  <text
                    x={b.x - 24}
                    y="152"
                    textAnchor="end"
                    fontSize="10"
                    fill="#475569"
                  >
                    {catItems[0].failureMode.slice(0, 8)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive FMEA Matrix */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">优先级</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">工序 / 失效模式</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-center">S</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-center">O</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-center">D</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">原 RPN</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">纠正措施</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-center">O′</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-center">D′</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">改善后 RPN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {visibleItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC]/70">
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono">
                    {item.severityOverride ? (
                      <span className="text-[#DC2626] font-semibold">S≥9 优先</span>
                    ) : item.priority === 'HIGH' ? (
                      <span className="text-[#DC2626] font-medium">高风险</span>
                    ) : item.priority === 'MEDIUM' ? (
                      <span className="text-[#D97706] font-medium">中风险</span>
                    ) : (
                      <span className="text-[#059669]">低风险</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 min-w-[180px]">
                    <div className="font-medium text-[#0F172A]">{item.failureMode}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {item.processStep} · {CATEGORY_LABELS[item.category]}
                    </div>
                  </td>
                  {(['severity', 'occurrence', 'detection'] as const).map((field) => (
                    <td key={field} className="py-2.5 px-2 text-center">
                      <input
                        type="number"
                        min={1}
                        max={10}
                        aria-label={`${item.failureMode} ${field}`}
                        value={item[field]}
                        onChange={(e) => updateRating(item.id, field, Number(e.target.value))}
                        className="w-12 px-1.5 py-1 text-center font-mono tabular-nums border border-[#E2E8F0] rounded"
                      />
                    </td>
                  ))}
                  <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                    {item.rpnBefore}
                  </td>
                  <td className="py-2.5 px-3 text-[#334155] min-w-[180px]">{item.action}</td>
                  {(['occurrenceAfter', 'detectionAfter'] as const).map((field) => (
                    <td key={field} className="py-2.5 px-2 text-center">
                      <input
                        type="number"
                        min={1}
                        max={10}
                        aria-label={`${item.failureMode} ${field}`}
                        value={item[field]}
                        onChange={(e) => updateRating(item.id, field, Number(e.target.value))}
                        className="w-12 px-1.5 py-1 text-center font-mono tabular-nums border border-[#E2E8F0] rounded"
                      />
                    </td>
                  ))}
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className="font-semibold text-[#059669]">{item.rpnAfter}</span>
                    <span className="text-[11px] text-[#64748B] ml-1.5">
                      (-{item.reductionPct.toFixed(0)}%)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
