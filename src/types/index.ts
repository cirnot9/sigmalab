export type WorkspaceTab = 'home' | 'learn' | 'lab' | 'cases' | 'exam' | 'progress';

export type BeltLevel = 'white_yellow' | 'green' | 'black';

export type DmaicPhase = 'Foundation' | 'Define' | 'Measure' | 'Analyze' | 'Improve' | 'Control' | 'DFSS';

export type DmaicCoreAxis = 'Define' | 'Measure' | 'Analyze' | 'Improve' | 'Control';

export type CatalogView = 'unified' | 'gb_handbook' | 'bb_redbook';

export type LabId =
  | 'capability'
  | 'spc'
  | 'hypothesis_doe'
  | 'anova_regression'
  | 'msa'
  | 'fmea_fishbone'
  | 'lean_toolkit';

export type ExamMode =
  | 'mock_green'
  | 'mock_black'
  | 'chapter_drill'
  | 'minitab_drill'
  | 'multi_drill'
  | 'weak_drill';

export type CognitiveLevel = '了解' | '记忆' | '理解' | '应用' | '分析' | '综合' | '评估';

export type QuestionType = 'single' | 'multiple';

export type ExamCertification = 'green' | 'black';

export type MistakeStatus = 'active' | 'reviewing' | 'mastered';

export interface DataTableBlock {
  caption: string;
  headers: string[];
  rows: (string | number)[][];
}

export interface FormulaBlock {
  /** 公式或准则名称 */
  label: string;
  /** 标准 LaTeX 数学公式（以 KaTeX displayMode 独立成块渲染） */
  latex?: string;
  /** 非代数类流程/框架步骤（按步骤节点展示，避免挤成一行） */
  steps?: string[];
  /** 公式符号说明或适用前提 */
  note?: string;
}

export interface KnowledgeCase {
  industry: string;
  title: string;
  context: string;
  metricBefore: string;
  metricAfter: string;
  dataTable?: DataTableBlock;
}

export interface KnowledgeUnit {
  id: string;
  chapterId: number; // 1..10 unified CAQ spine
  chapterTitle: string;
  gbChapterId?: number; // 1..8 《六西格玛绿带手册》
  gbSection?: string; // e.g. "4.4"
  bbChapterId: number; // 1..10 《六西格玛管理（第三版）》
  bbSection: string; // e.g. "5.5"
  caqRef?: string; // Official CAQ syllabus section anchor (id=314 / id=315)
  title: string;
  phase: DmaicPhase;
  belts: BeltLevel[];
  cognitive: CognitiveLevel;
  essence: string;
  formulas: string[];
  decisionCriteria: DataTableBlock;
  caseStudy: KnowledgeCase;
  examTraps: string[];
  linkedLab?: {
    labId: LabId;
    presetId?: string;
    label: string;
  };
}

export interface TopicDeepDive {
  /** 1. 来龙去脉：历史背景与传统痛点，为何必须提出这一概念 */
  originStory: string;
  /** 2. 第一性原理拆解：逐层讲透底层逻辑与公式由来 */
  principles: {
    heading: string;
    body: string;
  }[];
  /** 3. 顿悟时刻：直觉类比与底层洞察 */
  ahaInsight: {
    headline: string;
    explanation: string;
  };
  /** 4. 完整分步演算 / 实战拆解 */
  workedExample: {
    title: string;
    scenario: string;
    steps: {
      step: string;
      detail: string;
    }[];
    conclusion: string;
  };
  /** 5. 上下游知识脉络与易混辨析 */
  connections: {
    upstream: string;
    downstream: string;
    contrast?: string;
  };
}

export interface ChapterProjection {
  id: number;
  code: string;
  title: string;
  weightLabel: string;
  topics: KnowledgeUnit[];
  masteredCount: number;
}

export interface ExamQuestion {
  id: string;
  certification: ExamCertification;
  chapterId: number;
  phase: DmaicPhase;
  type: QuestionType;
  stem: string;
  dataTable?: DataTableBlock;
  options: { key: string; text: string }[];
  correctAnswers: string[];
  explanation: string;
  topicId: string;
  linkedLabId?: LabId;
  points: number;
}

export interface ExamRecord {
  id: string;
  mode: ExamMode;
  label: string;
  chapterId?: number;
  timestamp: string;
  score: number;
  totalPoints: number;
  passingScore: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  phaseBreakdown: Record<DmaicCoreAxis, { correct: number; total: number }>;
}

export interface MistakeEntry {
  questionId: string;
  wrongCount: number;
  consecutiveCorrect: number;
  status: MistakeStatus;
  firstWrongAt: string;
  lastReviewedAt: string;
  note: string;
}

export interface ToastFeedback {
  id: number;
  text: string;
  tone?: 'neutral' | 'success' | 'warn';
}

export interface LearnerState {
  version: number;
  onboardingCompleted: boolean;
  selectedBelt: BeltLevel | 'all';
  catalogView: CatalogView;
  masteredTopicIds: string[];
  bookmarkedTopicIds: string[];
  topicNotes: Record<string, string>;
  completedLabIds: LabId[];
  completedCaseGates: Record<string, string[]>;
  activityLog: Record<string, number>;
  examHistory: ExamRecord[];
  mistakes: Record<string, MistakeEntry>;
  lastActiveTopicId: string;
}

export interface CapabilityInput {
  usl: number;
  lsl: number;
  mean: number;
  sigmaWithin: number;
  sigmaBetween: number;
}

export interface CapabilityResult {
  usl: number;
  lsl: number;
  mean: number;
  sigmaWithin: number;
  sigmaBetween: number;
  sigmaOverall: number;
  cp: number;
  cpk: number;
  cpm: number;
  cpu: number;
  cpl: number;
  pp: number;
  ppk: number;
  zShort: number;
  zLong: number;
  zBench: number;
  dpmoShort: number;
  dpmoLong: number;
  yieldShortPct: number;
  yieldLongPct: number;
  status: 'capable' | 'marginal' | 'incapable';
  driftWarning: boolean;
}

export interface SpcViolation {
  ruleId: number;
  ruleName: string;
  pointIndex: number;
  chart: 'Xbar' | 'R';
}

export interface SpcResult {
  subgroupSize: number;
  constants: { a2: number; d3: number; d4: number; d2: number };
  xbarSeries: number[];
  rSeries: number[];
  xDoubleBar: number;
  rBar: number;
  uclX: number;
  lclX: number;
  sigmaXbar: number;
  uclR: number;
  lclR: number;
  rChartStable: boolean;
  xbarValidityWarning: boolean;
  rViolations: SpcViolation[];
  xViolations: SpcViolation[];
  overallStable: boolean;
}

export interface TTestInput {
  mean1: number;
  sd1: number;
  n1: number;
  mean2: number;
  sd2: number;
  n2: number;
  alpha: number;
  pooled?: boolean;
}

export interface TTestResult {
  diff: number;
  se: number;
  tStat: number;
  df: number;
  pValue: number;
  criticalT: number;
  rejectH0: boolean;
  ciLower: number;
  ciUpper: number;
  cohensD: number;
}

export interface Doe2x2Input {
  factorAName: string;
  factorALow: string;
  factorAHigh: string;
  factorBName: string;
  factorBLow: string;
  factorBHigh: string;
  responseName: string;
  y00: number; // A-, B-
  y10: number; // A+, B-
  y01: number; // A-, B+
  y11: number; // A+, B+
}

export interface Doe2x2Result {
  meanALow: number;
  meanAHigh: number;
  meanBLow: number;
  meanBHigh: number;
  effectA: number;
  effectB: number;
  interactionAB: number;
  grandMean: number;
  bestCorner: { label: string; value: number };
  linesCross: boolean;
  interactionStrength: 'strong' | 'moderate' | 'negligible';
}

export type FishboneCategory = 'Man' | 'Machine' | 'Material' | 'Method' | 'Measurement' | 'Environment';

export interface FmeaItem {
  id: string;
  category: FishboneCategory;
  processStep: string;
  failureMode: string;
  failureEffect: string;
  cause: string;
  severity: number; // 1..10
  occurrence: number; // 1..10
  detection: number; // 1..10
  action: string;
  occurrenceAfter: number; // 1..10
  detectionAfter: number; // 1..10
}

export interface EvaluatedFmeaItem extends FmeaItem {
  rpnBefore: number;
  rpnAfter: number;
  reductionPct: number;
  severityOverride: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface GageRRResult {
  ev: number;
  av: number;
  grr: number;
  pv: number;
  tv: number;
  varContribEvPct: number;
  varContribAvPct: number;
  varContribGrrPct: number;
  varContribPvPct: number;
  studyVarEvPct: number;
  studyVarAvPct: number;
  studyVarGrrPct: number;
  studyVarPvPct: number;
  toleranceGrrPct: number;
  ndc: number;
  verdict: 'acceptable' | 'marginal' | 'unacceptable';
  primaryDriver: 'repeatability' | 'reproducibility' | 'balanced';
}

export interface KappaResult {
  total: number;
  observedAgreement: number;
  expectedAgreement: number;
  kappa: number;
  falseAcceptRate: number;
  falseRejectRate: number;
  verdict: 'excellent' | 'acceptable' | 'unacceptable';
}

export interface PowerSampleSizeResult {
  requiredNPerGroup: number;
  totalSamples: number;
  actualPower: number;
  zAlpha: number;
  zBeta: number;
}

export interface SpcArlPoint {
  shiftSigma: number;
  detectProb: number;
  arl: number;
}

export interface DpmoSigmaResult {
  dpu: number;
  dpo: number;
  dpmo: number;
  yieldPct: number;
  zLong: number;
  zShort: number;
}

export interface RtyResult {
  rtyPct: number;
  firstStepPct: number;
  cumulativeLossPct: number;
  bottleneckIndex: number;
  bottleneckYieldPct: number;
}

export interface OeeResult {
  oeePct: number;
  worldClassGapPct: number;
  primaryLoss: 'availability' | 'performance' | 'quality';
}

export interface AnovaGroupSummary {
  name: string;
  n: number;
  mean: number;
  sd: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  ciLower: number;
  ciUpper: number;
}

export interface AnovaPairwiseComparison {
  groupA: string;
  groupB: string;
  diff: number;
  ciLower: number;
  ciUpper: number;
  significant: boolean;
}

export interface AnovaResult {
  groups: AnovaGroupSummary[];
  grandMean: number;
  totalN: number;
  dfFactor: number;
  dfError: number;
  dfTotal: number;
  ssFactor: number;
  ssError: number;
  ssTotal: number;
  msFactor: number;
  msError: number;
  fStat: number;
  pValue: number;
  rejectH0: boolean;
  rSqPct: number;
  rSqAdjPct: number;
  pooledSd: number;
  pairwise: AnovaPairwiseComparison[];
}

export interface RegressionPoint {
  x: number;
  y: number;
}

export interface RegressionResult {
  n: number;
  beta0: number;
  beta1: number;
  r: number;
  rSqPct: number;
  rSqAdjPct: number;
  s: number;
  fStat: number;
  pValue: number;
  tSlope: number;
  pSlope: number;
  durbinWatson: number;
  fitted: number[];
  residuals: number[];
  stdResiduals: number[];
  curvatureWarning: boolean;
  heteroscedasticityWarning: boolean;
  outlierIndices: number[];
}


