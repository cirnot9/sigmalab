import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Download,
  Lightbulb,
  PenLine,
  Search,
  Sigma,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { estimateReadingMinutes, getTopicDeepDive } from '../data/deepDiveIndex';
import { TOPIC_FORMULA_BLOCKS } from '../data/formulaBlocks';
import { QUESTIONS_BY_TOPIC } from '../data/questions';
import { SYLLABUS_TOPICS, TOPIC_MAP } from '../data/syllabus';
import {
  exportTopicMarkdown,
  formatLocalDateKey,
  isExactAnswerMatch,
  projectCatalog,
} from '../engine/learning';
import { buildSectionPreview } from '../engine/readableProse';
import {
  calculateDpmoSigma,
  calculateGageRR,
  calculateOee,
  calculatePowerSampleSize,
} from '../engine/statistics';
import { useLearner } from '../store/LearnerContext';
import { FormulaBlockList, FormulaSheetDrawer } from './FormulaBlockList';
import { ReadableProse, WorkedStepDetail } from './ReadableProse';
import { TopicVisualDiagram } from './TopicVisualDiagram';
import type { BeltLevel, CatalogView } from '../types';

const CATALOG_VIEWS: { id: CatalogView; label: string }[] = [
  { id: 'unified', label: '统一大纲' },
  { id: 'gb_handbook', label: '绿带手册' },
  { id: 'bb_redbook', label: '黑带红皮书' },
];

const BELT_FILTERS: { id: BeltLevel | 'all'; label: string }[] = [
  { id: 'all', label: '全层级' },
  { id: 'white_yellow', label: '白/黄带' },
  { id: 'green', label: '绿带' },
  { id: 'black', label: '黑带' },
];

const BELT_LABEL: Record<BeltLevel, string> = {
  white_yellow: '白/黄带',
  green: '绿带',
  black: '黑带',
};

/** Contextual inline engineering micro-calculator embedded inside relevant topics */
function TopicMicroSimulator({ topicId }: { topicId: string }) {
  // DPMO / Sigma quick converter
  const [defects, setDefects] = useState(85);
  const [units, setUnits] = useState(4000);
  const [opps, setOpps] = useState(1250);

  // MSA quick Gage R&R
  const [sPart, setSPart] = useState(1.2);
  const [sEv, setSEv] = useState(0.18);
  const [sAv, setSAv] = useState(0.24);

  // Sample Size quick calc
  const [deltaRatio, setDeltaRatio] = useState(0.8);
  const [powerTarget, setPowerTarget] = useState(0.8);

  // OEE quick calc
  const [oeeAvail, setOeeAvail] = useState(90);
  const [oeePerf, setOeePerf] = useState(92);
  const [oeeQual, setOeeQual] = useState(98);

  if (topicId === 'ch1_philosophy' || topicId === 'ch2_metrics_rty') {
    const res = calculateDpmoSigma(defects, units, opps);
    return (
      <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            随堂微实验 · DPMO 与西格玛水平即时换算
          </div>
          <span className="text-[11px] font-mono text-[#64748B]">含 1.5σ 长期漂移</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="text-xs text-[#475569] space-y-1 block">
            <span>缺陷总数 D</span>
            <input
              type="number"
              min={0}
              value={defects}
              onChange={(e) => setDefects(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-[#CBD5E1] rounded text-[#0F172A] tabular-nums"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <span>抽检单位数 U</span>
            <input
              type="number"
              min={1}
              value={units}
              onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-[#CBD5E1] rounded text-[#0F172A] tabular-nums"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <span>单件机会数 O</span>
            <input
              type="number"
              min={1}
              value={opps}
              onChange={(e) => setOpps(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2.5 py-1.5 font-mono text-xs bg-white border border-[#CBD5E1] rounded text-[#0F172A] tabular-nums"
            />
          </label>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#E2E8F0] font-mono tabular-nums">
          <div>
            <div className="text-[11px] text-[#64748B]">DPMO</div>
            <div className="text-sm font-bold text-[#0F172A]">{res.dpmo.toFixed(1)}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">短期西格玛 Z_ST</div>
            <div className="text-sm font-bold text-[#1E3A8A]">{res.zShort.toFixed(2)}σ</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">长期 Z_LT</div>
            <div className="text-sm font-bold text-[#0284C7]">{res.zLong.toFixed(2)}σ</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">机会良率</div>
            <div className="text-sm font-bold text-[#059669]">{res.yieldPct.toFixed(4)}%</div>
          </div>
        </div>
      </div>
    );
  }

  if (topicId === 'ch5_msa_variable') {
    const res = calculateGageRR(sEv, sAv, sPart, 8.0);
    const statusCls =
      res.verdict === 'acceptable'
        ? 'text-[#059669]'
        : res.verdict === 'marginal'
          ? 'text-[#D97706]'
          : 'text-[#DC2626]';
    const statusText =
      res.verdict === 'acceptable'
        ? 'AIAG 优秀接受 (<10%)'
        : res.verdict === 'marginal'
          ? '临界条件接受 (10%–30%)'
          : '不可接受 (>30%)';

    return (
      <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            随堂微实验 · Gage R&amp;R 变异分解与 ndc 判据
          </div>
          <span className={`text-xs font-semibold ${statusCls}`}>{statusText}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>零件间 σ_Part</span>
              <span className="text-[#0F172A] font-semibold">{sPart.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.5}
              step={0.05}
              value={sPart}
              onChange={(e) => setSPart(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>重复性 σ_EV</span>
              <span className="text-[#0F172A] font-semibold">{sEv.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.8}
              step={0.02}
              value={sEv}
              onChange={(e) => setSEv(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>再现性 σ_AV</span>
              <span className="text-[#0F172A] font-semibold">{sAv.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.02}
              max={0.8}
              step={0.02}
              value={sAv}
              onChange={(e) => setSAv(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0] font-mono tabular-nums">
          <div>
            <div className="text-[11px] text-[#64748B]">%StudyVar (GRR)</div>
            <div className={`text-sm font-bold ${statusCls}`}>{res.studyVarGrrPct.toFixed(1)}%</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">%Contribution</div>
            <div className="text-sm font-bold text-[#0F172A]">{res.varContribGrrPct.toFixed(2)}%</div>
          </div>
          <div>
            <div className="text-[11px] text-[#64748B]">可区分分类数 ndc</div>
            <div className="text-sm font-bold text-[#1E3A8A]">{res.ndc}</div>
          </div>
        </div>
      </div>
    );
  }

  if (topicId === 'ch6_hypothesis_core') {
    const res = calculatePowerSampleSize(deltaRatio, 1, 0.05, powerTarget);
    return (
      <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            随堂微实验 · 双样本均值检验样本量估算（α = 0.05）
          </div>
          <span className="text-xs font-mono font-bold text-[#0284C7] tabular-nums">
            每组需 n = {res.requiredNPerGroup}（共 {res.totalSamples} 件）
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>标准化效应量 δ / σ</span>
              <span className="text-[#0F172A] font-semibold">{deltaRatio.toFixed(2)}σ</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.0}
              step={0.05}
              value={deltaRatio}
              onChange={(e) => setDeltaRatio(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>目标检验功效 (1 − β)</span>
              <span className="text-[#0F172A] font-semibold">
                {Math.round(powerTarget * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={0.95}
              step={0.05}
              value={powerTarget}
              onChange={(e) => setPowerTarget(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
        </div>
      </div>
    );
  }

  if (topicId === 'ch10_kanban_smed_tpm' || topicId === 'ch10_vsm_littles_law') {
    const res = calculateOee(oeeAvail, oeePerf, oeeQual);
    return (
      <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            随堂微实验 · OEE 三因子乘法衰减模拟
          </div>
          <span
            className={`text-xs font-mono font-bold tabular-nums ${
              res.oeePct >= 85 ? 'text-[#059669]' : 'text-[#D97706]'
            }`}
          >
            OEE = {res.oeePct.toFixed(1)}% {res.oeePct >= 85 ? '（世界级 ≥85%）' : '（低于 85% 标杆）'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>时间开动率 A</span>
              <span className="text-[#0F172A] font-semibold">{oeeAvail}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={100}
              step={1}
              value={oeeAvail}
              onChange={(e) => setOeeAvail(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>性能开动率 P</span>
              <span className="text-[#0F172A] font-semibold">{oeePerf}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={100}
              step={1}
              value={oeePerf}
              onChange={(e) => setOeePerf(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
          <label className="text-xs text-[#475569] space-y-1 block">
            <div className="flex justify-between font-mono tabular-nums">
              <span>合格品率 Q</span>
              <span className="text-[#0F172A] font-semibold">{oeeQual}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={100}
              step={1}
              value={oeeQual}
              onChange={(e) => setOeeQual(Number(e.target.value))}
              className="eng-slider w-full"
            />
          </label>
        </div>
      </div>
    );
  }

  return null;
}

export function LearnWorkspace() {
  const {
    state,
    selectedTopicId,
    openTopic,
    openLab,
    launchExam,
    setSelectedBelt,
    setCatalogView,
    toggleTopicMastered,
    toggleTopicBookmark,
    updateTopicNote,
    recordMicroQuizAttempt,
    notify,
  } = useLearner();

  const [search, setSearch] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [readingMode, setReadingMode] = useState<'deep' | 'compact'>('deep');
  const [noteExpanded, setNoteExpanded] = useState(false);
  const [formulaDrawerOpen, setFormulaDrawerOpen] = useState(false);
  const [readProgressPct, setReadProgressPct] = useState(0);
  // On mobile (< lg), long essay sections start collapsed with a clean 2-line preview to prevent walls of text.
  // Desktop (lg:) always displays full sections expanded.
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({});

  // Embedded Micro-Quiz local interaction state keyed by questionId
  const [quizIdxByTopic, setQuizIdxByTopic] = useState<Record<string, number>>({});
  const [quizSelected, setQuizSelected] = useState<Record<string, string[]>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const chapters = useMemo(() => {
    const base = projectCatalog(
      SYLLABUS_TOPICS,
      state.catalogView,
      state.selectedBelt,
      state.masteredTopicIds,
      search,
    );
    if (!onlyBookmarked) return base;
    const bmSet = new Set(state.bookmarkedTopicIds);
    return base
      .map((ch) => ({
        ...ch,
        topics: ch.topics.filter((t) => bmSet.has(t.id)),
      }))
      .filter((ch) => ch.topics.length > 0);
  }, [
    state.catalogView,
    state.selectedBelt,
    state.masteredTopicIds,
    state.bookmarkedTopicIds,
    search,
    onlyBookmarked,
  ]);

  const visibleTopics = useMemo(() => chapters.flatMap((c) => c.topics), [chapters]);

  // If a deep-link opens a topic hidden by local search or bookmark filter, clear local filters cleanly
  useEffect(() => {
    setNoteExpanded(false);
    setMobileExpanded({});
    if (!TOPIC_MAP[selectedTopicId]) return;
    if ((search !== '' || onlyBookmarked) && !visibleTopics.some((t) => t.id === selectedTopicId)) {
      setSearch('');
      setOnlyBookmarked(false);
    }
    // Intentionally triggered only when the requested selectedTopicId changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopicId]);

  const activeTopic = useMemo(() => {
    if (visibleTopics.some((t) => t.id === selectedTopicId)) {
      return TOPIC_MAP[selectedTopicId];
    }
    return visibleTopics[0] ?? TOPIC_MAP[selectedTopicId] ?? SYLLABUS_TOPICS[0];
  }, [visibleTopics, selectedTopicId]);

  const currentTopicIndex = visibleTopics.findIndex((t) => t.id === activeTopic.id);
  const prevTopic = currentTopicIndex > 0 ? visibleTopics[currentTopicIndex - 1] : null;
  const nextTopic =
    currentTopicIndex >= 0 && currentTopicIndex < visibleTopics.length - 1
      ? visibleTopics[currentTopicIndex + 1]
      : null;

  const isMastered = state.masteredTopicIds.includes(activeTopic.id);
  const isBookmarked = state.bookmarkedTopicIds.includes(activeTopic.id);
  const totalMastered = state.masteredTopicIds.length;
  const totalTopics = SYLLABUS_TOPICS.length;
  const deepDive = useMemo(() => getTopicDeepDive(activeTopic.id), [activeTopic.id]);
  const readMinutes = useMemo(() => estimateReadingMinutes(deepDive), [deepDive]);

  const toggleMobileSection = (key: string) => {
    setMobileExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToSection = (sectionId: string, expandKey?: string) => {
    if (expandKey) {
      setMobileExpanded((prev) => ({ ...prev, [expandKey]: true }));
    }
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 40) {
        setReadProgressPct(0);
        return;
      }
      setReadProgressPct(Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTopic.id, readingMode]);

  const handleExportStudySheet = () => {
    const md = exportTopicMarkdown(
      activeTopic,
      deepDive,
      TOPIC_FORMULA_BLOCKS[activeTopic.id],
      state.topicNotes[activeTopic.id] ?? '',
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sigmalab-${activeTopic.id}-${formatLocalDateKey()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    notify('已导出本考点讲义 (.md)', 'success');
  };

  const topicQuestions = QUESTIONS_BY_TOPIC[activeTopic.id] ?? [];
  const rawQuizIdx = quizIdxByTopic[activeTopic.id] ?? 0;
  const activeQuizIdx = Math.min(rawQuizIdx, Math.max(0, topicQuestions.length - 1));
  const activeQuizQ = topicQuestions[activeQuizIdx];
  const activeQuizSel = activeQuizQ ? (quizSelected[activeQuizQ.id] ?? []) : [];
  const activeQuizDone = activeQuizQ ? Boolean(quizSubmitted[activeQuizQ.id]) : false;

  const toggleQuizOption = (optKey: string) => {
    if (!activeQuizQ || activeQuizDone) return;
    setQuizSelected((prev) => {
      const cur = prev[activeQuizQ.id] ?? [];
      if (activeQuizQ.type === 'single') {
        return { ...prev, [activeQuizQ.id]: [optKey] };
      }
      const exists = cur.includes(optKey);
      return {
        ...prev,
        [activeQuizQ.id]: exists ? cur.filter((k) => k !== optKey) : [...cur, optKey].sort(),
      };
    });
  };

  const submitMicroQuiz = () => {
    if (!activeQuizQ || activeQuizSel.length === 0) return;
    const isCorrect = isExactAnswerMatch(activeQuizSel, activeQuizQ.correctAnswers);
    setQuizSubmitted((prev) => ({ ...prev, [activeQuizQ.id]: true }));
    recordMicroQuizAttempt(activeQuizQ.id, isCorrect);
  };

  const resetMicroQuiz = () => {
    if (!activeQuizQ) return;
    setQuizSubmitted((prev) => ({ ...prev, [activeQuizQ.id]: false }));
    setQuizSelected((prev) => ({ ...prev, [activeQuizQ.id]: [] }));
  };

  const activeFilterCount =
    (state.catalogView !== 'unified' ? 1 : 0) +
    (state.selectedBelt !== 'all' ? 1 : 0) +
    (onlyBookmarked ? 1 : 0) +
    (search.trim() ? 1 : 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-3 lg:py-6">
      {/* Mobile single-row utility bar (directory + on-demand filter toggle + formula sheet) */}
      <div className="lg:hidden flex items-center gap-2 pb-3">
        <button
          type="button"
          aria-expanded={mobileTocOpen}
          onClick={() => {
            setMobileTocOpen((v) => !v);
            setMobileFiltersOpen(false);
          }}
          className="flex-1 min-w-0 min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-md flex items-center justify-between gap-2 text-xs font-medium text-[#0F172A] cursor-pointer"
        >
          <span className="truncate">
            目录 · 第{activeTopic.chapterId}章 {activeTopic.title}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
              mobileTocOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          aria-expanded={mobileFiltersOpen}
          onClick={() => {
            setMobileFiltersOpen((v) => !v);
            setMobileTocOpen(false);
          }}
          className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
            mobileFiltersOpen || activeFilterCount > 0
              ? 'bg-[#EFF6FF] border-[#1E3A8A]/40 text-[#1E3A8A]'
              : 'bg-white border-[#E2E8F0] text-[#475569]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          筛选{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
        </button>
        <button
          type="button"
          onClick={() => setFormulaDrawerOpen(true)}
          aria-label="打开公式速查"
          className="min-h-[40px] px-3 py-2 text-xs font-medium rounded-md border border-[#E2E8F0] bg-white text-[#1E3A8A] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sigma className="w-3.5 h-3.5" aria-hidden="true" />
          公式
        </button>
      </div>

      {/* Control bar: always visible on desktop (lg:), disclosed on demand on mobile */}
      <div
        className={`${
          mobileFiltersOpen ? 'flex' : 'hidden'
        } lg:flex flex-wrap items-center justify-between gap-3 pb-4 lg:pb-5 border-b border-[#E2E8F0]`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="大纲书目视图"
            className="inline-flex items-center p-0.5 bg-white border border-[#E2E8F0] rounded-md"
          >
            {CATALOG_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={state.catalogView === v.id}
                onClick={() => setCatalogView(v.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.catalogView === v.id
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="带级筛选"
            className="inline-flex items-center p-0.5 bg-white border border-[#E2E8F0] rounded-md"
          >
            {BELT_FILTERS.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={state.selectedBelt === b.id}
                onClick={() => setSelectedBelt(b.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.selectedBelt === b.id
                    ? 'bg-[#F1F5F9] text-[#1E3A8A] font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={onlyBookmarked}
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyBookmarked
                ? 'bg-[#FFFBEB] border-[#D97706] text-[#B45309]'
                : 'bg-white border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${onlyBookmarked ? 'fill-[#D97706] text-[#D97706]' : ''}`}
              aria-hidden="true"
            />
            收藏 ({state.bookmarkedTopicIds.length})
          </button>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="筛选考点..."
              aria-label="检索知识点"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setFormulaDrawerOpen(true)}
            data-testid="open-formula-drawer"
            className="hidden lg:inline-flex px-3 py-1.5 text-xs font-medium rounded-md border border-[#E2E8F0] bg-white hover:border-[#1E3A8A] text-[#1E3A8A] items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sigma className="w-3.5 h-3.5" aria-hidden="true" />
            公式速查
          </button>
          <div className="text-xs text-[#64748B] whitespace-nowrap shrink-0 font-mono tabular-nums">
            {totalMastered} / {totalTopics}
          </div>
        </div>
      </div>

      {/* Main Split Workbench: Left Syllabus Index (340px) + Right Active Knowledge Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4 lg:gap-6 pt-1 lg:pt-6 items-start">
        {/* Left Navigation Tree */}
        <aside
          aria-label="章节与考点目录"
          className={`${
            mobileTocOpen ? 'block' : 'hidden'
          } lg:block bg-white border border-[#E2E8F0] rounded-lg overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto`}
        >
          {chapters.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#64748B] space-y-2">
              <div>当前筛选条件无匹配考点</div>
              {onlyBookmarked && (
                <button
                  type="button"
                  onClick={() => setOnlyBookmarked(false)}
                  className="text-[#0284C7] hover:underline cursor-pointer"
                >
                  查看全部考点
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {chapters.map((ch) => (
                <section key={ch.id} className="py-3 px-4">
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <h2 className="text-xs font-semibold text-[#0F172A] truncate">
                      {ch.code} · {ch.title}
                    </h2>
                    <span className="text-[11px] font-mono tabular-nums text-[#64748B] shrink-0">
                      {ch.masteredCount}/{ch.topics.length}
                    </span>
                  </div>
                  <ul className="space-y-0.5">
                    {ch.topics.map((topic) => {
                      const selected = activeTopic.id === topic.id;
                      const mastered = state.masteredTopicIds.includes(topic.id);
                      const bookmarked = state.bookmarkedTopicIds.includes(topic.id);
                      const qCount = QUESTIONS_BY_TOPIC[topic.id]?.length ?? 0;
                      const secCode =
                        state.catalogView === 'gb_handbook'
                          ? topic.gbSection
                          : topic.bbSection;
                      return (
                        <li key={topic.id}>
                          <button
                            type="button"
                            onClick={() => {
                              openTopic(topic.id);
                              setMobileTocOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-md flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#EFF6FF] text-[#1E3A8A]'
                                : 'text-[#334155] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <span className="flex items-start gap-2 min-w-0">
                              <span className="mt-0.5 shrink-0">
                                {mastered ? (
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-[#059669]"
                                    aria-label="已掌握"
                                  />
                                ) : (
                                  <Circle
                                    className="w-3.5 h-3.5 text-[#CBD5E1]"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="text-xs leading-snug font-medium">
                                <span className="font-mono text-[#64748B] mr-1.5 tabular-nums">
                                  {secCode}
                                </span>
                                {topic.title}
                              </span>
                            </span>
                            <span className="flex items-center gap-1 shrink-0 mt-0.5">
                              {bookmarked && (
                                <Bookmark
                                  className="w-3 h-3 fill-[#D97706] text-[#D97706]"
                                  aria-label="已收藏"
                                />
                              )}
                              {qCount > 0 && (
                                <span className="text-[10px] font-mono text-[#94A3B8] tabular-nums">
                                  {qCount}题
                                </span>
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </aside>

        {/* Right Structured Publication-Grade Knowledge Sheet (edge-to-edge on mobile to reclaim horizontal reading measure) */}
        <article className="-mx-4 sm:mx-0 bg-white border-y sm:border border-[#E2E8F0] sm:rounded-lg divide-y divide-[#E2E8F0] relative overflow-hidden">
          <div
            aria-hidden="true"
            className="h-[2px] bg-[#0284C7] transition-[width] duration-150"
            style={{ width: `${readProgressPct}%` }}
          />
          {/* Header & Actions */}
          <div className="px-4 py-5 sm:p-7 space-y-4 sm:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3.5 sm:gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] sm:text-xs text-[#64748B]">
                  <span className="font-mono text-[#1E3A8A] font-medium">
                    第{activeTopic.chapterId}章 · {activeTopic.phase}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTopic.belts.map((b) => BELT_LABEL[b]).join(' / ')}</span>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline font-mono">
                    {activeTopic.gbSection ? `绿带手册 ${activeTopic.gbSection} / ` : ''}红皮书{' '}
                    {activeTopic.bbSection}
                  </span>
                  {activeTopic.caqRef && (
                    <>
                      <span aria-hidden="true" className="hidden sm:inline">·</span>
                      <span className="hidden sm:inline">大纲：{activeTopic.caqRef}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>认知：{activeTopic.cognitive}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">约 {readMinutes} 分钟</span>
                </div>
                <h1 className="text-[19px] sm:text-2xl font-bold tracking-tight text-[#0F172A] leading-snug text-balance">
                  {activeTopic.title}
                </h1>
                <p className="text-[14px] sm:text-[15px] text-[#334155] leading-[1.7] max-w-[70ch]">
                  {activeTopic.essence}
                </p>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:flex-wrap shrink-0">
                <button
                  type="button"
                  aria-pressed={isBookmarked}
                  onClick={() => toggleTopicBookmark(activeTopic.id)}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium rounded-md border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isBookmarked
                      ? 'bg-[#FFFBEB] border-[#D97706]/40 text-[#B45309]'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#D97706] text-[#D97706]' : ''}`}
                    aria-hidden="true"
                  />
                  {isBookmarked ? '已收藏' : '收藏'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleTopicMastered(activeTopic.id)}
                  className={`px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium rounded-md border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isMastered
                      ? 'bg-[#ECFDF5] border-[#059669]/30 text-[#059669]'
                      : 'bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#1E3A8A]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {isMastered ? '已掌握' : '标记掌握'}
                </button>
                <button
                  type="button"
                  onClick={handleExportStudySheet}
                  data-testid="export-topic-md"
                  className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium rounded-md border border-[#E2E8F0] bg-white hover:border-[#94A3B8] text-[#475569] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  导出讲义
                </button>
                <button
                  type="button"
                  onClick={() => launchExam('chapter_drill', activeTopic.chapterId)}
                  className="px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  本章专项练
                </button>
              </div>
            </div>

            {/* Editorial Anchor Strip (single-line scroll on mobile) + Reading Depth Mode Switch */}
            {deepDive && (
              <div className="pt-3.5 sm:pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                <nav
                  aria-label="考点精读目录"
                  className="flex items-center gap-x-4 overflow-x-auto no-scrollbar text-xs text-[#475569] py-0.5"
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection('sec-aha')}
                    className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    核心直觉
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('sec-visual')}
                    className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    图解原理
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('sec-formulas')}
                    className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    公式与实操
                  </button>
                  {readingMode === 'deep' && (
                    <>
                      <button
                        type="button"
                        onClick={() => scrollToSection('sec-origin', 'origin')}
                        className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        来龙去脉
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection('sec-principles', 'principles')}
                        className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        核心原理
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToSection('sec-walkthrough')}
                        className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        分步演算
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToSection('sec-criteria')}
                    className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    判据与案例
                  </button>
                  {readingMode === 'deep' && (
                    <button
                      type="button"
                      onClick={() => scrollToSection('sec-connections', 'connections')}
                      className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      知识脉络
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToSection('sec-quiz')}
                    className="hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    真题检验
                  </button>
                </nav>

                <div
                  role="group"
                  aria-label="阅读深度模式"
                  className="inline-flex items-center self-start sm:self-auto p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs shrink-0"
                >
                  <button
                    type="button"
                    aria-pressed={readingMode === 'deep'}
                    onClick={() => setReadingMode('deep')}
                    className={`px-2.5 py-1 rounded-[4px] font-medium transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                      readingMode === 'deep'
                        ? 'bg-[#1E3A8A] text-white'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <BookOpen className="w-3 h-3" aria-hidden="true" />
                    精读全篇
                  </button>
                  <button
                    type="button"
                    aria-pressed={readingMode === 'compact'}
                    onClick={() => setReadingMode('compact')}
                    className={`px-2.5 py-1 rounded-[4px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      readingMode === 'compact'
                        ? 'bg-[#1E3A8A] text-white'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    考前速览
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* High-Retention Anchor: Aha Insight leads immediately before long text */}
          {deepDive && (
            <section id="sec-aha" className="px-4 py-4 sm:p-7 scroll-mt-24">
              <div
                className="p-4 sm:p-5 bg-[#F0F9FF] border border-[#BAE6FD] rounded-lg space-y-2 max-w-[72ch]"
                data-testid="topic-aha-insight"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1]">
                  <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>豁然开朗 · 核心直觉</span>
                </div>
                <div className="text-[14.5px] sm:text-[15px] font-bold text-[#0F172A] leading-snug">
                  {deepDive.ahaInsight.headline}
                </div>
                <ReadableProse text={deepDive.ahaInsight.explanation} compact />
              </div>
            </section>
          )}

          {/* Visual Intuition Diagram (Rendered for all 50 syllabus topics right up front) */}
          <section id="sec-visual" className="px-4 py-5 sm:p-7 scroll-mt-24">
            <TopicVisualDiagram topicId={activeTopic.id} />
          </section>

          {/* 01. Origin Story (Deep Mode — collapsed with teaser on mobile, expanded on desktop) */}
          {deepDive && readingMode === 'deep' && (
            <section id="sec-origin" className="px-4 py-4 sm:p-7 space-y-3 scroll-mt-24">
              <button
                type="button"
                aria-expanded={Boolean(mobileExpanded.origin)}
                onClick={() => toggleMobileSection('origin')}
                className="lg:hidden w-full text-left flex items-center justify-between gap-3 py-1 cursor-pointer"
                data-testid="mobile-toggle-origin"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">01</span>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">来龙去脉</h2>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] shrink-0">
                  {mobileExpanded.origin ? '收起' : '展开精读'}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileExpanded.origin ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <div className="hidden lg:flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">01</span>
                <h2 className="text-base font-bold text-[#0F172A]">来龙去脉</h2>
              </div>

              {!mobileExpanded.origin && (
                <p className="lg:hidden text-[13.5px] text-[#64748B] leading-relaxed line-clamp-2">
                  {buildSectionPreview(deepDive.originStory, 82)}
                </p>
              )}

              <div className={mobileExpanded.origin ? 'block' : 'hidden lg:block'}>
                <ReadableProse text={deepDive.originStory} />
              </div>
            </section>
          )}

          {/* 02. First-Principles Deep Explanation (collapsed with sub-topic preview on mobile, expanded on desktop) */}
          {deepDive && readingMode === 'deep' && (
            <section id="sec-principles" className="px-4 py-4 sm:p-7 space-y-4 sm:space-y-6 scroll-mt-24">
              <button
                type="button"
                aria-expanded={Boolean(mobileExpanded.principles)}
                onClick={() => toggleMobileSection('principles')}
                className="lg:hidden w-full text-left flex items-center justify-between gap-3 py-1 cursor-pointer"
                data-testid="mobile-toggle-principles"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">02</span>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">核心原理</h2>
                  <span className="text-xs text-[#64748B] font-mono tabular-nums">
                    {deepDive.principles.length} 节
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] shrink-0">
                  {mobileExpanded.principles ? '收起' : '展开详述'}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileExpanded.principles ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <div className="hidden lg:flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">02</span>
                <h2 className="text-base font-bold text-[#0F172A]">核心原理</h2>
              </div>

              {!mobileExpanded.principles && (
                <ul className="lg:hidden space-y-1.5 text-[13px] text-[#475569]">
                  {deepDive.principles.map((item, idx) => (
                    <li key={idx} className="flex items-baseline gap-2">
                      <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                        2.{idx + 1}
                      </span>
                      <span className="truncate">{item.heading}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div
                className={`${
                  mobileExpanded.principles ? 'block' : 'hidden lg:block'
                } space-y-5 sm:space-y-6 max-w-[70ch]`}
              >
                {deepDive.principles.map((item, idx) => (
                  <div
                    key={idx}
                    className={`space-y-2 ${idx > 0 ? 'pt-4 border-t border-[#F1F5F9]' : ''}`}
                  >
                    <h3 className="text-[14.5px] sm:text-[15px] font-semibold text-[#0F172A] flex items-baseline gap-2 leading-snug">
                      <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                        2.{idx + 1}
                      </span>
                      <span>{item.heading}</span>
                    </h3>
                    <ReadableProse text={item.body} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Formulas + Linked Lab Action + Optional Embedded Micro-Simulator */}
          <section id="sec-formulas" className="px-4 py-5 sm:p-7 bg-[#F8FAFC]/60 space-y-4 scroll-mt-24">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                <h2 className="text-xs font-semibold text-[#64748B]">核心公式与数理判据</h2>
                {activeTopic.linkedLab && (
                  <button
                    type="button"
                    onClick={() =>
                      openLab(activeTopic.linkedLab!.labId, activeTopic.linkedLab!.presetId)
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#1E3A8A] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {activeTopic.linkedLab.label}
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <FormulaBlockList
                topicId={activeTopic.id}
                fallbackFormulas={activeTopic.formulas}
              />
            </div>

            <TopicMicroSimulator topicId={activeTopic.id} />
          </section>

          {/* 03. Complete Step-by-Step Worked Walkthrough (Deep Mode — structured calculation lines) */}
          {deepDive && readingMode === 'deep' && (
            <section
              id="sec-walkthrough"
              className="px-4 py-5 sm:p-7 space-y-4 scroll-mt-24"
              data-testid="topic-worked-example"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">03</span>
                <h2 className="text-[15px] sm:text-base font-bold text-[#0F172A] leading-snug">
                  {deepDive.workedExample.title}
                </h2>
              </div>

              <div className="px-3.5 py-3 sm:p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-1.5 max-w-[72ch]">
                <div className="text-xs font-semibold text-[#475569]">演算情境</div>
                <ReadableProse text={deepDive.workedExample.scenario} compact />
              </div>

              <ol className="space-y-4 max-w-[72ch]">
                {deepDive.workedExample.steps.map((st, idx) => (
                  <li
                    key={idx}
                    className="space-y-2 pb-4 border-b border-[#F1F5F9] last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E3A8A] tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="text-[14px] sm:text-[14.5px] font-semibold text-[#0F172A] leading-snug">
                        {st.step}
                      </div>
                    </div>
                    <div className="pl-0 sm:pl-6">
                      <WorkedStepDetail text={st.detail} />
                    </div>
                  </li>
                ))}
              </ol>

              <div className="px-3.5 py-3 sm:p-4 bg-[#ECFDF5]/70 border border-[#A7F3D0]/70 rounded-md space-y-1 max-w-[72ch]">
                <div className="text-xs font-semibold text-[#065F46]">结论</div>
                <ReadableProse
                  text={deepDive.workedExample.conclusion}
                  compact
                  className="[&_p]:text-[#065F46]"
                />
              </div>
            </section>
          )}

          {/* 04. Decision Criteria / Minitab Output Table & Industrial Case Study */}
          <section id="sec-criteria" className="px-4 py-5 sm:p-7 space-y-6 scroll-mt-24">
            <div>
              <div className="flex items-baseline gap-2.5 mb-3">
                <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">04</span>
                <h2 className="text-[15px] sm:text-base font-bold text-[#0F172A]">
                  {activeTopic.decisionCriteria.caption}
                </h2>
              </div>
              <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                      {activeTopic.decisionCriteria.headers.map((h, i) => (
                        <th key={i} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {activeTopic.decisionCriteria.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#F8FAFC]/60">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-2.5 px-3 text-[#0F172A] leading-relaxed ${
                              cIdx === 0 ? 'font-medium whitespace-nowrap' : 'tabular-nums'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Real-World Industrial Case Study */}
            <div className="pt-5 border-t border-[#E2E8F0] space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xs font-semibold text-[#64748B]">
                  行业标杆案例 · {activeTopic.caseStudy.industry}
                </h3>
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                  <span className="text-[#64748B]">{activeTopic.caseStudy.metricBefore}</span>
                  <span className="text-[#94A3B8]">→</span>
                  <span className="text-[#059669] font-semibold">
                    {activeTopic.caseStudy.metricAfter}
                  </span>
                </div>
              </div>
              <div className="text-[14.5px] sm:text-[15px] font-semibold text-[#0F172A] leading-snug">
                {activeTopic.caseStudy.title}
              </div>
              <ReadableProse text={activeTopic.caseStudy.context} compact />
              {activeTopic.caseStudy.dataTable && (
                <div className="mt-3 overflow-x-auto border border-[#E2E8F0] rounded-md">
                  <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                        {activeTopic.caseStudy.dataTable.headers.map((h, i) => (
                          <th key={i} className="py-2 px-3 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {activeTopic.caseStudy.dataTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2 px-3 text-[#0F172A] whitespace-nowrap">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* 05. Upstream / Downstream DMAIC Knowledge Connections & Contrast (collapsible on mobile) */}
          {deepDive && readingMode === 'deep' && (
            <section id="sec-connections" className="px-4 py-4 sm:p-7 space-y-4 sm:space-y-5 scroll-mt-24">
              <button
                type="button"
                aria-expanded={Boolean(mobileExpanded.connections)}
                onClick={() => toggleMobileSection('connections')}
                className="lg:hidden w-full text-left flex items-center justify-between gap-3 py-1 cursor-pointer"
                data-testid="mobile-toggle-connections"
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">05</span>
                  <h2 className="text-[15px] font-bold text-[#0F172A]">知识脉络与辨析</h2>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] shrink-0">
                  {mobileExpanded.connections ? '收起' : '展开'}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileExpanded.connections ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <div className="hidden lg:flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-[#0284C7] tabular-nums">05</span>
                <h2 className="text-base font-bold text-[#0F172A]">知识脉络与辨析</h2>
              </div>

              {!mobileExpanded.connections && (
                <p className="lg:hidden text-[13px] text-[#64748B] leading-relaxed line-clamp-2">
                  {buildSectionPreview(
                    deepDive.connections.contrast ?? deepDive.connections.downstream,
                    80,
                  )}
                </p>
              )}

              <div className={`${mobileExpanded.connections ? 'block' : 'hidden lg:block'} space-y-4`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-0 md:divide-x md:divide-[#E2E8F0]">
                  <div className="md:pr-6 space-y-1.5">
                    <div className="text-xs font-semibold text-[#1E3A8A]">承上</div>
                    <ReadableProse text={deepDive.connections.upstream} compact />
                  </div>
                  <div className="md:pl-6 space-y-1.5">
                    <div className="text-xs font-semibold text-[#0284C7]">启下</div>
                    <ReadableProse text={deepDive.connections.downstream} compact />
                  </div>
                </div>
                {deepDive.connections.contrast && (
                  <div className="pt-4 border-t border-[#E2E8F0] space-y-1.5 max-w-[72ch]">
                    <div className="text-xs font-semibold text-[#475569]">易混概念辨析</div>
                    <ReadableProse text={deepDive.connections.contrast} compact />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* CAQ Exam Traps */}
          <div className="px-4 py-5 sm:p-7 bg-[#F8FAFC]/40">
            <h2 className="text-xs font-semibold text-[#64748B] mb-3">高频易错点</h2>
            <ul className="space-y-3 max-w-[72ch]">
              {activeTopic.examTraps.map((trap, idx) => (
                <li
                  key={idx}
                  className="text-[13.5px] sm:text-sm text-[#0F172A] leading-[1.72] flex items-start gap-2.5"
                >
                  <span className="font-mono text-xs text-[#D97706] font-semibold shrink-0 mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{trap}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Embedded CAQ Micro-Quiz */}
          {activeQuizQ && (
            <div id="sec-quiz" className="px-4 py-5 sm:p-7 space-y-4 scroll-mt-24" data-testid="topic-micro-quiz">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xs font-semibold text-[#1E3A8A]">随堂真题</h2>
                  <span className="text-xs text-[#64748B]">
                    {activeQuizQ.certification === 'black' ? '黑带' : '绿带'} ·{' '}
                    {activeQuizQ.type === 'multiple' ? '多选' : '单选'}
                  </span>
                </div>
                {topicQuestions.length > 1 && (
                  <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums">
                    <button
                      type="button"
                      disabled={activeQuizIdx === 0}
                      onClick={() =>
                        setQuizIdxByTopic((p) => ({
                          ...p,
                          [activeTopic.id]: Math.max(0, activeQuizIdx - 1),
                        }))
                      }
                      className="px-2 py-1 border border-[#E2E8F0] rounded text-[#475569] disabled:opacity-30 cursor-pointer"
                    >
                      上一题
                    </button>
                    <span className="text-[#64748B] px-1">
                      {activeQuizIdx + 1}/{topicQuestions.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeQuizIdx >= topicQuestions.length - 1}
                      onClick={() =>
                        setQuizIdxByTopic((p) => ({
                          ...p,
                          [activeTopic.id]: Math.min(topicQuestions.length - 1, activeQuizIdx + 1),
                        }))
                      }
                      className="px-2 py-1 border border-[#E2E8F0] rounded text-[#475569] disabled:opacity-30 cursor-pointer"
                    >
                      下一题
                    </button>
                  </div>
                )}
              </div>

              <div className="text-sm font-medium text-[#0F172A] leading-relaxed">
                {activeQuizQ.stem}
              </div>

              {activeQuizQ.dataTable && (
                <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                  <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                        {activeQuizQ.dataTable.headers.map((h, i) => (
                          <th key={i} className="py-2 px-3 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {activeQuizQ.dataTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2 px-3 text-[#0F172A] whitespace-nowrap">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeQuizQ.options.map((opt) => {
                  const isSel = activeQuizSel.includes(opt.key);
                  const isRight = activeQuizQ.correctAnswers.includes(opt.key);
                  let cls = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]';
                  if (activeQuizDone) {
                    if (isRight) cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                    else if (isSel && !isRight) cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                  } else if (isSel) {
                    cls = 'bg-[#EFF6FF] border-[#1E3A8A] text-[#1E3A8A]';
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => toggleQuizOption(opt.key)}
                      className={`text-left px-3.5 py-2.5 rounded-md border text-xs flex items-start gap-2 transition-colors cursor-pointer ${cls}`}
                    >
                      <span className="font-mono font-bold shrink-0">{opt.key}.</span>
                      <span className="leading-relaxed">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!activeQuizDone ? (
                  <button
                    type="button"
                    disabled={activeQuizSel.length === 0}
                    onClick={submitMicroQuiz}
                    className="px-4 py-2 text-xs font-semibold bg-[#1E3A8A] hover:bg-[#172E6E] text-white rounded-md disabled:opacity-40 cursor-pointer"
                  >
                    提交检验
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    {isExactAnswerMatch(activeQuizSel, activeQuizQ.correctAnswers) ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        回答正确 · 标准答案 {activeQuizQ.correctAnswers.join('')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626]">
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        回答错误 · 标准答案 {activeQuizQ.correctAnswers.join('')}（已加入错题本）
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={resetMicroQuiz}
                      className="text-xs text-[#64748B] hover:text-[#0F172A] underline cursor-pointer"
                    >
                      再练一次
                    </button>
                  </div>
                )}
              </div>

              {activeQuizDone && (
                <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-1.5">
                  <div className="text-xs font-semibold text-[#0F172A]">深度解析</div>
                  <ReadableProse text={activeQuizQ.explanation} compact />
                </div>
              )}
            </div>
          )}

          {/* Personal Topic Note (on-demand disclosure unless already written) */}
          <div className="px-4 sm:px-6 py-4">
            {!(noteExpanded || Boolean(state.topicNotes[activeTopic.id]?.trim())) ? (
              <button
                type="button"
                onClick={() => setNoteExpanded(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#1E3A8A] transition-colors cursor-pointer"
              >
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                记录个人笔记
              </button>
            ) : (
              <div className="space-y-2 motion-enter">
                <label
                  htmlFor="topic-personal-note"
                  className="text-xs font-semibold text-[#64748B] block"
                >
                  个人笔记
                </label>
                <textarea
                  id="topic-personal-note"
                  rows={2}
                  value={state.topicNotes[activeTopic.id] ?? ''}
                  onChange={(e) => updateTopicNote(activeTopic.id, e.target.value)}
                  placeholder="记下你的理解或易混点..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none resize-y"
                />
              </div>
            )}
          </div>

          {/* Prev / Next Topic Footer Stepper */}
          <div className="px-4 sm:px-6 py-4 bg-[#F8FAFC]/60 flex items-center justify-between gap-4">
            {prevTopic ? (
              <button
                type="button"
                onClick={() => openTopic(prevTopic.id)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] hover:text-[#1E3A8A] min-w-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">上一考点：{prevTopic.title}</span>
              </button>
            ) : (
              <span />
            )}
            {nextTopic ? (
              <button
                type="button"
                onClick={() => openTopic(nextTopic.id)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E3A8A] hover:text-[#0284C7] min-w-0 cursor-pointer"
              >
                <span className="truncate">下一考点：{nextTopic.title}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <span />
            )}
          </div>
        </article>
      </div>

      <FormulaSheetDrawer
        open={formulaDrawerOpen}
        onClose={() => setFormulaDrawerOpen(false)}
        onJumpTopic={openTopic}
      />
    </div>
  );
}
