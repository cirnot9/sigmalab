import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Calculator,
  CheckCircle2,
  Clock,
  Flag,
  Strikethrough,
  Table2,
  X,
  XCircle,
} from 'lucide-react';
import { QUESTION_BANK } from '../data/questions';
import { TOPIC_MAP } from '../data/syllabus';
import {
  generateExamPaper,
  gradeExamSubmission,
  isExactAnswerMatch,
  UNIFIED_CHAPTER_META,
} from '../engine/learning';
import { useLearner } from '../store/LearnerContext';
import { KatexDisplay } from './FormulaBlockList';
import { ReadableProse } from './ReadableProse';
import type { DmaicCoreAxis, ExamMode, ExamQuestion, ExamRecord } from '../types';

type ExamStage = 'select' | 'active' | 'report';
type ToolDrawerTab = 'calc' | 'z_table' | 't_table' | 'spc_table' | 'method_table' | 'formula_sheet';

const EXAM_QUICK_FORMULAS: { label: string; latex: string }[] = [
  { label: '过程能力 Cp / Cpk', latex: 'C_{pk} = \\min\\!\\left(\\frac{\\text{USL}-\\mu}{3\\sigma_w},\\;\\frac{\\mu-\\text{LSL}}{3\\sigma_w}\\right)' },
  { label: 'Gage R&R 与 ndc', latex: '\\text{ndc} = \\left\\lfloor 1.41\\frac{\\sigma_{\\text{Part}}}{\\sigma_{\\text{GRR}}}\\right\\rfloor' },
  { label: '双样本样本量估算', latex: 'n_{\\text{每组}} = 2\\left(\\frac{(Z_{\\alpha/2}+Z_\\beta)\\sigma}{\\delta}\\right)^2' },
  { label: 'X̄-R 控制限与 σ_w', latex: '\\begin{aligned}\\text{UCL}_{\\bar{X}} &= \\overline{\\overline{X}} + A_2\\bar{R} \\\\[3pt] \\hat{\\sigma}_w &= \\bar{R}/d_2\\end{aligned}' },
  { label: 'p 图与 u 图控制限', latex: '\\text{CL}_p \\pm 3\\sqrt{\\frac{\\bar{p}(1-\\bar{p})}{n_i}}' },
  { label: '利特尔法则与看板', latex: '\\text{LT} = \\frac{\\text{WIP}}{\\text{TH}}, \\quad K = \\left\\lceil\\frac{DL(1+\\alpha)}{C}\\right\\rceil' },
];

interface ActivePaper {
  mode: ExamMode;
  label: string;
  chapterId?: number;
  questions: ExamQuestion[];
  totalPoints: number;
  passingScore: number;
  timeLimitSec: number;
}

const AXIS_LABELS: Record<DmaicCoreAxis, string> = {
  Define: 'D · 界定',
  Measure: 'M · 测量',
  Analyze: 'A · 分析',
  Improve: 'I · 改进',
  Control: 'C · 控制',
};

const Z_TABLE_ROWS = [
  ['90% (α=0.10)', '1.645', '1.282', '100,000'],
  ['95% (α=0.05)', '1.960', '1.645', '50,000'],
  ['99% (α=0.01)', '2.576', '2.326', '10,000'],
  ['99.73% (±3σ)', '3.000', '2.782', '2,700'],
  ['6σ 含 1.5σ 漂移', '—', '4.500', '3.4'],
];

const T_TABLE_ROWS = [
  ['5', '2.571', '4.032', '2.015'],
  ['8', '2.306', '3.355', '1.860'],
  ['10', '2.228', '3.169', '1.812'],
  ['12', '2.179', '3.055', '1.782'],
  ['15', '2.131', '2.947', '1.753'],
  ['20', '2.086', '2.845', '1.725'],
  ['25', '2.060', '2.787', '1.708'],
  ['30', '2.042', '2.750', '1.697'],
  ['∞ (Z)', '1.960', '2.576', '1.645'],
];

const SPC_TABLE_ROWS = [
  ['2', '1.880', '0', '3.267', '1.128'],
  ['3', '1.023', '0', '2.574', '1.693'],
  ['4', '0.729', '0', '2.282', '2.059'],
  ['5', '0.577', '0', '2.114', '2.326'],
  ['6', '0.483', '0', '2.004', '2.534'],
  ['7', '0.419', '0.076', '1.924', '2.704'],
  ['8', '0.373', '0.136', '1.864', '2.847'],
  ['9', '0.337', '0.184', '1.816', '2.970'],
  ['10', '0.308', '0.223', '1.777', '3.078'],
];

const METHOD_TABLE_ROWS = [
  ['Y连续 · X2组(正态)', '双样本 t 检验 (配对用 Paired t)'],
  ['Y连续 · X2组(非正态)', 'Mann-Whitney / Wilcoxon'],
  ['Y连续 · X≥3组(正态)', 'One-Way ANOVA (方差齐性先验)'],
  ['Y连续 · X≥3组(非正态)', 'Kruskal-Wallis / Mood中位数'],
  ['Y连续 · X连续', 'Pearson 相关 + OLS 回归(查VIF/残差)'],
  ['Y离散 · X离散', '卡方检验 (χ²) / 双比率检验'],
  ['Y二元 · X连续', '二元 Logistic 回归'],
  ['SPC 计量 (n=1 / 2-8 / ≥9)', 'I-MR / X̄-R / X̄-S'],
  ['SPC 计数 (不良率/不良数)', 'p / np (变/定子组) · u / c (缺陷)'],
];

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

type CalcOp = '+' | '-' | '*' | '/';

function applyOp(a: number, b: number, op: CalcOp): number {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return b === 0 ? NaN : a / b;
  return b;
}

function formatCalcNum(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const rounded = Number(n.toPrecision(10));
  return String(rounded);
}

/** Safe zero-eval state-machine scientific calculator for CAQ CBT exam room */
function ExamCalculator() {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<CalcOp | null>(null);
  const [overwrite, setOverwrite] = useState(true);

  const inputDigit = (d: string) => {
    if (overwrite || display === 'Error') {
      setDisplay(d === '.' ? '0.' : d);
      setOverwrite(false);
    } else {
      if (d === '.' && display.includes('.')) return;
      setDisplay(display === '0' && d !== '.' ? d : display + d);
    }
  };

  const handleOperator = (nextOp: CalcOp) => {
    const cur = Number(display);
    if (!Number.isFinite(cur)) return;
    if (acc === null) {
      setAcc(cur);
    } else if (op && !overwrite) {
      const res = applyOp(acc, cur, op);
      setAcc(Number.isFinite(res) ? res : null);
      setDisplay(formatCalcNum(res));
    }
    setOp(nextOp);
    setOverwrite(true);
  };

  const handleEquals = () => {
    if (acc === null || !op) return;
    const cur = Number(display);
    const res = applyOp(acc, cur, op);
    setDisplay(formatCalcNum(res));
    setAcc(null);
    setOp(null);
    setOverwrite(true);
  };

  const handleUnary = (fn: 'sqrt' | 'sq' | 'inv' | 'neg') => {
    const cur = Number(display);
    if (!Number.isFinite(cur)) return;
    let res = cur;
    if (fn === 'sqrt') res = cur < 0 ? NaN : Math.sqrt(cur);
    if (fn === 'sq') res = cur * cur;
    if (fn === 'inv') res = cur === 0 ? NaN : 1 / cur;
    if (fn === 'neg') res = -cur;
    setDisplay(formatCalcNum(res));
    setOverwrite(true);
  };

  const handleClear = () => {
    setDisplay('0');
    setAcc(null);
    setOp(null);
    setOverwrite(true);
  };

  const handleBackspace = () => {
    if (overwrite || display === 'Error') {
      setDisplay('0');
      setOverwrite(true);
      return;
    }
    const next = display.length <= 1 ? '0' : display.slice(0, -1);
    setDisplay(next);
  };

  const opSymbol = op === '*' ? '×' : op === '/' ? '÷' : op ?? '';

  return (
    <div className="space-y-2.5" data-testid="exam-calculator">
      <div className="bg-[#0F172A] text-white rounded-md px-3 py-2.5 text-right font-mono tabular-nums">
        <div className="text-[10px] text-[#94A3B8] h-3.5">
          {acc !== null && op ? `${formatCalcNum(acc)} ${opSymbol}` : ''}
        </div>
        <div className="text-lg font-bold tracking-tight truncate" data-testid="calc-display">
          {display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
        <button
          type="button"
          onClick={() => handleUnary('sqrt')}
          className="py-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1E3A8A] font-medium cursor-pointer"
        >
          √x
        </button>
        <button
          type="button"
          onClick={() => handleUnary('sq')}
          className="py-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1E3A8A] font-medium cursor-pointer"
        >
          x²
        </button>
        <button
          type="button"
          onClick={() => handleUnary('inv')}
          className="py-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1E3A8A] font-medium cursor-pointer"
        >
          1/x
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="py-2 rounded border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] font-semibold cursor-pointer"
        >
          C
        </button>

        {['7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => inputDigit(d)}
            className="py-2 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('/')}
          className="py-2 rounded border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] font-bold cursor-pointer"
        >
          ÷
        </button>

        {['4', '5', '6'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => inputDigit(d)}
            className="py-2 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('*')}
          className="py-2 rounded border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] font-bold cursor-pointer"
        >
          ×
        </button>

        {['1', '2', '3'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => inputDigit(d)}
            className="py-2 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('-')}
          className="py-2 rounded border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] font-bold cursor-pointer"
        >
          −
        </button>

        <button
          type="button"
          onClick={() => handleUnary('neg')}
          className="py-2 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] cursor-pointer"
        >
          ±
        </button>
        <button
          type="button"
          onClick={() => inputDigit('0')}
          className="py-2 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => inputDigit('.')}
          className="py-2 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
        >
          .
        </button>
        <button
          type="button"
          onClick={() => handleOperator('+')}
          className="py-2 rounded border border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] font-bold cursor-pointer"
        >
          +
        </button>

        <button
          type="button"
          onClick={handleBackspace}
          className="col-span-2 py-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#475569] cursor-pointer"
        >
          ⌫ 退格
        </button>
        <button
          type="button"
          onClick={handleEquals}
          className="col-span-2 py-2 rounded bg-[#1E3A8A] hover:bg-[#172E6E] text-white font-bold cursor-pointer"
        >
          =
        </button>
      </div>
    </div>
  );
}

export function ExamWorkspace() {
  const {
    state,
    examLaunch,
    clearExamLaunch,
    saveExamOutcome,
    openTopic,
    openLab,
    setActiveTab,
  } = useLearner();

  const [stage, setStage] = useState<ExamStage>('select');
  const [paper, setPaper] = useState<ActivePaper | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [struck, setStruck] = useState<Record<string, string[]>>({});
  const [revealedDrill, setRevealedDrill] = useState<Record<string, boolean>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  // Collapsible in-exam tool panel (Calculator & CAQ Critical Value Tables)
  const [toolPanelOpen, setToolPanelOpen] = useState(false);
  const [toolTab, setToolTab] = useState<ToolDrawerTab>('calc');

  const [report, setReport] = useState<{
    record: ExamRecord;
    wrongIds: string[];
  } | null>(null);
  const [reportFilter, setReportFilter] = useState<'all' | 'wrong'>('all');

  const startSession = useCallback(
    (mode: ExamMode, chapterId?: number) => {
      const generated = generateExamPaper(QUESTION_BANK, mode, chapterId, {
        mistakes: state.mistakes,
        masteredTopicIds: state.masteredTopicIds,
      });
      if (generated.questions.length === 0) return;
      setPaper({
        mode,
        label: generated.label,
        chapterId,
        questions: generated.questions,
        totalPoints: generated.totalPoints,
        passingScore: generated.passingScore,
        timeLimitSec: generated.timeLimitSec,
      });
      setCurrentIdx(0);
      setAnswers({});
      setFlagged({});
      setStruck({});
      setRevealedDrill({});
      setRemainingSec(generated.timeLimitSec);
      setConfirmSubmitOpen(false);
      setToolPanelOpen(false);
      setReport(null);
      setReportFilter('all');
      setStage('active');
    },
    [state.mistakes, state.masteredTopicIds],
  );

  useEffect(() => {
    if (!examLaunch) return;
    startSession(examLaunch.mode, examLaunch.chapterId);
    clearExamLaunch();
  }, [examLaunch, startSession, clearExamLaunch]);

  const submitPaper = useCallback(() => {
    if (!paper) return;
    const durationSec = Math.max(1, paper.timeLimitSec - remainingSec);
    const graded = gradeExamSubmission({
      questions: paper.questions,
      answers,
      mode: paper.mode,
      label: paper.label,
      chapterId: paper.chapterId,
      passingScore: paper.passingScore,
      durationSec,
    });
    saveExamOutcome(graded.record, graded.wrongQuestionIds, graded.correctQuestionIds);
    setReport({ record: graded.record, wrongIds: graded.wrongQuestionIds });
    setConfirmSubmitOpen(false);
    setToolPanelOpen(false);
    setStage('report');
  }, [paper, remainingSec, answers, saveExamOutcome]);

  // Countdown timer in active exam (stable interval without per-second teardown)
  useEffect(() => {
    if (stage !== 'active' || !paper) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, paper]);

  // Auto-submit once countdown reaches zero
  useEffect(() => {
    if (stage === 'active' && paper && remainingSec === 0) {
      submitPaper();
    }
  }, [stage, paper, remainingSec, submitPaper]);

  // CBT Power-User Keyboard Shortcuts in Active Exam Room
  useEffect(() => {
    if (stage !== 'active' || !paper || confirmSubmitOpen) return;
    const activeQ = paper.questions[currentIdx];
    if (!activeQ) return;
    const isDrill = paper.mode !== 'mock_green' && paper.mode !== 'mock_black';
    const isRevealed = isDrill && Boolean(revealedDrill[activeQ.id]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'arrowleft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
        return;
      }
      if (key === 'arrowright') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1));
        return;
      }
      if (key === 'f') {
        e.preventDefault();
        setFlagged((p) => ({ ...p, [activeQ.id]: !p[activeQ.id] }));
        return;
      }
      if (key === 't') {
        e.preventDefault();
        setToolPanelOpen((v) => !v);
        return;
      }

      if (isRevealed) return;
      const optMap: Record<string, number> = {
        a: 0,
        b: 1,
        c: 2,
        d: 3,
        e: 4,
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3,
        '5': 4,
      };
      const optIdx = optMap[key];
      if (optIdx !== undefined && activeQ.options[optIdx]) {
        e.preventDefault();
        const optKey = activeQ.options[optIdx].key;
        setAnswers((prev) => {
          const cur = prev[activeQ.id] ?? [];
          if (activeQ.type === 'single') {
            return { ...prev, [activeQ.id]: [optKey] };
          }
          const exists = cur.includes(optKey);
          const next = exists ? cur.filter((k) => k !== optKey) : [...cur, optKey].sort();
          return { ...prev, [activeQ.id]: next };
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, paper, confirmSubmitOpen, currentIdx, revealedDrill]);

  const chapterCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const q of QUESTION_BANK) {
      counts[q.chapterId] = (counts[q.chapterId] ?? 0) + 1;
    }
    return counts;
  }, []);

  // ---------- Stage 1: Exam Hall Selection Screen ----------
  if (stage === 'select' || !paper) {
    const gbCount = QUESTION_BANK.filter((q) => q.certification === 'green').length;
    const bbCount = QUESTION_BANK.filter((q) => q.certification === 'black').length;
    const minitabCount = QUESTION_BANK.filter((q) => Boolean(q.dataTable)).length;
    const multiCount = QUESTION_BANK.filter((q) => q.type === 'multiple').length;
    const activeMistakes = Object.values(state.mistakes).filter((m) => m.status !== 'mastered').length;

    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* Two Full Mock Certifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h1 className="text-xl font-bold text-[#0F172A]">绿带全真模考</h1>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">题库 {gbCount} 题</span>
              </div>
              <div className="grid grid-cols-4 gap-3 pt-3 border-t border-[#E2E8F0] font-mono tabular-nums">
                <div>
                  <div className="text-xs text-[#64748B]">每卷抽题</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">85 题</div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">满分/及格</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">100 / 60</div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">限时</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">150 分钟</div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">题型配比</div>
                  <div className="text-sm font-semibold text-[#DC2626] mt-0.5">70单+15多</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => startSession('mock_green')}
              className="w-full py-2.5 px-4 bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
            >
              开始绿带模考
            </button>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold text-[#0F172A]">黑带全真模考</h2>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">题库 {bbCount} 题</span>
              </div>
              <div className="grid grid-cols-4 gap-3 pt-3 border-t border-[#E2E8F0] font-mono tabular-nums">
                <div>
                  <div className="text-xs text-[#64748B]">每卷抽题</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">100 题</div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">满分/及格</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">120 / 80</div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">限时</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-0.5">180 分钟</div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">题型配比</div>
                  <div className="text-sm font-semibold text-[#DC2626] mt-0.5">80单+20多</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => startSession('mock_black')}
              className="w-full py-2.5 px-4 bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
            >
              开始黑带模考
            </button>
          </div>
        </div>

        {/* Targeted Drills (flat hairline-divided single container) */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0]">
          <div className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">Minitab 读图专项</h3>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">{minitabCount} 题</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                专练方差分析、回归、测量系统与卡方输出表判读。
              </p>
            </div>
            <button
              type="button"
              onClick={() => startSession('minitab_drill')}
              className="text-left text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
            >
              开始练习 →
            </button>
          </div>

          <div className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">多选题专项</h3>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">{multiCount} 题</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                少选或错选均不得分，集中攻克多选失分点。
              </p>
            </div>
            <button
              type="button"
              onClick={() => startSession('multi_drill')}
              className="text-left text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
            >
              开始练习 →
            </button>
          </div>

          <div className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">薄弱考点专项</h3>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">
                  {activeMistakes > 0 ? `${activeMistakes} 道错题` : '20 题'}
                </span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                优先抽取历史错题与未掌握章节。
              </p>
            </div>
            <button
              type="button"
              onClick={() => startSession('weak_drill')}
              className="text-left text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
            >
              开始练习 →
            </button>
          </div>
        </section>

        {/* 10-Chapter Targeted Practice (clean hairline cells, zero card-in-card borders) */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-6 py-4 flex items-baseline justify-between gap-2 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#0F172A]">按章节专项练习</h2>
            <span className="text-xs font-mono text-[#64748B] tabular-nums">
              共 {QUESTION_BANK.length} 题
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0">
            {Object.entries(UNIFIED_CHAPTER_META).map(([cidStr, meta]) => {
              const cid = Number(cidStr);
              const count = chapterCounts[cid] ?? 0;
              return (
                <button
                  key={cid}
                  type="button"
                  disabled={count === 0}
                  onClick={() => startSession('chapter_drill', cid)}
                  className="px-5 py-4 text-left border-b border-r border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors disabled:opacity-40 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-[#64748B] tabular-nums">
                    <span>第{cid}章</span>
                    <span>{count} 题</span>
                  </div>
                  <div className="text-xs font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] mt-1.5 truncate">
                    {meta.title}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ---------- Stage 2: Active Exam Room ----------
  if (stage === 'active') {
    const q = paper.questions[currentIdx];
    const selected = answers[q.id] ?? [];
    const struckOpts = struck[q.id] ?? [];
    const answeredCount = paper.questions.filter((item) => (answers[item.id]?.length ?? 0) > 0).length;
    const unansweredCount = paper.questions.length - answeredCount;
    const isDrill = paper.mode !== 'mock_green' && paper.mode !== 'mock_black';
    const showDrillAnswer = isDrill && Boolean(revealedDrill[q.id]);

    const toggleOption = (optKey: string) => {
      if (showDrillAnswer) return;
      setAnswers((prev) => {
        const cur = prev[q.id] ?? [];
        if (q.type === 'single') {
          return { ...prev, [q.id]: [optKey] };
        }
        const exists = cur.includes(optKey);
        const next = exists ? cur.filter((k) => k !== optKey) : [...cur, optKey].sort();
        return { ...prev, [q.id]: next };
      });
    };

    const toggleStrike = (optKey: string) => {
      setStruck((prev) => {
        const cur = prev[q.id] ?? [];
        const exists = cur.includes(optKey);
        return {
          ...prev,
          [q.id]: exists ? cur.filter((k) => k !== optKey) : [...cur, optKey],
        };
      });
    };

    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Left Question Panel */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
            <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="font-mono font-bold text-[#1E3A8A] tabular-nums">
                  {currentIdx + 1} / {paper.questions.length}
                </span>
                <span className="text-[#CBD5E1]">|</span>
                <span className="font-medium text-[#0F172A]">
                  {q.type === 'multiple' ? '多选题（少选/多选均 0 分）' : '单选题'}
                </span>
                <span className="text-[#CBD5E1]">|</span>
                <span className="font-mono text-[#64748B] tabular-nums">
                  {q.points} 分 · 第{q.chapterId}章
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setToolTab('calc');
                    setToolPanelOpen((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border cursor-pointer ${
                    toolPanelOpen
                      ? 'bg-[#EFF6FF] border-[#0284C7] text-[#1E3A8A]'
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  计算器与统计表
                </button>
                <button
                  type="button"
                  onClick={() => setFlagged((p) => ({ ...p, [q.id]: !p[q.id] }))}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border cursor-pointer ${
                    flagged[q.id]
                      ? 'bg-[#FFFBEB] border-[#D97706] text-[#D97706]'
                      : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  {flagged[q.id] ? '已标记' : '标疑'}
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <h2 className="text-base font-semibold text-[#0F172A] leading-relaxed">{q.stem}</h2>

              {q.dataTable && (
                <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                  <div className="px-3 py-1.5 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                    {q.dataTable.caption}
                  </div>
                  <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                    <thead>
                      <tr className="bg-[#F8FAFC]/70 border-b border-[#E2E8F0] text-[#475569]">
                        {q.dataTable.headers.map((h, i) => (
                          <th key={i} className="py-2 px-3 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {q.dataTable.rows.map((row, rIdx) => (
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

              <div className="space-y-2.5" role="group" aria-label="题目选项">
                {q.options.map((opt) => {
                  const isSel = selected.includes(opt.key);
                  const isStruck = struckOpts.includes(opt.key);
                  const isCorrectOpt = q.correctAnswers.includes(opt.key);
                  let style = 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#94A3B8]';
                  if (showDrillAnswer) {
                    if (isCorrectOpt) {
                      style = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                    } else if (isSel && !isCorrectOpt) {
                      style = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                    }
                  } else if (isSel) {
                    style = 'bg-[#EFF6FF] border-[#1E3A8A] text-[#1E3A8A]';
                  } else if (isStruck) {
                    style = 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]';
                  }

                  return (
                    <div
                      key={opt.key}
                      className={`rounded-md border transition-colors flex items-stretch ${style}`}
                    >
                      <button
                        type="button"
                        aria-pressed={isSel}
                        onClick={() => toggleOption(opt.key)}
                        className="flex-1 text-left px-4 py-3 flex items-start gap-3 cursor-pointer"
                      >
                        <span className="font-mono text-xs font-bold mt-0.5 shrink-0">
                          {opt.key}.
                        </span>
                        <span
                          className={`text-sm leading-relaxed ${
                            isStruck && !showDrillAnswer ? 'line-through decoration-[#94A3B8]' : ''
                          }`}
                        >
                          {opt.text}
                        </span>
                      </button>
                      {!showDrillAnswer && (
                        <button
                          type="button"
                          title={isStruck ? '取消排除划线' : '排除该选项'}
                          aria-label={`排除选项 ${opt.key}`}
                          aria-pressed={isStruck}
                          onClick={() => toggleStrike(opt.key)}
                          className={`px-3 border-l border-[#E2E8F0]/80 flex items-center justify-center transition-colors cursor-pointer ${
                            isStruck
                              ? 'text-[#DC2626] bg-[#FEF2F2]/60'
                              : 'text-[#94A3B8] hover:text-[#475569]'
                          }`}
                        >
                          <Strikethrough className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {showDrillAnswer && (
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-semibold ${
                        isExactAnswerMatch(selected, q.correctAnswers)
                          ? 'text-[#059669]'
                          : 'text-[#DC2626]'
                      }`}
                    >
                      {isExactAnswerMatch(selected, q.correctAnswers) ? '回答正确' : '回答错误'} ·
                      标准答案：{q.correctAnswers.join('')}
                    </span>
                    <button
                      type="button"
                      onClick={() => openTopic(q.topicId)}
                      className="text-[#0284C7] hover:underline font-medium cursor-pointer"
                    >
                      溯源知识点
                    </button>
                  </div>
                  <ReadableProse text={q.explanation} compact />
                </div>
              )}
            </div>

            <div className="px-6 py-4 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 text-xs font-medium border border-[#E2E8F0] rounded-md text-[#0F172A] disabled:opacity-40 cursor-pointer"
                >
                  上一题
                </button>

                <div className="flex items-center gap-2">
                  {isDrill && !showDrillAnswer && selected.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setRevealedDrill((p) => ({ ...p, [q.id]: true }))}
                      className="px-4 py-2 text-xs font-medium border border-[#0284C7] text-[#0284C7] rounded-md hover:bg-[#F0F9FF] cursor-pointer"
                    >
                      核对本题
                    </button>
                  )}
                  {currentIdx < paper.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1))
                      }
                      className="px-4 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] cursor-pointer"
                    >
                      下一题
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="px-4 py-2 text-xs font-semibold bg-[#059669] text-white rounded-md hover:bg-[#047857] cursor-pointer"
                    >
                      交卷阅卷
                    </button>
                  )}
                </div>
              </div>
              <div className="hidden sm:flex items-center justify-between text-[11px] font-mono text-[#94A3B8] pt-1">
                <span>CBT 快捷键：A–D / 1–4 选答 · ←/→ 切题 · F 标疑 · T 工具箱</span>
              </div>
            </div>
          </div>

          {/* Right Answer Sheet, Timer & Collapsible Exam Tools */}
          <aside className="space-y-4 lg:sticky lg:top-20">
            {/* Collapsible Calculator & Statistical Reference Tables */}
            {toolPanelOpen && (
              <div
                className="bg-white border border-[#0284C7]/40 rounded-lg p-4 space-y-3 motion-drawer-right"
                data-testid="exam-tool-drawer"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
                    <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                    考场辅助工具箱
                  </div>
                  <button
                    type="button"
                    aria-label="关闭考场工具箱"
                    onClick={() => setToolPanelOpen(false)}
                    className="text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-1 p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[11px]">
                  {(
                    [
                      { id: 'calc', label: '计算器' },
                      { id: 'z_table', label: 'Z表' },
                      { id: 't_table', label: 't表' },
                      { id: 'spc_table', label: 'SPC' },
                      { id: 'method_table', label: '选型' },
                      { id: 'formula_sheet', label: '公式' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setToolTab(t.id)}
                      className={`py-1 rounded font-medium cursor-pointer ${
                        toolTab === t.id
                          ? 'bg-[#1E3A8A] text-white'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {toolTab === 'calc' && <ExamCalculator />}

                {toolTab === 'z_table' && (
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded">
                    <table className="w-full text-left text-[11px] font-mono tabular-nums">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                          <th className="py-1.5 px-2">置信/水平</th>
                          <th className="py-1.5 px-2">双侧 Z</th>
                          <th className="py-1.5 px-2">单侧 Z</th>
                          <th className="py-1.5 px-2">DPMO</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {Z_TABLE_ROWS.map((r, i) => (
                          <tr key={i}>
                            {r.map((c, j) => (
                              <td key={j} className="py-1.5 px-2 text-[#0F172A] whitespace-nowrap">
                                {c}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {toolTab === 't_table' && (
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded">
                    <table className="w-full text-left text-[11px] font-mono tabular-nums">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                          <th className="py-1.5 px-2">df</th>
                          <th className="py-1.5 px-2">双侧0.05</th>
                          <th className="py-1.5 px-2">双侧0.01</th>
                          <th className="py-1.5 px-2">单侧0.05</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {T_TABLE_ROWS.map((r, i) => (
                          <tr key={i}>
                            {r.map((c, j) => (
                              <td key={j} className="py-1.5 px-2 text-[#0F172A] whitespace-nowrap">
                                {c}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {toolTab === 'spc_table' && (
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded">
                    <table className="w-full text-left text-[11px] font-mono tabular-nums">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                          <th className="py-1.5 px-1.5">n</th>
                          <th className="py-1.5 px-1.5">A2</th>
                          <th className="py-1.5 px-1.5">D3</th>
                          <th className="py-1.5 px-1.5">D4</th>
                          <th className="py-1.5 px-1.5">d2</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {SPC_TABLE_ROWS.map((r, i) => (
                          <tr key={i}>
                            {r.map((c, j) => (
                              <td key={j} className="py-1.5 px-1.5 text-[#0F172A] whitespace-nowrap">
                                {c}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {toolTab === 'method_table' && (
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                          <th className="py-1.5 px-2">场景特征</th>
                          <th className="py-1.5 px-2">首选 CAQ 方法</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {METHOD_TABLE_ROWS.map((r, i) => (
                          <tr key={i}>
                            <td className="py-1.5 px-2 font-mono text-[#475569]">{r[0]}</td>
                            <td className="py-1.5 px-2 font-medium text-[#0F172A]">{r[1]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {toolTab === 'formula_sheet' && (
                  <div className="max-h-72 overflow-y-auto border border-[#E2E8F0] rounded divide-y divide-[#E2E8F0]">
                    {EXAM_QUICK_FORMULAS.map((f, idx) => (
                      <div key={idx} className="px-2.5 py-2 space-y-1">
                        <div className="text-[11px] font-semibold text-[#1E3A8A]">{f.label}</div>
                        <KatexDisplay latex={f.latex} compact />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-[#0F172A] tabular-nums">
                  <Clock className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
                  {formatClock(remainingSec)}
                </div>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">
                  已答 {answeredCount}/{paper.questions.length}
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1.5 max-h-64 overflow-y-auto pr-0.5">
                {paper.questions.map((item, idx) => {
                  const isCur = idx === currentIdx;
                  const isAns = (answers[item.id]?.length ?? 0) > 0;
                  const isFlg = Boolean(flagged[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`跳至第 ${idx + 1} 题`}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-8 text-xs font-mono tabular-nums rounded border transition-colors cursor-pointer ${
                        isCur
                          ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] font-semibold'
                          : isFlg
                            ? 'bg-[#FFFBEB] text-[#D97706] border-[#D97706]'
                            : isAns
                              ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]'
                              : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(true)}
                  className="w-full py-2.5 text-xs font-semibold bg-[#1E3A8A] hover:bg-[#172E6E] text-white rounded-md transition-colors cursor-pointer"
                >
                  交卷
                </button>
                <button
                  type="button"
                  onClick={() => setStage('select')}
                  className="w-full py-2 text-xs text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md cursor-pointer"
                >
                  退出
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Inline Submit Confirmation Dialog */}
        {confirmSubmitOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="确认交卷"
            className="fixed inset-0 z-50 bg-[#0F172A]/40 flex items-center justify-center p-4"
          >
            <div className="bg-white border border-[#E2E8F0] rounded-lg max-w-sm w-full p-6 space-y-4 motion-modal">
              <h3 className="text-base font-bold text-[#0F172A]">确认交卷？</h3>
              <p className="text-xs text-[#475569] leading-relaxed font-mono tabular-nums">
                已答 {answeredCount} 题 · 未答 {unansweredCount} 题
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(false)}
                  className="px-4 py-2 text-xs border border-[#E2E8F0] rounded-md text-[#475569] cursor-pointer"
                >
                  继续答题
                </button>
                <button
                  type="button"
                  onClick={submitPaper}
                  className="px-4 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-md cursor-pointer"
                >
                  确认交卷
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- Stage 3: Post-Exam Diagnostic Report ----------
  const rec = report!.record;
  const wrongSet = new Set(report!.wrongIds);
  const reviewList =
    reportFilter === 'wrong'
      ? paper.questions.filter((q) => wrongSet.has(q.id))
      : paper.questions;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      {/* Score & DMAIC Diagnostic Band */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-5">
        <div
          className={`bg-white border rounded-lg p-6 flex flex-col justify-between gap-4 motion-ceremony ${
            rec.passed ? 'border-[#A7F3D0]' : 'border-[#E2E8F0]'
          }`}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#64748B]">{rec.label}</span>
              {rec.passed && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  已达标
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold font-mono tabular-nums text-[#0F172A]">
                {rec.score}
              </span>
              <span className="text-sm font-mono text-[#64748B] tabular-nums">
                / {rec.totalPoints} 分（及格线 {rec.passingScore}）
              </span>
            </div>
            <div
              className={`text-sm font-semibold ${
                rec.passed ? 'text-[#059669]' : 'text-[#DC2626]'
              }`}
            >
              {rec.passed ? '成绩达标' : '暂未达标'} · 答对 {rec.correctCount}/{rec.totalCount}{' '}
              题 · 用时 {formatClock(rec.durationSec)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className="px-4 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-md cursor-pointer"
            >
              进入错题本复盘 ({report!.wrongIds.length})
            </button>
            <button
              type="button"
              onClick={() => setStage('select')}
              className="px-4 py-2 text-xs border border-[#E2E8F0] rounded-md text-[#0F172A] cursor-pointer"
            >
              返回考场大厅
            </button>
          </div>
        </div>

        {/* DMAIC 5-Axis Breakdown */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-3">
          <div className="text-xs font-semibold text-[#64748B]">DMAIC 五维得分拆解</div>
          <div className="space-y-2.5">
            {(Object.keys(AXIS_LABELS) as DmaicCoreAxis[]).map((axis) => {
              const stat = rec.phaseBreakdown[axis];
              const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
              return (
                <div key={axis} className="grid grid-cols-[90px_1fr_76px] items-center gap-3 text-xs">
                  <span className="font-medium text-[#0F172A]">{AXIS_LABELS[axis]}</span>
                  <div className="h-2 bg-[#F1F5F9] rounded-sm overflow-hidden">
                    <div
                      className={`h-full ${
                        stat.total === 0
                          ? 'bg-[#CBD5E1]'
                          : pct >= 70
                            ? 'bg-[#059669]'
                            : pct >= 50
                              ? 'bg-[#D97706]'
                              : 'bg-[#DC2626]'
                      }`}
                      style={{ width: `${stat.total === 0 ? 0 : pct}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums text-right text-[#475569]">
                    {stat.total > 0 ? `${stat.correct}/${stat.total} (${pct}%)` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Question-by-Question Audit */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
        <div className="px-6 py-4 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#0F172A]">逐题阅卷解析</h3>
          <div className="inline-flex p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs">
            <button
              type="button"
              onClick={() => setReportFilter('all')}
              className={`px-3 py-1 rounded-[4px] cursor-pointer ${
                reportFilter === 'all' ? 'bg-white text-[#1E3A8A] font-semibold' : 'text-[#64748B]'
              }`}
            >
              全部 ({paper.questions.length})
            </button>
            <button
              type="button"
              onClick={() => setReportFilter('wrong')}
              className={`px-3 py-1 rounded-[4px] cursor-pointer ${
                reportFilter === 'wrong'
                  ? 'bg-white text-[#DC2626] font-semibold'
                  : 'text-[#64748B]'
              }`}
            >
              仅错题 ({report!.wrongIds.length})
            </button>
          </div>
        </div>

        {reviewList.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#059669] font-medium">
            本次作答全部正确，无错题记录。
          </div>
        ) : (
          reviewList.map((q) => {
            const userAns = answers[q.id] ?? [];
            const ok = isExactAnswerMatch(userAns, q.correctAnswers);
            const topic = TOPIC_MAP[q.topicId];
            return (
              <div key={q.id} className="p-6 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="inline-flex items-center gap-2 font-mono tabular-nums">
                    {ok ? (
                      <CheckCircle2 className="w-4 h-4 text-[#059669]" aria-label="正确" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#DC2626]" aria-label="错误" />
                    )}
                    <span className={ok ? 'text-[#059669] font-semibold' : 'text-[#DC2626] font-semibold'}>
                      {ok ? `+${q.points}分` : '0分'}
                    </span>
                    <span className="text-[#64748B]">
                      你的作答：{userAns.length > 0 ? userAns.join('') : '未答'} · 正确答案：
                      <strong className="text-[#0F172A]">{q.correctAnswers.join('')}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {topic && (
                      <button
                        type="button"
                        onClick={() => openTopic(q.topicId)}
                        className="inline-flex items-center gap-1 text-[#0284C7] hover:underline cursor-pointer"
                      >
                        {topic.title}
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {q.linkedLabId && (
                      <button
                        type="button"
                        onClick={() => openLab(q.linkedLabId!)}
                        className="text-[#1E3A8A] hover:underline cursor-pointer"
                      >
                        实验室验证
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-sm font-medium text-[#0F172A]">{q.stem}</div>
                {q.dataTable && (
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                    <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                          {q.dataTable.headers.map((h, i) => (
                            <th key={i} className="py-2 px-3 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {q.dataTable.rows.map((row, rIdx) => (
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
                <div className="bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
                  <ReadableProse text={q.explanation} compact />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
