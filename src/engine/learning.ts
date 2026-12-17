import type {
  BeltLevel,
  CatalogView,
  ChapterProjection,
  DmaicCoreAxis,
  ExamCertification,
  ExamMode,
  ExamQuestion,
  ExamRecord,
  FormulaBlock,
  KnowledgeUnit,
  LabId,
  LearnerState,
  MistakeEntry,
  TopicDeepDive,
} from '../types';

export const STATE_SCHEMA_VERSION = 1;

/**
 * Formats a Date into local YYYY-MM-DD (avoids UTC off-by-one shifts in UTC+8 timezones).
 */
export function formatLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const UNIFIED_CHAPTER_META: Record<number, { title: string; weight: string }> = {
  1: { title: '六西格玛管理概论', weight: '5%–10%' },
  2: { title: '过程管理与绩效度量', weight: '基础核心' },
  3: { title: '六西格玛项目管理', weight: '5%–8%' },
  4: { title: '界定阶段（Define）', weight: '绿15% · 黑10%' },
  5: { title: '测量阶段（Measure）', weight: '绿20% · 黑15%' },
  6: { title: '分析阶段（Analyze）', weight: '绿20% · 黑20%' },
  7: { title: '改进阶段（Improve）', weight: '绿25% · 黑20%' },
  8: { title: '控制阶段（Control）', weight: '绿20% · 黑12%' },
  9: { title: '六西格玛设计（DFSS）', weight: '黑带15%–20%' },
  10: { title: '精益企业与高级工具', weight: '融合考核' },
};

export const GB_HANDBOOK_META: Record<number, { title: string; weight: string }> = {
  1: { title: '六西格玛管理概论', weight: '概论' },
  2: { title: '六西格玛项目管理', weight: '项目管理' },
  3: { title: '项目界定（Define）', weight: '15%' },
  4: { title: '测量（Measure）', weight: '20%' },
  5: { title: '分析（Analyze）', weight: '20%' },
  6: { title: '改进（Improve）', weight: '25%' },
  7: { title: '控制（Control）', weight: '20%' },
  8: { title: '六西格玛设计（DFSS）简介', weight: '拓展' },
};

export const BB_REDBOOK_META: Record<number, { title: string; weight: string }> = {
  1: { title: '第1篇 · 六西格玛管理概论', weight: '总论' },
  2: { title: '第1篇 · 六西格玛与过程管理', weight: '总论' },
  3: { title: '第1篇 · 六西格玛项目管理', weight: '总论' },
  4: { title: '第2篇 · 界定阶段（Define）', weight: 'DMAIC' },
  5: { title: '第2篇 · 测量阶段（Measure）', weight: 'DMAIC' },
  6: { title: '第2篇 · 分析阶段（Analyze）', weight: 'DMAIC' },
  7: { title: '第2篇 · 改进阶段（Improve）', weight: 'DMAIC' },
  8: { title: '第2篇 · 控制阶段（Control）', weight: 'DMAIC' },
  9: { title: '第3篇 · 六西格玛设计（DFSS）', weight: '15%–20%' },
  10: { title: '第3篇 · 精益企业与高级工具', weight: '精益拓展' },
};

/**
 * Dynamically projects the single-source atomic knowledge units into
 * Unified 10-Chapter CAQ Syllabus, 8-Chapter Green Belt Handbook,
 * or 10-Chapter Black Belt Red Book without duplicating content.
 */
export function projectCatalog(
  units: KnowledgeUnit[],
  view: CatalogView,
  beltFilter: BeltLevel | 'all',
  masteredIds: string[],
  searchQuery = '',
): ChapterProjection[] {
  const masteredSet = new Set(masteredIds);
  const q = searchQuery.trim().toLowerCase();

  const filtered = units.filter((u) => {
    if (view === 'gb_handbook' && u.gbChapterId === undefined) return false;
    if (beltFilter !== 'all' && !u.belts.includes(beltFilter)) return false;
    if (!q) return true;
    return (
      u.title.toLowerCase().includes(q) ||
      u.essence.toLowerCase().includes(q) ||
      u.chapterTitle.toLowerCase().includes(q) ||
      u.formulas.some((f) => f.toLowerCase().includes(q)) ||
      (u.gbSection && u.gbSection.includes(q)) ||
      u.bbSection.includes(q)
    );
  });

  const meta =
    view === 'gb_handbook'
      ? GB_HANDBOOK_META
      : view === 'bb_redbook'
        ? BB_REDBOOK_META
        : UNIFIED_CHAPTER_META;

  const chapterIds = Object.keys(meta)
    .map(Number)
    .sort((a, b) => a - b);

  const projections: ChapterProjection[] = [];
  for (const cid of chapterIds) {
    const topics = filtered
      .filter((u) => {
        if (view === 'gb_handbook') return u.gbChapterId === cid;
        if (view === 'bb_redbook') return u.bbChapterId === cid;
        return u.chapterId === cid;
      })
      .sort((a, b) => {
        const sa = view === 'gb_handbook' ? (a.gbSection ?? '99') : a.bbSection;
        const sb = view === 'gb_handbook' ? (b.gbSection ?? '99') : b.bbSection;
        return sa.localeCompare(sb, undefined, { numeric: true });
      });
    if (topics.length === 0) continue;
    const masteredCount = topics.filter((t) => masteredSet.has(t.id)).length;
    projections.push({
      id: cid,
      code: `第${cid}章`,
      title: meta[cid].title,
      weightLabel: meta[cid].weight,
      topics,
      masteredCount,
    });
  }
  return projections;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Stratified random sampling across chapters so every generated mock paper
 * spans all syllabus chapters proportionally while delivering fresh combinations.
 */
function sampleStratifiedByChapter(pool: ExamQuestion[], count: number): ExamQuestion[] {
  if (pool.length <= count) return shuffleArray(pool);
  const byChapter = new Map<number, ExamQuestion[]>();
  for (const q of pool) {
    const bucket = byChapter.get(q.chapterId) ?? [];
    bucket.push(q);
    byChapter.set(q.chapterId, bucket);
  }
  const buckets = Array.from(byChapter.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, list]) => shuffleArray(list));

  const picked: ExamQuestion[] = [];
  const leftovers: ExamQuestion[] = [];

  // Proportional Hamilton allocation per chapter bucket
  const total = pool.length;
  const allocations = buckets.map((b, idx) => {
    const ideal = (b.length / total) * count;
    const base = Math.min(b.length, Math.floor(ideal));
    return { idx, take: base, rem: ideal - base, max: b.length };
  });

  let allocated = allocations.reduce((s, a) => s + a.take, 0);
  const byRem = [...allocations].sort((a, b) => b.rem - a.rem);
  for (const a of byRem) {
    if (allocated >= count) break;
    if (a.take < a.max) {
      a.take += 1;
      allocated += 1;
    }
  }

  for (const a of allocations) {
    const bucket = buckets[a.idx];
    picked.push(...bucket.slice(0, a.take));
    leftovers.push(...bucket.slice(a.take));
  }

  if (picked.length < count && leftovers.length > 0) {
    picked.push(...shuffleArray(leftovers).slice(0, count - picked.length));
  }

  return shuffleArray(picked);
}

/**
 * Generates an exam paper calibrated to official CAQ rules:
 * - Green Belt full mock: 70 single (1 pt) + 15 multiple (2 pts) = 85 Qs / 100 pts, 60 passing, 150 min
 * - Black Belt full mock: 80 single (1 pt) + 20 multiple (2 pts) = 100 Qs / 120 pts, 80 passing, 180 min
 * - Small fixture banks gracefully fall back to Hamilton apportionment for deterministic exact totals.
 */
export function generateExamPaper(
  bank: ExamQuestion[],
  mode: ExamMode,
  chapterId?: number,
  context?: {
    mistakes?: Record<string, MistakeEntry>;
    masteredTopicIds?: string[];
  },
): {
  questions: ExamQuestion[];
  totalPoints: number;
  passingScore: number;
  timeLimitSec: number;
  label: string;
} {
  if (mode === 'chapter_drill' && chapterId !== undefined) {
    const allMatched = bank.filter((q) => q.chapterId === chapterId);
    const matched = allMatched.length > 25 ? shuffleArray(allMatched).slice(0, 25) : shuffleArray(allMatched);
    const totalPoints = matched.reduce((acc, q) => acc + q.points, 0);
    return {
      questions: matched,
      totalPoints,
      passingScore: Math.ceil(totalPoints * 0.6),
      timeLimitSec: Math.max(600, matched.length * 120),
      label: `第${chapterId}章专项 · ${UNIFIED_CHAPTER_META[chapterId]?.title ?? ''}`,
    };
  }

  if (mode === 'minitab_drill') {
    const allMatched = bank.filter((q) => Boolean(q.dataTable));
    const matched = allMatched.length > 20 ? shuffleArray(allMatched).slice(0, 20) : shuffleArray(allMatched);
    const totalPoints = matched.reduce((acc, q) => acc + q.points, 0);
    return {
      questions: matched,
      totalPoints,
      passingScore: Math.ceil(totalPoints * 0.65),
      timeLimitSec: Math.max(900, matched.length * 150),
      label: 'Minitab 读图专项',
    };
  }

  if (mode === 'multi_drill') {
    const allMatched = bank.filter((q) => q.type === 'multiple');
    const matched = allMatched.length > 25 ? shuffleArray(allMatched).slice(0, 25) : shuffleArray(allMatched);
    const totalPoints = matched.reduce((acc, q) => acc + q.points, 0);
    return {
      questions: matched,
      totalPoints,
      passingScore: Math.ceil(totalPoints * 0.65),
      timeLimitSec: Math.max(900, matched.length * 150),
      label: '多选题专项',
    };
  }

  if (mode === 'weak_drill') {
    const mistakes = context?.mistakes ?? {};
    const masteredSet = new Set(context?.masteredTopicIds ?? []);
    const scored = bank.map((q) => {
      const m = mistakes[q.id];
      let weight = 0;
      if (m && m.status !== 'mastered') weight += 10 + m.wrongCount * 3;
      if (!masteredSet.has(q.topicId)) weight += 4;
      if (q.dataTable) weight += 2;
      if (q.type === 'multiple') weight += 1;
      return { q, weight, tie: Math.random() };
    });
    scored.sort((a, b) => (b.weight !== a.weight ? b.weight - a.weight : b.tie - a.tie));
    const selected = scored.slice(0, Math.min(20, scored.length)).map((s) => s.q);
    const totalPoints = selected.reduce((acc, q) => acc + q.points, 0);
    return {
      questions: selected,
      totalPoints,
      passingScore: Math.ceil(totalPoints * 0.65),
      timeLimitSec: Math.max(1200, selected.length * 140),
      label: '薄弱考点专项',
    };
  }

  const cert: ExamCertification = mode === 'mock_black' ? 'black' : 'green';
  const targetTotal = cert === 'black' ? 120 : 100;
  const passingScore = cert === 'black' ? 80 : 60;
  const timeLimitSec = cert === 'black' ? 180 * 60 : 150 * 60;
  const label = cert === 'black' ? '中质协六西格玛黑带全真模考' : '中质协六西格玛绿带全真模考';

  const filtered = bank.filter((q) => q.certification === cert);
  const singles = filtered.filter((q) => q.type === 'single');
  const multiples = filtered.filter((q) => q.type === 'multiple');

  // Authentic full CAQ stratified paper assembly when full pool is available:
  // GB: 70 single (1 pt) + 15 multiple (2 pts) = 85 Qs / 100 pts (70% / 30% exact CAQ ratio)
  // BB: 80 single (1 pt) + 20 multiple (2 pts) = 100 Qs / 120 pts (authentic CAQ 120-pt exam)
  const targetSingle = cert === 'black' ? 80 : 70;
  const targetMultiple = cert === 'black' ? 20 : 15;
  if (singles.length >= targetSingle && multiples.length >= targetMultiple) {
    const pickedSingles = sampleStratifiedByChapter(singles, targetSingle).map((q) => ({
      ...q,
      points: 1,
    }));
    const pickedMultiples = sampleStratifiedByChapter(multiples, targetMultiple).map((q) => ({
      ...q,
      points: 2,
    }));
    const questions = [...pickedSingles, ...pickedMultiples];
    return {
      questions,
      totalPoints: targetTotal,
      passingScore,
      timeLimitSec,
      label,
    };
  }

  // Fallback for compact fixture banks (e.g., unit tests): Hamilton exact apportionment
  const ordered = [...singles, ...multiples];
  const rawTotal = ordered.reduce((acc, q) => acc + q.points, 0);
  if (rawTotal === targetTotal || ordered.length === 0) {
    return {
      questions: ordered,
      totalPoints: rawTotal,
      passingScore,
      timeLimitSec,
      label,
    };
  }

  const scale = targetTotal / rawTotal;
  const items = ordered.map((q, idx) => {
    const ideal = Math.max(1, q.points * scale);
    const floorPts = Math.max(1, Math.floor(ideal));
    return { q, idx, pts: floorPts, rem: ideal - floorPts };
  });

  let currentSum = items.reduce((acc, it) => acc + it.pts, 0);
  if (currentSum < targetTotal) {
    const byRemDesc = [...items].sort((a, b) => {
      if (Math.abs(b.rem - a.rem) > 1e-9) return b.rem - a.rem;
      if (a.q.type !== b.q.type) return a.q.type === 'multiple' ? -1 : 1;
      return a.idx - b.idx;
    });
    let cursor = 0;
    while (currentSum < targetTotal && byRemDesc.length > 0) {
      byRemDesc[cursor % byRemDesc.length].pts += 1;
      currentSum += 1;
      cursor += 1;
    }
  } else if (currentSum > targetTotal) {
    const reducible = items
      .filter((it) => it.pts > 1)
      .sort((a, b) => {
        if (Math.abs(a.rem - b.rem) > 1e-9) return a.rem - b.rem;
        if (a.q.type !== b.q.type) return a.q.type === 'single' ? -1 : 1;
        return a.idx - b.idx;
      });
    let cursor = 0;
    let safety = 0;
    while (currentSum > targetTotal && reducible.length > 0 && safety < 1000) {
      const target = reducible[cursor % reducible.length];
      if (target.pts > 1) {
        target.pts -= 1;
        currentSum -= 1;
      }
      cursor += 1;
      safety += 1;
    }
  }

  const scaled = items.map((it) => ({ ...it.q, points: it.pts }));

  return {
    questions: scaled,
    totalPoints: scaled.reduce((acc, q) => acc + q.points, 0),
    passingScore,
    timeLimitSec,
    label,
  };
}

/**
 * Exact-match CAQ answer comparison:
 * For multiple-choice questions, partial selection or extra selection earns ZERO points.
 */
export function isExactAnswerMatch(selected: string[] | undefined, correct: string[]): boolean {
  if (!selected || selected.length !== correct.length) return false;
  const sSorted = [...new Set(selected)].sort();
  const cSorted = [...new Set(correct)].sort();
  if (sSorted.length !== cSorted.length) return false;
  return sSorted.every((val, idx) => val === cSorted[idx]);
}

function mapPhaseToCoreAxis(phase: ExamQuestion['phase']): DmaicCoreAxis {
  if (phase === 'Define' || phase === 'Foundation') return 'Define';
  if (phase === 'Measure') return 'Measure';
  if (phase === 'Analyze') return 'Analyze';
  if (phase === 'Improve' || phase === 'DFSS') return 'Improve';
  return 'Control';
}

export function gradeExamSubmission(params: {
  questions: ExamQuestion[];
  answers: Record<string, string[]>;
  mode: ExamRecord['mode'];
  label: string;
  chapterId?: number;
  passingScore: number;
  durationSec: number;
  nowIso?: string;
}): {
  record: ExamRecord;
  wrongQuestionIds: string[];
  correctQuestionIds: string[];
} {
  const breakdown: Record<DmaicCoreAxis, { correct: number; total: number }> = {
    Define: { correct: 0, total: 0 },
    Measure: { correct: 0, total: 0 },
    Analyze: { correct: 0, total: 0 },
    Improve: { correct: 0, total: 0 },
    Control: { correct: 0, total: 0 },
  };

  let score = 0;
  let totalPoints = 0;
  let correctCount = 0;
  const wrongQuestionIds: string[] = [];
  const correctQuestionIds: string[] = [];

  for (const q of params.questions) {
    totalPoints += q.points;
    const axis = mapPhaseToCoreAxis(q.phase);
    breakdown[axis].total += 1;

    if (isExactAnswerMatch(params.answers[q.id], q.correctAnswers)) {
      score += q.points;
      correctCount += 1;
      breakdown[axis].correct += 1;
      correctQuestionIds.push(q.id);
    } else {
      wrongQuestionIds.push(q.id);
    }
  }

  const timestamp = params.nowIso ?? new Date().toISOString();
  const record: ExamRecord = {
    id: `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    mode: params.mode,
    label: params.label,
    chapterId: params.chapterId,
    timestamp,
    score,
    totalPoints,
    passingScore: params.passingScore,
    passed: score >= params.passingScore,
    correctCount,
    totalCount: params.questions.length,
    durationSec: params.durationSec,
    phaseBreakdown: breakdown,
  };

  return { record, wrongQuestionIds, correctQuestionIds };
}

/**
 * Deterministic 3-state Mistake Mastery State Machine:
 * - Wrong answer: status -> 'active', wrongCount += 1, consecutiveCorrect = 0
 * - 1st correct redo: status -> 'reviewing', consecutiveCorrect = 1
 * - 2nd consecutive correct redo: status -> 'mastered', consecutiveCorrect = 2
 * - Wrong while mastered: immediately regresses to 'active'
 */
export function applyMistakeAttempt(
  existing: MistakeEntry | undefined,
  questionId: string,
  isCorrect: boolean,
  nowIso = new Date().toISOString(),
): MistakeEntry | undefined {
  if (!existing && isCorrect) {
    return undefined; // Never add a question answered right on first encounter
  }

  if (!isCorrect) {
    return {
      questionId,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      consecutiveCorrect: 0,
      status: 'active',
      firstWrongAt: existing?.firstWrongAt ?? nowIso,
      lastReviewedAt: nowIso,
      note: existing?.note ?? '',
    };
  }

  // Existing mistake answered correctly during redo
  const nextConsecutive = (existing!.consecutiveCorrect ?? 0) + 1;
  const nextStatus = nextConsecutive >= 2 ? 'mastered' : 'reviewing';
  return {
    ...existing!,
    consecutiveCorrect: nextConsecutive,
    status: nextStatus,
    lastReviewedAt: nowIso,
  };
}

/**
 * Priority score for mistake queue ordering:
 * Higher score = higher urgency (wrong frequency + staleness - recent consecutive passes).
 */
export function computeMistakePriority(entry: MistakeEntry, nowMs = Date.now()): number {
  if (entry.status === 'mastered') return -100;
  const lastMs = Date.parse(entry.lastReviewedAt);
  const daysSince = Number.isFinite(lastMs) ? Math.max(0, (nowMs - lastMs) / 86_400_000) : 0;
  const staleBonus = daysSince >= 2 ? 2 : 0;
  return entry.wrongCount * 3 + staleBonus - entry.consecutiveCorrect * 2;
}

export function getPrioritizedMistakes(
  mistakes: Record<string, MistakeEntry>,
  nowMs = Date.now(),
): MistakeEntry[] {
  return Object.values(mistakes).sort((a, b) => {
    const pa = computeMistakePriority(a, nowMs);
    const pb = computeMistakePriority(b, nowMs);
    if (pb !== pa) return pb - pa;
    return b.wrongCount - a.wrongCount;
  });
}

/**
 * Computes 5-axis DMAIC competency radar (0..100) combining
 * syllabus topic mastery (50%) and exam accuracy (50%, or 100% topic if no exam yet).
 */
export function computeDmaicRadar(
  units: KnowledgeUnit[],
  masteredTopicIds: string[],
  examHistory: ExamRecord[],
): Record<DmaicCoreAxis, number> {
  const axes: DmaicCoreAxis[] = ['Define', 'Measure', 'Analyze', 'Improve', 'Control'];
  const masteredSet = new Set(masteredTopicIds);

  const result = {} as Record<DmaicCoreAxis, number>;

  for (const axis of axes) {
    const axisTopics = units.filter((u) => mapPhaseToCoreAxis(u.phase) === axis);
    const topicRatio =
      axisTopics.length > 0
        ? axisTopics.filter((u) => masteredSet.has(u.id)).length / axisTopics.length
        : 0;

    let examCorrect = 0;
    let examTotal = 0;
    for (const rec of examHistory) {
      const b = rec.phaseBreakdown[axis];
      if (b) {
        examCorrect += b.correct;
        examTotal += b.total;
      }
    }

    if (examTotal > 0) {
      const examRatio = examCorrect / examTotal;
      result[axis] = Math.round((topicRatio * 0.5 + examRatio * 0.5) * 100);
    } else {
      result[axis] = Math.round(topicRatio * 100);
    }
  }

  return result;
}

export interface ReadinessReport {
  overallPct: number;
  syllabusPct: number;
  examAccuracyPct: number;
  mistakeClearancePct: number;
  labCoveragePct: number;
  tierLabel: string;
}

/**
 * Transparent, deterministic CAQ exam readiness index (0..100%)
 * strictly computed from real persisted user progress (zero mock metrics).
 */
export function computeReadinessIndex(
  units: KnowledgeUnit[],
  state: LearnerState,
): ReadinessReport {
  const totalTopics = Math.max(units.length, 1);
  const syllabusPct = Math.round((state.masteredTopicIds.length / totalTopics) * 100);

  let examCorrect = 0;
  let examTotal = 0;
  for (const rec of state.examHistory) {
    examCorrect += rec.correctCount;
    examTotal += rec.totalCount;
  }
  const examAccuracyPct = examTotal > 0 ? Math.round((examCorrect / examTotal) * 100) : 0;

  const allMistakes = Object.values(state.mistakes);
  const masteredMistakes = allMistakes.filter((m) => m.status === 'mastered').length;
  const mistakeClearancePct =
    allMistakes.length > 0
      ? Math.round((masteredMistakes / allMistakes.length) * 100)
      : examTotal > 0
        ? 100
        : 0;

  const labCoveragePct = Math.round((Math.min(7, state.completedLabIds.length) / 7) * 100);

  const overallPct = Math.round(
    syllabusPct * 0.4 + examAccuracyPct * 0.35 + mistakeClearancePct * 0.15 + labCoveragePct * 0.1,
  );

  let tierLabel = '起步阶段';
  if (overallPct >= 80) tierLabel = '具备取证水平';
  else if (overallPct >= 60) tierLabel = '冲刺巩固期';
  else if (overallPct >= 30) tierLabel = '系统构建期';

  return {
    overallPct,
    syllabusPct,
    examAccuracyPct,
    mistakeClearancePct,
    labCoveragePct,
    tierLabel,
  };
}

export function exportMistakesMarkdown(
  mistakes: MistakeEntry[],
  questionMap: Record<string, ExamQuestion>,
  topicMap: Record<string, KnowledgeUnit>,
): string {
  const lines: string[] = [
    '# SigmaLab 中质协（CAQ）智能错题复盘清单',
    '',
    `导出日期：${formatLocalDateKey()} · 共收录 ${mistakes.length} 题`,
    '',
  ];

  mistakes.forEach((m, idx) => {
    const q = questionMap[m.questionId];
    if (!q) return;
    const topic = topicMap[q.topicId];
    lines.push(
      `## ${idx + 1}. [${q.certification === 'black' ? '黑带' : '绿带'} · 第${q.chapterId}章 · ${q.type === 'multiple' ? '多选' : '单选'}]`,
    );
    lines.push(`- **状态**：${m.status === 'mastered' ? '已掌握' : m.status === 'reviewing' ? '巩固中' : '待攻克'}（累计错 ${m.wrongCount} 次，连对 ${m.consecutiveCorrect}/2）`);
    if (topic) lines.push(`- **关联考点**：${topic.title}`);
    lines.push(`- **题干**：${q.stem}`);
    q.options.forEach((o) => lines.push(`  - ${o.key}. ${o.text}`));
    lines.push(`- **正确答案**：${q.correctAnswers.join('')}`);
    lines.push(`- **解析**：${q.explanation}`);
    if (m.note.trim()) lines.push(`- **个人错因笔记**：${m.note.trim()}`);
    lines.push('');
  });

  return lines.join('\n');
}

/**
 * Exports a single CAQ syllabus topic as a publication-grade Markdown study sheet,
 * preserving standalone `$$ ... $$` LaTeX display math blocks for clean rendering.
 */
export function exportTopicMarkdown(
  topic: KnowledgeUnit,
  deepDive: TopicDeepDive | undefined,
  formulaBlocks: FormulaBlock[] | undefined,
  personalNote = '',
): string {
  const lines: string[] = [
    `# ${topic.title}`,
    '',
    `> 第${topic.chapterId}章 · ${topic.phase} · 红皮书 ${topic.bbSection}${
      topic.gbSection ? ` · 绿带手册 ${topic.gbSection}` : ''
    }${topic.caqRef ? ` · 大纲：${topic.caqRef}` : ''} · 认知要求：${topic.cognitive}`,
    '',
    '## 核心精要',
    '',
    topic.essence,
    '',
  ];

  if (deepDive) {
    lines.push('## 01 · 来龙去脉', '', deepDive.originStory, '');
    lines.push('## 02 · 核心原理', '');
    deepDive.principles.forEach((p, idx) => {
      lines.push(`### 2.${idx + 1} ${p.heading}`, '', p.body, '');
    });
    lines.push(
      '### 豁然开朗 · 核心直觉',
      '',
      `**${deepDive.ahaInsight.headline}**`,
      '',
      deepDive.ahaInsight.explanation,
      '',
    );
  }

  lines.push('## 核心公式与数理判据', '');
  if (formulaBlocks && formulaBlocks.length > 0) {
    formulaBlocks.forEach((block, idx) => {
      lines.push(`### (${idx + 1}) ${block.label}`, '');
      if (block.latex) {
        lines.push('$$', block.latex, '$$', '');
      }
      if (block.steps && block.steps.length > 0) {
        lines.push(block.steps.map((s, sIdx) => `${sIdx + 1}. ${s}`).join('\n'), '');
      }
      if (block.note) {
        lines.push(`*说明：${block.note}*`, '');
      }
    });
  } else {
    topic.formulas.forEach((f) => lines.push(`- ${f}`));
    lines.push('');
  }

  if (deepDive) {
    lines.push(`## 03 · ${deepDive.workedExample.title}`, '');
    lines.push(`**演算情境**：${deepDive.workedExample.scenario}`, '');
    deepDive.workedExample.steps.forEach((st, idx) => {
      lines.push(`${idx + 1}. **${st.step}**：${st.detail}`);
    });
    lines.push('', `**结论**：${deepDive.workedExample.conclusion}`, '');
  }

  lines.push(`## 04 · ${topic.decisionCriteria.caption}`, '');
  lines.push(`| ${topic.decisionCriteria.headers.join(' | ')} |`);
  lines.push(`| ${topic.decisionCriteria.headers.map(() => '---').join(' | ')} |`);
  topic.decisionCriteria.rows.forEach((row) => {
    lines.push(`| ${row.join(' | ')} |`);
  });
  lines.push('');

  lines.push(
    `## 行业标杆案例 · ${topic.caseStudy.industry}`,
    '',
    `**${topic.caseStudy.title}**（${topic.caseStudy.metricBefore} → ${topic.caseStudy.metricAfter}）`,
    '',
    topic.caseStudy.context,
    '',
  );

  if (deepDive) {
    lines.push('## 05 · 知识脉络与辨析', '');
    lines.push(`- **承上**：${deepDive.connections.upstream}`);
    lines.push(`- **启下**：${deepDive.connections.downstream}`);
    if (deepDive.connections.contrast) {
      lines.push(`- **易混概念辨析**：${deepDive.connections.contrast}`);
    }
    lines.push('');
  }

  lines.push('## 高频易错点', '');
  topic.examTraps.forEach((trap, idx) => {
    lines.push(`${idx + 1}. ${trap}`);
  });
  lines.push('');

  if (personalNote.trim()) {
    lines.push('## 个人学习笔记', '', personalNote.trim(), '');
  }

  lines.push('---', `导出自 SigmaLab · ${formatLocalDateKey()}`);
  return lines.join('\n');
}

export interface StudyActionPrescription {
  headline: string;
  detail: string;
  actionLabel: string;
  kind: 'exam' | 'topic' | 'lab';
  targetExamMode?: ExamMode;
  targetTopicId?: string;
  targetLabId?: LabId;
}

const AXIS_ZH: Record<DmaicCoreAxis, string> = {
  Define: '界定（Define）',
  Measure: '测量（Measure）',
  Analyze: '分析（Analyze）',
  Improve: '改进（Improve）',
  Control: '控制（Control）',
};

/**
 * Deterministic precision study prescription based on active mistakes,
 * weakest DMAIC radar axis, lab coverage, and exam history.
 */
export function computeNextStudyAction(
  units: KnowledgeUnit[],
  state: LearnerState,
  radar: Record<DmaicCoreAxis, number>,
): StudyActionPrescription {
  const activeMistakes = Object.values(state.mistakes).filter((m) => m.status !== 'mastered');
  if (activeMistakes.length >= 3) {
    return {
      headline: `优先清零 ${activeMistakes.length} 道待攻克错题`,
      detail: '错题集中复练能以最短时间堵住失分漏洞，连对 2 次即转入已掌握。',
      actionLabel: '开始薄弱考点专项',
      kind: 'exam',
      targetExamMode: 'weak_drill',
    };
  }

  const masteredSet = new Set(state.masteredTopicIds);
  const axes: DmaicCoreAxis[] = ['Define', 'Measure', 'Analyze', 'Improve', 'Control'];
  const weakestAxis = [...axes].sort((a, b) => radar[a] - radar[b])[0];
  const unmasteredInWeakest = units.find(
    (u) => mapPhaseToCoreAxis(u.phase) === weakestAxis && !masteredSet.has(u.id),
  );

  if (unmasteredInWeakest && state.masteredTopicIds.length < Math.ceil(units.length * 0.6)) {
    return {
      headline: `补强最弱维度：${AXIS_ZH[weakestAxis]}（${radar[weakestAxis]}%）`,
      detail: `建议先精读《${unmasteredInWeakest.title}》，再完成随堂真题检验。`,
      actionLabel: '直达该考点',
      kind: 'topic',
      targetTopicId: unmasteredInWeakest.id,
    };
  }

  const nextLab = VALID_LAB_IDS.find((id) => !state.completedLabIds.includes(id));
  if (state.examHistory.length === 0) {
    return {
      headline: '完成首次全真模考建立基线成绩',
      detail: '按中质协真实题型配比检测当前得分率与各阶段耗时。',
      actionLabel: state.selectedBelt === 'black' ? '启动黑带全真模考' : '启动绿带全真模考',
      kind: 'exam',
      targetExamMode: state.selectedBelt === 'black' ? 'mock_black' : 'mock_green',
    };
  }

  if (nextLab && state.completedLabIds.length < 4) {
    return {
      headline: `实操尚未体验的统计实验室（已完成 ${state.completedLabIds.length}/7）`,
      detail: '通过交互参数推演加深对 Minitab 关键统计量与图形判读的直觉。',
      actionLabel: '进入实验室',
      kind: 'lab',
      targetLabId: nextLab,
    };
  }

  if (unmasteredInWeakest) {
    return {
      headline: `冲刺补齐剩余考点：${unmasteredInWeakest.title}`,
      detail: `当前 ${AXIS_ZH[weakestAxis]} 维度掌握度 ${radar[weakestAxis]}%，补齐后冲刺高分。`,
      actionLabel: '前往精读',
      kind: 'topic',
      targetTopicId: unmasteredInWeakest.id,
    };
  }

  return {
    headline: '冲刺全真模考与 Minitab 读图提速',
    detail: '核心考点已基本覆盖，建议用高区分度读图题与全真卷稳固 85%+ 得分率。',
    actionLabel: '启动 Minitab 读图专项',
    kind: 'exam',
    targetExamMode: 'minitab_drill',
  };
}

const VALID_LAB_IDS: LabId[] = [
  'capability',
  'spc',
  'hypothesis_doe',
  'anova_regression',
  'msa',
  'fmea_fishbone',
  'lean_toolkit',
];

export function createInitialLearnerState(defaultTopicId: string): LearnerState {
  return {
    version: STATE_SCHEMA_VERSION,
    onboardingCompleted: false,
    selectedBelt: 'all',
    catalogView: 'unified',
    masteredTopicIds: [],
    bookmarkedTopicIds: [],
    topicNotes: {},
    completedLabIds: [],
    completedCaseGates: {},
    activityLog: {},
    examHistory: [],
    mistakes: {},
    lastActiveTopicId: defaultTopicId,
  };
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeStringRecord(raw: unknown, maxEntries = 200, maxValueLen = 4000): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= maxEntries) break;
    if (FORBIDDEN_KEYS.has(k) || typeof v !== 'string') continue;
    out[k] = v.slice(0, maxValueLen);
    count += 1;
  }
  return out;
}

function sanitizeNumberRecord(raw: unknown, maxEntries = 400): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= maxEntries) break;
    if (FORBIDDEN_KEYS.has(k) || typeof v !== 'number' || !Number.isFinite(v) || v < 0) continue;
    out[k] = Math.min(9999, Math.round(v));
    count += 1;
  }
  return out;
}

function sanitizeCaseGates(raw: unknown): Record<string, string[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k) || !Array.isArray(v)) continue;
    out[k] = v.filter((id): id is string => typeof id === 'string' && id.length <= 64).slice(0, 20);
  }
  return out;
}

function sanitizeMistakes(raw: unknown): Record<string, MistakeEntry> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, MistakeEntry> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 500) break;
    if (FORBIDDEN_KEYS.has(k) || !v || typeof v !== 'object' || Array.isArray(v)) continue;
    const item = v as Partial<MistakeEntry>;
    if (typeof item.questionId !== 'string') continue;
    const status =
      item.status === 'active' || item.status === 'reviewing' || item.status === 'mastered'
        ? item.status
        : 'active';
    out[k] = {
      questionId: item.questionId.slice(0, 64),
      wrongCount:
        typeof item.wrongCount === 'number' && Number.isFinite(item.wrongCount)
          ? Math.max(1, Math.min(999, Math.round(item.wrongCount)))
          : 1,
      consecutiveCorrect:
        typeof item.consecutiveCorrect === 'number' && Number.isFinite(item.consecutiveCorrect)
          ? Math.max(0, Math.min(10, Math.round(item.consecutiveCorrect)))
          : 0,
      status,
      firstWrongAt: typeof item.firstWrongAt === 'string' ? item.firstWrongAt.slice(0, 40) : new Date().toISOString(),
      lastReviewedAt:
        typeof item.lastReviewedAt === 'string' ? item.lastReviewedAt.slice(0, 40) : new Date().toISOString(),
      note: typeof item.note === 'string' ? item.note.slice(0, 2000) : '',
    };
    count += 1;
  }
  return out;
}

function sanitizeExamHistory(raw: unknown[]): ExamRecord[] {
  const validModes = new Set<ExamMode>([
    'mock_green',
    'mock_black',
    'chapter_drill',
    'minitab_drill',
    'multi_drill',
    'weak_drill',
  ]);
  const out: ExamRecord[] = [];
  for (const item of raw.slice(0, 200)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const r = item as Partial<ExamRecord>;
    if (
      typeof r.id !== 'string' ||
      typeof r.label !== 'string' ||
      typeof r.score !== 'number' ||
      !Number.isFinite(r.score) ||
      typeof r.totalPoints !== 'number' ||
      !Number.isFinite(r.totalPoints)
    ) {
      continue;
    }
    const mode: ExamMode = validModes.has(r.mode as ExamMode) ? (r.mode as ExamMode) : 'mock_green';
    const rawBreakdown = (r.phaseBreakdown ?? {}) as Partial<
      Record<DmaicCoreAxis, { correct?: unknown; total?: unknown }>
    >;
    const cleanAxis = (axis: DmaicCoreAxis) => {
      const b = rawBreakdown[axis];
      const correct =
        typeof b?.correct === 'number' && Number.isFinite(b.correct) ? Math.max(0, Math.round(b.correct)) : 0;
      const total =
        typeof b?.total === 'number' && Number.isFinite(b.total) ? Math.max(0, Math.round(b.total)) : 0;
      return { correct, total };
    };
    out.push({
      id: r.id.slice(0, 64),
      mode,
      label: r.label.slice(0, 120),
      chapterId: typeof r.chapterId === 'number' && Number.isFinite(r.chapterId) ? r.chapterId : undefined,
      timestamp: typeof r.timestamp === 'string' ? r.timestamp.slice(0, 40) : new Date().toISOString(),
      score: Math.max(0, Math.round(r.score)),
      totalPoints: Math.max(1, Math.round(r.totalPoints)),
      passingScore:
        typeof r.passingScore === 'number' && Number.isFinite(r.passingScore) ? Math.max(0, Math.round(r.passingScore)) : 60,
      passed: Boolean(r.passed),
      correctCount:
        typeof r.correctCount === 'number' && Number.isFinite(r.correctCount) ? Math.max(0, Math.round(r.correctCount)) : 0,
      totalCount:
        typeof r.totalCount === 'number' && Number.isFinite(r.totalCount) ? Math.max(0, Math.round(r.totalCount)) : 0,
      durationSec:
        typeof r.durationSec === 'number' && Number.isFinite(r.durationSec) ? Math.max(0, Math.round(r.durationSec)) : 0,
      phaseBreakdown: {
        Define: cleanAxis('Define'),
        Measure: cleanAxis('Measure'),
        Analyze: cleanAxis('Analyze'),
        Improve: cleanAxis('Improve'),
        Control: cleanAxis('Control'),
      },
    });
  }
  return out;
}

export function parseImportedState(raw: string, fallbackTopicId: string): LearnerState | null {
  try {
    if (typeof raw !== 'string' || raw.length > 2_000_000) return null;
    const parsed = JSON.parse(raw) as Partial<LearnerState>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (!Array.isArray(parsed.masteredTopicIds) || !Array.isArray(parsed.examHistory)) {
      return null;
    }
    const hasLegacyProgress =
      parsed.masteredTopicIds.length > 0 ||
      parsed.examHistory.length > 0 ||
      (Array.isArray(parsed.completedLabIds) && parsed.completedLabIds.length > 0);
    return {
      version: STATE_SCHEMA_VERSION,
      onboardingCompleted:
        typeof parsed.onboardingCompleted === 'boolean'
          ? parsed.onboardingCompleted
          : hasLegacyProgress,
      selectedBelt:
        parsed.selectedBelt === 'white_yellow' ||
        parsed.selectedBelt === 'green' ||
        parsed.selectedBelt === 'black' ||
        parsed.selectedBelt === 'all'
          ? parsed.selectedBelt
          : 'all',
      catalogView:
        parsed.catalogView === 'unified' ||
        parsed.catalogView === 'gb_handbook' ||
        parsed.catalogView === 'bb_redbook'
          ? parsed.catalogView
          : 'unified',
      masteredTopicIds: Array.from(
        new Set(parsed.masteredTopicIds.filter((id): id is string => typeof id === 'string' && id.length <= 64)),
      ).slice(0, 200),
      bookmarkedTopicIds: Array.isArray(parsed.bookmarkedTopicIds)
        ? Array.from(
            new Set(
              parsed.bookmarkedTopicIds.filter((id): id is string => typeof id === 'string' && id.length <= 64),
            ),
          ).slice(0, 200)
        : [],
      topicNotes: sanitizeStringRecord(parsed.topicNotes),
      completedLabIds: Array.isArray(parsed.completedLabIds)
        ? Array.from(new Set(parsed.completedLabIds.filter((id): id is LabId => VALID_LAB_IDS.includes(id as LabId))))
        : [],
      completedCaseGates: sanitizeCaseGates(parsed.completedCaseGates),
      activityLog: sanitizeNumberRecord(parsed.activityLog),
      examHistory: sanitizeExamHistory(parsed.examHistory),
      mistakes: sanitizeMistakes(parsed.mistakes),
      lastActiveTopicId:
        typeof parsed.lastActiveTopicId === 'string' &&
        parsed.lastActiveTopicId.length > 0 &&
        parsed.lastActiveTopicId.length <= 64
          ? parsed.lastActiveTopicId
          : fallbackTopicId,
    };
  } catch {
    return null;
  }
}
