import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Compass, FlaskConical, Search } from 'lucide-react';
import { CAPSTONE_PROJECTS } from '../data/capstoneCases';
import { QUESTION_BANK } from '../data/questions';
import { SYLLABUS_TOPICS, TOPIC_MAP } from '../data/syllabus';
import { computeReadinessIndex } from '../engine/learning';
import { calculateCapability, normalPdf } from '../engine/statistics';
import { useLearner } from '../store/LearnerContext';
import type { LabId } from '../types';

const HERO_IMG = '/src/assets/images/hero_precision_metrology_1797404639516.jpg';
const WY_IMG = '/src/assets/images/track_white_yellow_belt_1797490062099.jpg';
const GB_IMG = '/src/assets/images/track_green_belt_1797404637897.jpg';
const BB_IMG = '/src/assets/images/track_black_belt_1797404638860.jpg';

const LAB_INDEX: { id: LabId; title: string; summary: string }[] = [
  { id: 'capability', title: '过程能力分析器', summary: 'Cp/Cpk、Pp/Ppk 与原始数据计算' },
  { id: 'spc', title: 'SPC 控制图', summary: 'X̄-R 判稳、八大判异与 ARL 曲线' },
  { id: 'hypothesis_doe', title: '假设检验与 2² DOE', summary: 't 检验、功效样本量与响应等高线' },
  { id: 'anova_regression', title: '方差分析与回归诊断', summary: '单因子 ANOVA、残差诊断与方法选型' },
  { id: 'msa', title: 'MSA 测量系统', summary: 'Gage R&R 方差分解与 Kappa 一致性' },
  { id: 'fmea_fishbone', title: 'FMEA 与 6M 鱼骨图', summary: '因果联动、风险矩阵与 CSV 导出' },
  { id: 'lean_toolkit', title: '精益计算箱', summary: 'DPMO、RTY、OEE 与利特尔法则' },
];

export function HomeWorkspace() {
  const {
    state,
    selectedTopicId,
    openTopic,
    openBeltTrack,
    openLab,
    launchExam,
    setActiveTab,
    setCommandOpen,
  } = useLearner();

  const [heroShiftSigma, setHeroShiftSigma] = useState(1.5);
  const [heroImgOk, setHeroImgOk] = useState(true);
  const [wyImgOk, setWyImgOk] = useState(true);
  const [gbImgOk, setGbImgOk] = useState(true);
  const [bbImgOk, setBbImgOk] = useState(true);

  const heroCap = useMemo(
    () =>
      calculateCapability({
        usl: 56,
        lsl: 44,
        mean: 50 + heroShiftSigma,
        sigmaWithin: 1.0,
        sigmaBetween: 0,
      }),
    [heroShiftSigma],
  );

  const heroCurvePath = useMemo(() => {
    const pts: string[] = [];
    const w = 220;
    const h = 54;
    const xMin = 42;
    const xMax = 58;
    const maxY = normalPdf(heroCap.mean, heroCap.mean, 1.0);
    for (let i = 0; i <= 64; i += 1) {
      const x = xMin + (i / 64) * (xMax - xMin);
      const y = normalPdf(x, heroCap.mean, 1.0);
      const px = ((x - xMin) / (xMax - xMin)) * w;
      const py = h - 4 - (y / (maxY * 1.12)) * (h - 10);
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [heroCap.mean]);

  const readiness = useMemo(() => computeReadinessIndex(SYLLABUS_TOPICS, state), [state]);
  const lastTopic = TOPIC_MAP[selectedTopicId] ?? SYLLABUS_TOPICS[0];

  const beltStats = useMemo(() => {
    const masteredSet = new Set(state.masteredTopicIds);
    const calc = (belt: 'white_yellow' | 'green' | 'black') => {
      const items = SYLLABUS_TOPICS.filter((t) => t.belts.includes(belt));
      const done = items.filter((t) => masteredSet.has(t.id)).length;
      return {
        total: items.length,
        done,
        pct: items.length ? Math.round((done / items.length) * 100) : 0,
      };
    };
    return {
      wy: calc('white_yellow'),
      gb: calc('green'),
      bb: calc('black'),
    };
  }, [state.masteredTopicIds]);

  const minitabQCount = useMemo(() => QUESTION_BANK.filter((q) => Boolean(q.dataTable)).length, []);
  const activeMistakes = useMemo(
    () => Object.values(state.mistakes).filter((m) => m.status !== 'mastered').length,
    [state.mistakes],
  );
  const completedGates = useMemo(
    () => CAPSTONE_PROJECTS.reduce((acc, p) => acc + (state.completedCaseGates[p.id]?.length ?? 0), 0),
    [state.completedCaseGates],
  );
  const totalGates = useMemo(
    () => CAPSTONE_PROJECTS.reduce((acc, p) => acc + p.gates.length, 0),
    [],
  );

  const fmtHeroDpmo = (v: number) =>
    v < 100 ? v.toFixed(1) : Math.round(v).toLocaleString();

  return (
    <div className="space-y-14 pb-16">
      {/* Band 1: Clean Split Hero + Live 6-Sigma Instrument + Flush Hairline Metric Bar */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-10 lg:pt-14 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-stretch">
            {/* Left Focal Hierarchy */}
            <div className="flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0F172A] leading-[1.15] text-balance max-w-xl">
                  六西格玛系统学习与中质协认证
                </h1>

                <p className="text-base text-[#475569] leading-relaxed max-w-lg">
                  精读大纲考点，在实验室亲手验证公式，用全真模考定位薄弱项。
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openTopic(lastTopic.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {state.masteredTopicIds.length > 0 ? '继续学习' : '开始学习'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => launchExam('mock_green')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    绿带全真模考
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommandOpen(true)}
                    aria-label="全局检索"
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>检索</span>
                    <kbd className="font-mono text-[11px] text-[#94A3B8]">⌘K</kbd>
                  </button>
                </div>
              </div>

              {/* Quiet Resume Row */}
              <div className="pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => openTopic(lastTopic.id)}
                  className="inline-flex items-center gap-2 text-[#0F172A] hover:text-[#1E3A8A] transition-colors min-w-0 cursor-pointer"
                >
                  <span className="text-xs text-[#64748B] shrink-0">上次看到</span>
                  <span className="font-mono text-xs text-[#0284C7] shrink-0">
                    第{lastTopic.chapterId}章
                  </span>
                  <span className="font-medium truncate">{lastTopic.title}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                </button>
                {activeMistakes > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('progress')}
                    className="text-xs font-medium text-[#DC2626] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {activeMistakes} 道错题待巩固 →
                  </button>
                )}
              </div>
            </div>

            {/* Right Interactive Live 6-Sigma Instrument */}
            <div className="relative rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#0F172A] min-h-[320px] flex flex-col justify-end">
              {heroImgOk ? (
                <img
                  src={HERO_IMG}
                  alt="精密三坐标测量机检测航空涡轮叶片"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgOk(false)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-[#0F172A]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/35 to-transparent" />

              <div className="relative z-10 p-5 sm:p-6 text-white space-y-4 bg-[#0F172A]/80 backdrop-blur-md border-t border-white/15">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-baseline gap-6 font-mono tabular-nums">
                    <div>
                      <div className="text-[11px] text-[#94A3B8]">Cpk</div>
                      <div className="text-2xl font-bold text-white">{heroCap.cpk.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#94A3B8]">DPMO</div>
                      <div className="text-2xl font-bold text-[#38BDF8]">
                        {fmtHeroDpmo(heroCap.dpmoLong)}
                      </div>
                    </div>
                    <div className="hidden sm:block">
                      <div className="text-[11px] text-[#94A3B8]">Z_LT</div>
                      <div className="text-lg font-semibold text-white">
                        {heroCap.zLong.toFixed(2)}σ
                      </div>
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 220 54"
                    className="w-44 h-12 shrink-0"
                    role="img"
                    aria-label="正态分布漂移曲线"
                  >
                    <line x1="27.5" y1="6" x2="27.5" y2="50" stroke="#F87171" strokeWidth="1.2" strokeDasharray="3 2" />
                    <line x1="192.5" y1="6" x2="192.5" y2="50" stroke="#F87171" strokeWidth="1.2" strokeDasharray="3 2" />
                    <line x1="110" y1="10" x2="110" y2="50" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
                    <path d={heroCurvePath} fill="none" stroke="#38BDF8" strokeWidth="2.2" />
                  </svg>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/15">
                  <label className="flex-1 min-w-[180px] flex items-center gap-3 text-xs">
                    <span className="text-[#CBD5E1] whitespace-nowrap shrink-0">
                      均值偏移{' '}
                      <strong className="font-mono text-[#38BDF8] tabular-nums">
                        {heroShiftSigma.toFixed(1)}σ
                      </strong>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={3}
                      step={0.1}
                      value={heroShiftSigma}
                      onChange={(e) => setHeroShiftSigma(Number(e.target.value))}
                      aria-label="过程均值偏移"
                      className="w-full accent-[#38BDF8]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => openLab('capability', 'six_sigma_shift')}
                    className="text-xs font-medium text-[#7DD3FC] hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    完整分析器
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Flush Hairline-Divided Metric Strip (no card clutter) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 mt-10 pt-6 border-t border-[#E2E8F0] gap-y-4">
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className="text-left lg:pr-6 lg:border-r border-[#E2E8F0] group cursor-pointer"
            >
              <div className="text-xs text-[#64748B]">大纲考点</div>
              <div className="mt-1 flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-2xl font-bold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                  {SYLLABUS_TOPICS.length}
                </span>
                <span className="text-xs text-[#64748B]">已掌握 {state.masteredTopicIds.length}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('lab')}
              className="text-left lg:px-6 lg:border-r border-[#E2E8F0] group cursor-pointer"
            >
              <div className="text-xs text-[#64748B]">交互实验室</div>
              <div className="mt-1 flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-2xl font-bold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                  7
                </span>
                <span className="text-xs text-[#64748B]">已实操 {state.completedLabIds.length}/7</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('exam')}
              className="text-left lg:px-6 lg:border-r border-[#E2E8F0] group cursor-pointer"
            >
              <div className="text-xs text-[#64748B]">中质协题库</div>
              <div className="mt-1 flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-2xl font-bold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                  {QUESTION_BANK.length}
                </span>
                <span className="text-xs text-[#64748B]">含 {minitabQCount} 道读表题</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className="text-left lg:pl-6 group cursor-pointer"
            >
              <div className="text-xs text-[#64748B]">考前就绪度</div>
              <div className="mt-1 flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-2xl font-bold text-[#1E3A8A]">{readiness.overallPct}%</span>
                <span className="text-xs text-[#059669] font-medium">{readiness.tierLabel}</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Band 2: Three Certification Learning Tracks */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">选择学习路线</h2>
          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className="text-xs font-medium text-[#1E3A8A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            全部 {SYLLABUS_TOPICS.length} 个考点
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* White / Yellow Belt */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[16/9] bg-[#F1F5F9] overflow-hidden">
                {wyImgOk ? (
                  <img
                    src={WY_IMG}
                    alt="精密铝合金流程模块与制图三角尺"
                    referrerPolicy="no-referrer"
                    onError={() => setWyImgOk(false)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#0284C7]">
                    <Compass className="w-7 h-7" />
                  </div>
                )}
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-baseline justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#475569] font-medium">零基础入门 · 通用核心</span>
                  <span className="text-[#64748B]">
                    {beltStats.wy.done}/{beltStats.wy.total}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">白带 / 黄带</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  掌握 DMAIC 思路、3.4 DPMO、鱼骨图、防错与精益基础，快速融入改进项目。
                </p>
                <div className="h-1 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div className="h-full bg-[#0284C7]" style={{ width: `${beltStats.wy.pct}%` }} />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openBeltTrack('white_yellow')}
                className="px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-md transition-colors cursor-pointer"
              >
                进入入门路线
              </button>
              <button
                type="button"
                onClick={() => openLab('lean_toolkit')}
                className="text-xs font-medium text-[#0284C7] hover:underline cursor-pointer"
              >
                精益计算箱
              </button>
            </div>
          </div>

          {/* Green Belt */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[16/9] bg-[#F1F5F9] overflow-hidden">
                {gbImgOk ? (
                  <img
                    src={GB_IMG}
                    alt="数显卡尺与光学标准量块"
                    referrerPolicy="no-referrer"
                    onError={() => setGbImgOk(false)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#1E3A8A]">
                    <Compass className="w-7 h-7" />
                  </div>
                )}
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-baseline justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#0284C7] font-medium">绿带手册 8 章 · 100 分模考</span>
                  <span className="text-[#64748B]">
                    {beltStats.gb.done}/{beltStats.gb.total}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">注册绿带</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  攻克测量系统、过程能力、假设检验、方差分析与控制图，对标 150 分钟笔试。
                </p>
                <div className="h-1 bg-[#F1F5F9] rounded-full overflow-hidden pt-0">
                  <div className="h-full bg-[#1E3A8A]" style={{ width: `${beltStats.gb.pct}%` }} />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openBeltTrack('green')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors cursor-pointer"
              >
                按绿带手册学习
              </button>
              <button
                type="button"
                onClick={() => launchExam('mock_green')}
                className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
              >
                绿带模考
              </button>
            </div>
          </div>

          {/* Black Belt */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col justify-between">
            <div>
              <div className="aspect-[16/9] bg-[#F1F5F9] overflow-hidden">
                {bbImgOk ? (
                  <img
                    src={BB_IMG}
                    alt="三维统计响应曲面几何模型"
                    referrerPolicy="no-referrer"
                    onError={() => setBbImgOk(false)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#0F172A]">
                    <FlaskConical className="w-7 h-7" />
                  </div>
                )}
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-baseline justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#1E3A8A] font-medium">红皮书 10 章 · 120 分模考</span>
                  <span className="text-[#64748B]">
                    {beltStats.bb.done}/{beltStats.bb.total}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">注册黑带</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  深入非正态变换、多元回归、部分析因、响应曲面与 DFSS，对标 180 分钟笔试。
                </p>
                <div className="h-1 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div className="h-full bg-[#0F172A]" style={{ width: `${beltStats.bb.pct}%` }} />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openBeltTrack('black')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-md transition-colors cursor-pointer"
              >
                按红皮书学习
              </button>
              <button
                type="button"
                onClick={() => launchExam('mock_black')}
                className="text-xs font-medium text-[#0F172A] hover:underline cursor-pointer"
              >
                黑带模考
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Flat Hairline Index — 7 Labs on Left, Capstone Projects & Drills on Right */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
          {/* Left: 7 Interactive Statistical Labs */}
          <div>
            <div className="flex items-baseline justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-lg font-bold text-[#0F172A]">交互实验室</h2>
              <button
                type="button"
                onClick={() => setActiveTab('lab')}
                className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
              >
                打开实验室
              </button>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {LAB_INDEX.map((lab) => {
                const visited = state.completedLabIds.includes(lab.id);
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => openLab(lab.id)}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                        {lab.title}
                      </div>
                      <div className="text-xs text-[#64748B] mt-0.5 truncate">{lab.summary}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {visited && <span className="text-[11px] text-[#059669]">已实操</span>}
                      <ArrowUpRight
                        className="w-4 h-4 text-[#94A3B8] group-hover:text-[#1E3A8A] transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: DMAIC Industrial Projects & Targeted Exam Drills */}
          <div className="space-y-8">
            <div>
              <div className="flex items-baseline justify-between pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-lg font-bold text-[#0F172A]">DMAIC 工业实战</h2>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">
                  已通关 {completedGates}/{totalGates} 关口
                </span>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {CAPSTONE_PROJECTS.map((proj) => {
                  const done = (state.completedCaseGates[proj.id] ?? []).length;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setActiveTab('cases')}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left group cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                          {proj.title}
                        </div>
                        <div className="text-xs text-[#64748B] mt-0.5 truncate">
                          {proj.targetSummary}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono text-xs text-[#64748B] tabular-nums">
                        <span>{done}/5</span>
                        <ArrowUpRight
                          className="w-4 h-4 text-[#94A3B8] group-hover:text-[#1E3A8A] transition-colors"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between pb-3 border-b border-[#E2E8F0]">
                <h2 className="text-lg font-bold text-[#0F172A]">专项提分</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('exam')}
                  className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                >
                  全部考场
                </button>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => launchExam('minitab_drill')}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                      Minitab 读图专项
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      集中训练方差分析、回归与测量系统输出表判读
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#64748B] tabular-nums shrink-0">
                    {minitabQCount} 题
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => launchExam('weak_drill')}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                      薄弱考点专项
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      优先抽取错题与未掌握章节，针对性补齐短板
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#94A3B8] group-hover:text-[#1E3A8A] shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
