import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { calculateLinearRegression, calculateOneWayAnova } from '../../engine/statistics';
import { useLearner } from '../../store/LearnerContext';
import type { LabId, RegressionPoint } from '../../types';

type SubMode = 'anova' | 'regression' | 'wizard';

interface AnovaPreset {
  id: string;
  label: string;
  unit: string;
  groups: { name: string; raw: string }[];
}

const ANOVA_PRESETS: AnovaPreset[] = [
  {
    id: 'mold_cavities',
    label: '4 腔注塑尺寸（3号腔偏低）',
    unit: 'mm',
    groups: [
      { name: '1号腔', raw: '20.02, 19.98, 20.05, 20.01, 19.99, 20.04, 20.00, 20.03' },
      { name: '2号腔', raw: '20.04, 20.01, 20.06, 20.02, 20.00, 20.05, 20.03, 20.01' },
      { name: '3号腔', raw: '19.86, 19.89, 19.84, 19.91, 19.88, 19.85, 19.90, 19.87' },
      { name: '4号腔', raw: '20.00, 20.03, 19.97, 20.02, 20.01, 19.98, 20.04, 20.00' },
    ],
  },
  {
    id: 'cnc_equal',
    label: '3 台 CNC 主轴（无显著差异）',
    unit: 'μm',
    groups: [
      { name: '主轴 A', raw: '12.1, 11.8, 12.4, 12.0, 11.9, 12.2, 12.3, 11.7' },
      { name: '主轴 B', raw: '12.0, 12.3, 11.9, 12.2, 12.1, 11.8, 12.4, 12.0' },
      { name: '主轴 C', raw: '11.9, 12.1, 12.2, 11.8, 12.3, 12.0, 11.9, 12.2' },
    ],
  },
  {
    id: 'catalyst_yield',
    label: '4 种配方收率梯度',
    unit: '%',
    groups: [
      { name: '配方 I', raw: '81.2, 82.0, 81.5, 80.9, 81.8, 82.1' },
      { name: '配方 II', raw: '84.5, 85.1, 84.8, 84.2, 85.4, 84.9' },
      { name: '配方 III', raw: '88.6, 89.2, 88.9, 89.5, 88.4, 89.0' },
      { name: '配方 IV', raw: '84.8, 85.3, 84.6, 85.0, 84.9, 85.2' },
    ],
  },
];

interface RegPreset {
  id: string;
  label: string;
  xLabel: string;
  yLabel: string;
  points: RegressionPoint[];
}

const REG_PRESETS: RegPreset[] = [
  {
    id: 'healthy_linear',
    label: '健康线性（白噪声残差）',
    xLabel: '固化温度 (°C)',
    yLabel: '剥离强度 (N/cm)',
    points: [
      { x: 140, y: 21.4 },
      { x: 145, y: 23.1 },
      { x: 150, y: 24.5 },
      { x: 155, y: 26.8 },
      { x: 160, y: 27.9 },
      { x: 165, y: 30.2 },
      { x: 170, y: 31.3 },
      { x: 175, y: 33.4 },
      { x: 180, y: 34.8 },
      { x: 185, y: 36.9 },
      { x: 190, y: 38.2 },
      { x: 195, y: 40.3 },
    ],
  },
  {
    id: 'quadratic_curve',
    label: '遗漏二次项（抛物线弯曲）',
    xLabel: '烧结时长 (h)',
    yLabel: '电芯比容量 (mAh/g)',
    points: [
      { x: 4, y: 158 },
      { x: 5, y: 165 },
      { x: 6, y: 171 },
      { x: 7, y: 176 },
      { x: 8, y: 180 },
      { x: 9, y: 183 },
      { x: 10, y: 184 },
      { x: 11, y: 183 },
      { x: 12, y: 180 },
      { x: 13, y: 175 },
      { x: 14, y: 168 },
      { x: 15, y: 160 },
    ],
  },
  {
    id: 'funnel_hetero',
    label: '异方差漏斗形（方差膨胀）',
    xLabel: '产线速度 (m/min)',
    yLabel: '涂布波动 (μm)',
    points: [
      { x: 10, y: 1.8 },
      { x: 12, y: 2.3 },
      { x: 15, y: 2.7 },
      { x: 18, y: 3.8 },
      { x: 20, y: 2.9 },
      { x: 24, y: 5.4 },
      { x: 26, y: 3.5 },
      { x: 30, y: 7.9 },
      { x: 32, y: 4.1 },
      { x: 36, y: 10.6 },
      { x: 38, y: 4.8 },
      { x: 42, y: 13.5 },
    ],
  },
  {
    id: 'outlier_leverage',
    label: '单点离群污染（|StdRes|>2.2）',
    xLabel: '注塑保压 (MPa)',
    yLabel: '零件克重 (g)',
    points: [
      { x: 50, y: 41.1 },
      { x: 55, y: 42.3 },
      { x: 60, y: 43.6 },
      { x: 65, y: 44.8 },
      { x: 70, y: 46.1 },
      { x: 75, y: 47.4 },
      { x: 80, y: 48.5 },
      { x: 85, y: 49.9 },
      { x: 90, y: 51.1 },
      { x: 95, y: 43.2 }, // Severe outlier
      { x: 100, y: 53.6 },
      { x: 105, y: 54.9 },
    ],
  },
];

function parseNums(raw: string): number[] {
  return raw
    .split(/[\s,，;；]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
}

// ---------- Interactive 4-Step Statistical Method Selector ----------
type WizardGoal = 'hypothesis' | 'spc' | 'capability';
type WizardY = 'continuous' | 'discrete';
type WizardX = 'one_group' | 'two_groups' | 'multi_groups' | 'paired' | 'continuous_x' | 'fixed_n' | 'var_n';
type WizardNorm = 'normal' | 'nonnormal';

interface WizardAdvice {
  method: string;
  minitabPath: string;
  nullHypothesis: string;
  criterion: string;
  pitfall: string;
  topicId: string;
  labId?: LabId;
}

function resolveWizardAdvice(
  goal: WizardGoal,
  yType: WizardY,
  xType: WizardX,
  norm: WizardNorm,
): WizardAdvice {
  if (goal === 'capability') {
    if (yType === 'discrete') {
      return {
        method: '二项/泊松过程能力（DPMO 与 Z_bench）',
        minitabPath: 'Stat > Quality Tools > Capability Analysis > Binomial / Poisson',
        nullHypothesis: '无假设检验，基于观测缺陷率 p 或单位缺陷数 DPU 折算西格玛水平',
        criterion: '先验证 p/u 控制图稳定；6σ 对应含 1.5σ 漂移 3.4 DPMO',
        pitfall: '计算 DPMO 时切勿遗漏单件缺陷机会数 O（分母为 U × O）。',
        topicId: 'ch2_metrics_rty',
        labId: 'lean_toolkit',
      };
    }
    if (norm === 'nonnormal') {
      return {
        method: '非正态过程能力（Box-Cox / Johnson 变换或威布尔分位数法）',
        minitabPath: 'Stat > Quality Tools > Capability Analysis > Nonnormal',
        nullHypothesis: '先用 Anderson-Darling 正态性检验确认 p < 0.05 且排除多峰混料',
        criterion: '若 Y 全部 > 0 优先 Box-Cox；含 0 或负值改用 Johnson 变换或直接拟合威布尔分布',
        pitfall: '严禁对非正态偏态数据直接套用正态 Cp/Cpk，会导致严重高估或低估不良率。',
        topicId: 'ch5_nonnormal_service',
        labId: 'capability',
      };
    }
    return {
      method: '正态双轨过程能力分析（Cp/Cpk 与 Pp/Ppk + 田口 Cpm）',
      minitabPath: 'Stat > Quality Tools > Capability Sixpack > Normal',
      nullHypothesis: '前提条件：过程经 SPC 确认统计受控 + AD 正态性检验 p ≥ 0.05',
      criterion: 'Cpk ≥ 1.33 达标；若 Cpk 远大于 Ppk 说明存在显著班次/批次组间漂移',
      pitfall: '单侧规格无 Cp，仅计算单侧 Cpu 或 Cpl；偏心时永远满足 Cpk < Cp。',
      topicId: 'ch5_capability_short_long',
      labId: 'capability',
    };
  }

  if (goal === 'spc') {
    if (yType === 'discrete') {
      if (xType === 'fixed_n') {
        return {
          method: 'np 图（不合格品数）或 c 图（单位固定缺陷数）',
          minitabPath: 'Stat > Control Charts > Attributes Charts > NP / C',
          nullHypothesis: 'H0：不良数或缺陷数服从稳定的二项/泊松分布',
          criterion: '样本量 n 恒定时上下控制限为水平直线；超出 ±3σ 或连续漂移判异',
          pitfall: '一件产品可同时存在多个缺陷（如布匹疵点）时用 c 图，不可误用 np 图。',
          topicId: 'ch8_spc_attribute_advanced',
          labId: 'spc',
        };
      }
      return {
        method: 'p 图（不合格品率）或 u 图（单位缺陷数）',
        minitabPath: 'Stat > Control Charts > Attributes Charts > P / U',
        nullHypothesis: 'H0：每批不合格率或单位缺陷数仅受普通原因波动',
        criterion: '样本量 n_i 变化时控制限呈阶梯状（n_i 越大控制限越窄）',
        pitfall: '若批量很大出现过度离散（Overdispersion），应改用 Laney P′ / U′ 图。',
        topicId: 'ch8_spc_attribute_advanced',
        labId: 'spc',
      };
    }
    if (xType === 'one_group') {
      return {
        method: 'I-MR 图（单值-移动极差控制图）',
        minitabPath: 'Stat > Control Charts > Variables Charts for Individuals > I-MR',
        nullHypothesis: 'H0：单次观测值与相邻移动极差 MR 均受控',
        criterion: '先看 MR 图确认局部变异受控，再看 I 图；小偏移（≤1.5σ）可切换 EWMA/CUSUM',
        pitfall: 'I-MR 图对原始数据非正态较敏感（无子组均值中心极限定理保护）。',
        topicId: 'ch8_spc_principles',
        labId: 'spc',
      };
    }
    return {
      method: 'X̄-R 图（n = 2–8）或 X̄-S 图（n ≥ 9）',
      minitabPath: 'Stat > Control Charts > Variables Charts for Subgroups > Xbar-R',
      nullHypothesis: 'H0：子组均值与组内极差仅受普通原因随机变异影响',
      criterion: '铁律：先判 R 图受控再解读 X̄ 图，同时运行 Western Electric 八大判异规则',
      pitfall: '绝不可将客户规格限 USL/LSL 画在 X̄ 图上替代控制限 UCL/LCL。',
      topicId: 'ch8_spc_xbarr_rules',
      labId: 'spc',
    };
  }

  // Hypothesis testing branch
  if (yType === 'discrete') {
    if (xType === 'continuous_x') {
      return {
        method: '二元 Logistic 回归（优势比 Odds Ratio）',
        minitabPath: 'Stat > Regression > Binary Logistic Regression',
        nullHypothesis: 'H0：连续因子 X 对事件发生概率的对数优势比无显著影响（β1 = 0）',
        criterion: '检验 Wald / 似然比 p < 0.05，并用 Hosmer-Lemeshow 检验拟合优度',
        pitfall: '二元 0/1 响应严禁使用普通最小二乘线性回归，会导致预测概率越出 [0,1]。',
        topicId: 'ch6_regression_logistic',
        labId: 'anova_regression',
      };
    }
    if (xType === 'two_groups') {
      return {
        method: '双比率 Z 检验（2-Proportions）或 2×2 卡方检验',
        minitabPath: 'Stat > Basic Statistics > 2 Proportions',
        nullHypothesis: 'H0：两组总体不良率相等（p1 = p2）',
        criterion: 'p < α 拒绝 H0；小样本期望频数 < 5 时自动改用 Fisher 精确检验',
        pitfall: '离散检验所需样本量远高于连续均值检验，实验前建议做功效估算。',
        topicId: 'ch6_hypothesis_core',
        labId: 'hypothesis_doe',
      };
    }
    return {
      method: '卡方独立性列联表检验（Chi-Square Test）',
      minitabPath: 'Stat > Tables > Cross Tabulation and Chi-Square',
      nullHypothesis: 'H0：行分类变量与列分类变量相互独立',
      criterion: 'df = (r−1)(c−1)，要求 ≥80% 单元格期望频数 E_ij ≥ 5 且 p < α 拒绝独立性',
      pitfall: '卡方检验只能判断变量关联显著性，不能直接得出因果关系方向。',
      topicId: 'ch6_chi_nonparam',
    };
  }

  // Continuous Y hypothesis testing
  if (xType === 'continuous_x') {
    return {
      method: '相关分析与普通最小二乘回归（OLS Regression + 残差四合一诊断）',
      minitabPath: 'Stat > Regression > Regression > Fit Regression Model',
      nullHypothesis: 'H0：回归斜率 β1 = 0（X 与 Y 无线性关系）',
      criterion: '回归方程 p < 0.05、VIF < 5、R²_adj 与 R²_pred 接近且残差满足正态/等方差/独立',
      pitfall: 'r = 0 仅表示无“线性”相关，可能隐藏极强的二次抛物线弯曲关系！',
      topicId: 'ch6_regression_logistic',
      labId: 'anova_regression',
    };
  }
  if (xType === 'paired') {
    return {
      method: norm === 'normal' ? '配对 t 检验（Paired t-Test）' : 'Wilcoxon 符号秩检验',
      minitabPath: 'Stat > Basic Statistics > Paired t',
      nullHypothesis: 'H0：配对差值均值 μ_d = 0',
      criterion: '针对同一零件/人员的前后对照，用差值消除个体间基线噪声',
      pitfall: '正态性检验的对象是“配对差值 d = Y_after − Y_before”，而非原始两列分别正态。',
      topicId: 'ch6_hypothesis_core',
      labId: 'hypothesis_doe',
    };
  }
  if (xType === 'multi_groups') {
    if (norm === 'nonnormal') {
      return {
        method: 'Kruskal-Wallis 检验（极端离群多时用 Mood 中位数检验）',
        minitabPath: 'Stat > Nonparametrics > Kruskal-Wallis',
        nullHypothesis: 'H0：各组总体中位数完全相等',
        criterion: 'p < 0.05 表明至少有一组中位数显著不同',
        pitfall: '非参数检验无正态假设但统计功效略低于 ANOVA，且 Mood 比 KW 更抗极端离群点。',
        topicId: 'ch6_chi_nonparam',
      };
    }
    return {
      method: '单因子方差分析（One-Way ANOVA + Tukey 事后多重比较）',
      minitabPath: 'Stat > ANOVA > One-Way',
      nullHypothesis: 'H0：所有 k 组总体均值全部相等（μ1 = μ2 = … = μk）',
      criterion: '先用 Levene/Bartlett 验等方差，再看 F 检验 p < 0.05，最后用 Tukey 锁定差异组',
      pitfall: '禁止用多次两两 t 检验替代 ANOVA，否则家族 I 类错误率会膨胀至 1 − (1−α)^m！',
      topicId: 'ch6_anova',
      labId: 'anova_regression',
    };
  }
  if (xType === 'two_groups') {
    if (norm === 'nonnormal') {
      return {
        method: 'Mann-Whitney U 检验（双独立样本非参数中位数检验）',
        minitabPath: 'Stat > Nonparametrics > Mann-Whitney',
        nullHypothesis: 'H0：两独立总体中位数相等（η1 = η2）',
        criterion: '适用于右偏周期时间、评分等级或严重非正态连续数据',
        pitfall: 'Mann-Whitney 检验默认两总体分布形状相似；若形状悬殊结论代表随机占优。',
        topicId: 'ch6_chi_nonparam',
      };
    }
    return {
      method: '双样本 Welch t 检验（默认不假定等方差，更稳健）',
      minitabPath: 'Stat > Basic Statistics > 2-Sample t',
      nullHypothesis: 'H0：两组总体均值相等（μ1 − μ2 = 0）',
      criterion: 'p < α 或差值 95% 置信区间不含 0 时拒绝 H0；小样本严禁用 Z 检验近似',
      pitfall: '统计显著（p < 0.05）不等于工程显著，需结合效应量 Cohen’s d 与成本评估。',
      topicId: 'ch6_hypothesis_core',
      labId: 'hypothesis_doe',
    };
  }
  return {
    method: norm === 'normal' ? '单样本 t 检验（总体 σ 未知）' : '1-Sample Wilcoxon / 符号检验',
    minitabPath: 'Stat > Basic Statistics > 1-Sample t',
    nullHypothesis: 'H0：过程均值等于目标基准值（μ = μ0）',
    criterion: 't = (X̄ − μ0) / (s / √n)，df = n − 1，p < α 拒绝原假设',
    pitfall: '工程实战中总体标准差 σ 几乎总是未知的，因此默认选用 t 检验而非 Z 检验。',
    topicId: 'ch6_hypothesis_core',
    labId: 'hypothesis_doe',
  };
}

export function AnovaRegressionLab({ initialPresetId }: { initialPresetId?: string }) {
  const { openTopic, openLab } = useLearner();
  const [subMode, setSubMode] = useState<SubMode>(
    initialPresetId === 'regression'
      ? 'regression'
      : initialPresetId === 'wizard'
        ? 'wizard'
        : 'anova',
  );

  // ANOVA state
  const [anovaPresetId, setAnovaPresetId] = useState(ANOVA_PRESETS[0].id);
  const [anovaGroups, setAnovaGroups] = useState(ANOVA_PRESETS[0].groups);
  const [anovaAlpha, setAnovaAlpha] = useState(0.05);

  // Regression state
  const [regPresetId, setRegPresetId] = useState(REG_PRESETS[0].id);
  const [regPoints, setRegPoints] = useState<RegressionPoint[]>(REG_PRESETS[0].points);
  const [regXLabel, setRegXLabel] = useState(REG_PRESETS[0].xLabel);
  const [regYLabel, setRegYLabel] = useState(REG_PRESETS[0].yLabel);

  // Wizard state
  const [wGoal, setWGoal] = useState<WizardGoal>('hypothesis');
  const [wY, setWY] = useState<WizardY>('continuous');
  const [wX, setWX] = useState<WizardX>('multi_groups');
  const [wNorm, setWNorm] = useState<WizardNorm>('normal');

  useEffect(() => {
    if (initialPresetId === 'regression') setSubMode('regression');
    else if (initialPresetId === 'wizard') setSubMode('wizard');
    else if (initialPresetId === 'anova') setSubMode('anova');
  }, [initialPresetId]);

  const anovaRes = useMemo(
    () =>
      calculateOneWayAnova(
        anovaGroups.map((g) => ({ name: g.name, values: parseNums(g.raw) })),
        anovaAlpha,
      ),
    [anovaGroups, anovaAlpha],
  );

  const regRes = useMemo(() => calculateLinearRegression(regPoints), [regPoints]);

  const wizardAdvice = useMemo(
    () => resolveWizardAdvice(wGoal, wY, wX, wNorm),
    [wGoal, wY, wX, wNorm],
  );

  const loadAnovaPreset = (id: string) => {
    const p = ANOVA_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setAnovaPresetId(p.id);
    setAnovaGroups(p.groups.map((g) => ({ ...g })));
  };

  const loadRegPreset = (id: string) => {
    const p = REG_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setRegPresetId(p.id);
    setRegPoints(p.points.map((pt) => ({ ...pt })));
    setRegXLabel(p.xLabel);
    setRegYLabel(p.yLabel);
  };

  const injectRegOutlier = () => {
    setRegPoints((prev) => {
      if (prev.length === 0) return prev;
      const idx = Math.floor(prev.length * 0.75);
      const ys = prev.map((p) => p.y);
      const span = Math.max(Math.max(...ys) - Math.min(...ys), 5);
      return prev.map((pt, i) => (i === idx ? { ...pt, y: Number((pt.y - span * 0.55).toFixed(2)) } : pt));
    });
  };

  // SVG Geometry for ANOVA Interval + Boxplot
  const anovaSvg = useMemo(() => {
    if (anovaRes.groups.length === 0) return null;
    const vals = anovaRes.groups.flatMap((g) => [g.min, g.max, g.ciLower, g.ciUpper]);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const pad = Math.max((maxV - minV) * 0.14, 0.1);
    const lo = minV - pad;
    const hi = maxV + pad;
    const W = 540;
    const H = 220;
    const left = 52;
    const right = 20;
    const top = 18;
    const bottom = 34;
    const plotW = W - left - right;
    const plotH = H - top - bottom;
    const yOf = (v: number) => top + ((hi - v) / Math.max(hi - lo, 1e-6)) * plotH;
    const xOf = (idx: number) => left + ((idx + 0.5) / anovaRes.groups.length) * plotW;
    return { W, H, left, right, top, bottom, lo, hi, yOf, xOf };
  }, [anovaRes]);

  // SVG Geometry for Regression Scatter + Residuals vs Fitted
  const regSvg = useMemo(() => {
    if (regPoints.length < 3) return null;
    const xs = regPoints.map((p) => p.x);
    const ys = regPoints.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const padX = Math.max((maxX - minX) * 0.1, 1);
    const padY = Math.max((maxY - minY) * 0.14, 1);
    const xLo = minX - padX;
    const xHi = maxX + padX;
    const yLo = minY - padY;
    const yHi = maxY + padY;

    const W = 380;
    const H = 210;
    const left = 42;
    const right = 16;
    const top = 14;
    const bottom = 30;
    const pW = W - left - right;
    const pH = H - top - bottom;
    const sx = (v: number) => left + ((v - xLo) / Math.max(xHi - xLo, 1e-6)) * pW;
    const sy = (v: number) => top + ((yHi - v) / Math.max(yHi - yLo, 1e-6)) * pH;

    // Residuals vs Fitted
    const fits = regRes.fitted;
    const resids = regRes.residuals;
    const fMin = Math.min(...fits);
    const fMax = Math.max(...fits);
    const fPad = Math.max((fMax - fMin) * 0.1, 0.5);
    const rAbs = Math.max(Math.max(...resids.map((r) => Math.abs(r))), regRes.s * 2.4, 0.5);
    const fx = (v: number) => left + ((v - (fMin - fPad)) / Math.max(fMax - fMin + 2 * fPad, 1e-6)) * pW;
    const ry = (v: number) => top + ((rAbs - v) / (2 * rAbs)) * pH;

    return { W, H, left, right, top, bottom, xLo, xHi, yLo, yHi, sx, sy, fx, ry, rAbs };
  }, [regPoints, regRes]);

  return (
    <div className="space-y-5">
      {/* Sub-mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="ANOVA 与回归分析子模式"
          className="inline-flex flex-wrap p-0.5 bg-white border border-[#E2E8F0] rounded-md"
        >
          {(
            [
              { id: 'anova', label: '单因子 ANOVA（方差分析）' },
              { id: 'regression', label: '回归分析与残差诊断' },
              { id: 'wizard', label: '统计工具选型决策向导' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={subMode === m.id}
              onClick={() => setSubMode(m.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-[4px] transition-colors cursor-pointer ${
                subMode === m.id
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {subMode === 'anova' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {ANOVA_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => loadAnovaPreset(p.id)}
                className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                  anovaPresetId === p.id
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        {subMode === 'regression' && (
          <div className="flex flex-wrap items-center gap-1.5">
            {REG_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => loadRegPreset(p.id)}
                className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                  regPresetId === p.id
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

      {/* ==================== MODE 1: ONE-WAY ANOVA ==================== */}
      {subMode === 'anova' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
          {/* Left: Interval/Boxplot SVG + Minitab ANOVA Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">
                  Minitab 单因子方差分析（Interval &amp; Boxplot）
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  精确 F 分布积分计算 P-Value，蓝线为各组 95% 合并置信区间，虚线为总均值
                </p>
              </div>
              <span
                className={`text-xs font-semibold font-mono tabular-nums ${
                  anovaRes.rejectH0 ? 'text-[#DC2626]' : 'text-[#059669]'
                }`}
              >
                {anovaRes.rejectH0
                  ? `拒绝 H0（至少两组均值显著不同, p = ${anovaRes.pValue < 0.001 ? '<0.001' : anovaRes.pValue.toFixed(4)}）`
                  : `无法拒绝 H0（各组均值无显著差异, p = ${anovaRes.pValue.toFixed(4)}）`}
              </span>
            </div>

            {anovaSvg && (
              <svg
                viewBox={`0 0 ${anovaSvg.W} ${anovaSvg.H}`}
                className="w-full h-auto border border-[#E2E8F0] rounded-md bg-[#F8FAFC]/50"
                role="img"
                aria-label="单因子ANOVA区间箱线图"
                data-testid="anova-chart-svg"
              >
                {/* Y-axis ticks */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const val = anovaSvg.lo + t * (anovaSvg.hi - anovaSvg.lo);
                  const y = anovaSvg.yOf(val);
                  return (
                    <g key={t}>
                      <line
                        x1={anovaSvg.left}
                        y1={y}
                        x2={anovaSvg.W - anovaSvg.right}
                        y2={y}
                        stroke="#E2E8F0"
                        strokeWidth="1"
                      />
                      <text
                        x={anovaSvg.left - 6}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fill="#64748B"
                      >
                        {val.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* Grand Mean Line */}
                <line
                  x1={anovaSvg.left}
                  y1={anovaSvg.yOf(anovaRes.grandMean)}
                  x2={anovaSvg.W - anovaSvg.right}
                  y2={anovaSvg.yOf(anovaRes.grandMean)}
                  stroke="#0284C7"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />

                {/* Per-Group Box + 95% Pooled CI */}
                {anovaRes.groups.map((g, idx) => {
                  const cx = anovaSvg.xOf(idx);
                  const yMin = anovaSvg.yOf(g.min);
                  const yMax = anovaSvg.yOf(g.max);
                  const yQ1 = anovaSvg.yOf(g.q1);
                  const yQ3 = anovaSvg.yOf(g.q3);
                  const yMean = anovaSvg.yOf(g.mean);
                  const yCiLo = anovaSvg.yOf(g.ciLower);
                  const yCiHi = anovaSvg.yOf(g.ciUpper);
                  const boxH = Math.max(4, Math.abs(yQ1 - yQ3));
                  return (
                    <g key={g.name}>
                      {/* Min-Max Whisker */}
                      <line x1={cx} y1={yMax} x2={cx} y2={yMin} stroke="#94A3B8" strokeWidth="1.5" />
                      <line x1={cx - 8} y1={yMax} x2={cx + 8} y2={yMax} stroke="#94A3B8" strokeWidth="1.5" />
                      <line x1={cx - 8} y1={yMin} x2={cx + 8} y2={yMin} stroke="#94A3B8" strokeWidth="1.5" />
                      {/* IQR Box */}
                      <rect
                        x={cx - 18}
                        y={Math.min(yQ1, yQ3)}
                        width={36}
                        height={boxH}
                        fill="#EFF6FF"
                        stroke="#93C5FD"
                        strokeWidth="1.2"
                        rx="2"
                      />
                      {/* 95% Pooled CI Bar */}
                      <line x1={cx} y1={yCiHi} x2={cx} y2={yCiLo} stroke="#1E3A8A" strokeWidth="2.5" />
                      <circle cx={cx} cy={yMean} r="4.5" fill="#1E3A8A" />
                      <text
                        x={cx}
                        y={anovaSvg.H - 12}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#0F172A"
                      >
                        {g.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            {/* Minitab Session ANOVA Table */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#475569]">Minitab Session 方差分析表</span>
                <span className="font-mono text-[#64748B] tabular-nums">
                  S = {anovaRes.pooledSd.toFixed(4)} · R-sq = {anovaRes.rSqPct.toFixed(2)}% · R-sq(adj) ={' '}
                  {anovaRes.rSqAdjPct.toFixed(2)}%
                </span>
              </div>
              <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                      <th className="py-2 px-3">Source</th>
                      <th className="py-2 px-3">DF</th>
                      <th className="py-2 px-3">Adj SS</th>
                      <th className="py-2 px-3">Adj MS</th>
                      <th className="py-2 px-3">F-Value</th>
                      <th className="py-2 px-3">P-Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-[#0F172A]">Factor (组间)</td>
                      <td className="py-2 px-3">{anovaRes.dfFactor}</td>
                      <td className="py-2 px-3">{anovaRes.ssFactor.toFixed(4)}</td>
                      <td className="py-2 px-3">{anovaRes.msFactor.toFixed(4)}</td>
                      <td className="py-2 px-3 font-semibold text-[#1E3A8A]">
                        {anovaRes.fStat.toFixed(2)}
                      </td>
                      <td
                        className={`py-2 px-3 font-bold ${
                          anovaRes.rejectH0 ? 'text-[#DC2626]' : 'text-[#059669]'
                        }`}
                      >
                        {anovaRes.pValue < 0.0005 ? '0.000' : anovaRes.pValue.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-[#475569]">Error (组内误差)</td>
                      <td className="py-2 px-3">{anovaRes.dfError}</td>
                      <td className="py-2 px-3">{anovaRes.ssError.toFixed(4)}</td>
                      <td className="py-2 px-3">{anovaRes.msError.toFixed(4)}</td>
                      <td className="py-2 px-3 text-[#94A3B8]">—</td>
                      <td className="py-2 px-3 text-[#94A3B8]">—</td>
                    </tr>
                    <tr className="bg-[#F8FAFC]/60">
                      <td className="py-2 px-3 font-semibold text-[#0F172A]">Total</td>
                      <td className="py-2 px-3">{anovaRes.dfTotal}</td>
                      <td className="py-2 px-3">{anovaRes.ssTotal.toFixed(4)}</td>
                      <td className="py-2 px-3 text-[#94A3B8]">—</td>
                      <td className="py-2 px-3 text-[#94A3B8]">—</td>
                      <td className="py-2 px-3 text-[#94A3B8]">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right: Editable Group Raw Data + Simultaneous Pairwise CI */}
          <div className="space-y-5">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#0F172A]">各组原始实测数据（支持粘贴修改）</h3>
                <div className="flex items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1.5 text-[#64748B]">
                    <span>α</span>
                    <select
                      value={anovaAlpha}
                      onChange={(e) => setAnovaAlpha(Number(e.target.value))}
                      className="font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded px-1.5 py-0.5 text-[#0F172A]"
                    >
                      <option value={0.01}>0.01</option>
                      <option value={0.05}>0.05</option>
                      <option value={0.1}>0.10</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="space-y-2.5">
                {anovaGroups.map((g, idx) => {
                  const stat = anovaRes.groups.find((x) => x.name === g.name);
                  return (
                    <div key={g.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                        <span className="font-semibold text-[#0F172A]">{g.name}</span>
                        <span className="text-[#64748B]">
                          {stat
                            ? `n=${stat.n} · 均值 ${stat.mean.toFixed(3)} · s=${stat.sd.toFixed(3)}`
                            : '至少输入 2 个数值'}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={g.raw}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAnovaGroups((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, raw: val } : item)),
                          );
                        }}
                        aria-label={`${g.name} 样本数据`}
                        className="w-full px-3 py-1.5 font-mono text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#0F172A] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pairwise Simultaneous Comparisons */}
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#0F172A]">同步两两多重比较（控制家族误报率）</h3>
                <span className="text-[11px] font-mono text-[#64748B]">CI 不含 0 即显著</span>
              </div>
              <div className="space-y-1.5">
                {anovaRes.pairwise.map((pair) => (
                  <div
                    key={`${pair.groupA}-${pair.groupB}`}
                    className={`px-3 py-2 rounded-md border text-xs flex items-center justify-between gap-2 font-mono tabular-nums ${
                      pair.significant
                        ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <span className="font-semibold">
                      {pair.groupA} − {pair.groupB}
                    </span>
                    <span>
                      Δ={pair.diff >= 0 ? '+' : ''}
                      {pair.diff.toFixed(3)} [{pair.ciLower.toFixed(3)}, {pair.ciUpper.toFixed(3)}]
                    </span>
                    <span className="font-sans font-semibold shrink-0">
                      {pair.significant ? '显著差异' : '无差异'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 2: OLS REGRESSION & RESIDUAL DIAGNOSTICS ==================== */}
      {subMode === 'regression' && (
        <div className="space-y-5">
          {/* Top KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-white border border-[#E2E8F0] rounded-lg p-4 font-mono tabular-nums">
            <div className="col-span-2 sm:col-span-2">
              <div className="text-[11px] font-sans text-[#64748B]">回归方程（OLS）</div>
              <div className="text-sm font-bold text-[#1E3A8A] mt-0.5 truncate">
                Ŷ = {regRes.beta0.toFixed(2)} {regRes.beta1 >= 0 ? '+' : '−'}{' '}
                {Math.abs(regRes.beta1).toFixed(3)}·X
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-[#64748B]">R² / R²(adj)</div>
              <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                {regRes.rSqPct.toFixed(1)}% / {regRes.rSqAdjPct.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-[#64748B]">F / P-Value</div>
              <div className="text-sm font-bold text-[#0284C7] mt-0.5">
                {regRes.fStat.toFixed(1)} ({regRes.pValue < 0.001 ? '<0.001' : regRes.pValue.toFixed(3)})
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-[#64748B]">S / Durbin-Watson</div>
              <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                {regRes.s.toFixed(2)} / {regRes.durbinWatson.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Dual Charts: Scatter Fit + Residuals vs Fitted */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-[#0F172A]">
                  散点拟合图 · {regXLabel} vs {regYLabel}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={injectRegOutlier}
                    className="px-2.5 py-1 text-[11px] font-medium border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] rounded cursor-pointer"
                  >
                    注入离群点
                  </button>
                  <button
                    type="button"
                    onClick={() => loadRegPreset(regPresetId)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] rounded cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    重置
                  </button>
                </div>
              </div>

              {regSvg && (
                <svg
                  viewBox={`0 0 ${regSvg.W} ${regSvg.H}`}
                  className="w-full h-auto border border-[#E2E8F0] rounded-md bg-[#F8FAFC]/50"
                  role="img"
                  aria-label="回归拟合散点图"
                  data-testid="regression-scatter-svg"
                >
                  {/* Regression line */}
                  <line
                    x1={regSvg.sx(regSvg.xLo)}
                    y1={regSvg.sy(regRes.beta0 + regRes.beta1 * regSvg.xLo)}
                    x2={regSvg.sx(regSvg.xHi)}
                    y2={regSvg.sy(regRes.beta0 + regRes.beta1 * regSvg.xHi)}
                    stroke="#1E3A8A"
                    strokeWidth="2"
                  />
                  {/* Residual drop lines + Data points */}
                  {regPoints.map((pt, idx) => {
                    const cx = regSvg.sx(pt.x);
                    const cy = regSvg.sy(pt.y);
                    const fy = regSvg.sy(regRes.fitted[idx]);
                    const isOut = regRes.outlierIndices.includes(idx);
                    return (
                      <g key={idx}>
                        <line
                          x1={cx}
                          y1={cy}
                          x2={cx}
                          y2={fy}
                          stroke={isOut ? '#DC2626' : '#CBD5E1'}
                          strokeWidth={isOut ? '1.5' : '1'}
                          strokeDasharray="2 2"
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isOut ? 5 : 4}
                          fill={isOut ? '#DC2626' : '#0284C7'}
                          stroke="#FFFFFF"
                          strokeWidth="1.2"
                        />
                      </g>
                    );
                  })}
                  <text
                    x={regSvg.W / 2}
                    y={regSvg.H - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748B"
                  >
                    {regXLabel}
                  </text>
                </svg>
              )}
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-[#0F172A]">残差 vs 拟合值（Residuals vs Fits）</h2>
                <span className="text-[11px] font-mono text-[#64748B]">虚线：±2S 警戒带</span>
              </div>

              {regSvg && (
                <svg
                  viewBox={`0 0 ${regSvg.W} ${regSvg.H}`}
                  className="w-full h-auto border border-[#E2E8F0] rounded-md bg-[#F8FAFC]/50"
                  role="img"
                  aria-label="残差与拟合值诊断图"
                >
                  {/* Zero centerline */}
                  <line
                    x1={regSvg.left}
                    y1={regSvg.ry(0)}
                    x2={regSvg.W - regSvg.right}
                    y2={regSvg.ry(0)}
                    stroke="#64748B"
                    strokeWidth="1.2"
                  />
                  {/* ±2S bands */}
                  <line
                    x1={regSvg.left}
                    y1={regSvg.ry(2 * regRes.s)}
                    x2={regSvg.W - regSvg.right}
                    y2={regSvg.ry(2 * regRes.s)}
                    stroke="#F59E0B"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={regSvg.left}
                    y1={regSvg.ry(-2 * regRes.s)}
                    x2={regSvg.W - regSvg.right}
                    y2={regSvg.ry(-2 * regRes.s)}
                    stroke="#F59E0B"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  {regRes.residuals.map((e, idx) => {
                    const cx = regSvg.fx(regRes.fitted[idx]);
                    const cy = regSvg.ry(e);
                    const isOut = regRes.outlierIndices.includes(idx);
                    return (
                      <circle
                        key={idx}
                        cx={cx}
                        cy={cy}
                        r={isOut ? 5 : 4}
                        fill={isOut ? '#DC2626' : '#1E3A8A'}
                        stroke="#FFFFFF"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                  <text
                    x={regSvg.W / 2}
                    y={regSvg.H - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748B"
                  >
                    拟合值 Fitted Value (Ŷ)
                  </text>
                </svg>
              )}
            </div>
          </div>

          {/* Automated Residual Health Diagnostics Banner */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5">
            <h3 className="text-xs font-bold text-[#0F172A] mb-3">自动残差合规审计</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div
                className={`p-3 rounded-md border flex items-start gap-2.5 ${
                  regRes.curvatureWarning
                    ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                }`}
              >
                {regRes.curvatureWarning ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="font-semibold">
                    {regRes.curvatureWarning ? '检测到二次抛物线弯曲' : '线性形态通过'}
                  </div>
                  <div className="mt-0.5 opacity-90">
                    {regRes.curvatureWarning
                      ? '残差呈拱形规律分布，说明遗漏了二次项 X²，请升级多项式回归或 RSM。'
                      : '残差在 0 轴上下随机分布，无明显遗漏非线性项。'}
                  </div>
                </div>
              </div>

              <div
                className={`p-3 rounded-md border flex items-start gap-2.5 ${
                  regRes.heteroscedasticityWarning
                    ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                }`}
              >
                {regRes.heteroscedasticityWarning ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="font-semibold">
                    {regRes.heteroscedasticityWarning ? '检测到漏斗形异方差' : '方差齐性通过'}
                  </div>
                  <div className="mt-0.5 opacity-90">
                    {regRes.heteroscedasticityWarning
                      ? '残差幅度随拟合值扩大而喇叭状发散，建议对响应 Y 做 Box-Cox 或加权回归。'
                      : '拟合全区间内残差离散幅度基本恒定。'}
                  </div>
                </div>
              </div>

              <div
                className={`p-3 rounded-md border flex items-start gap-2.5 ${
                  regRes.outlierIndices.length > 0
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                }`}
              >
                {regRes.outlierIndices.length > 0 ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="font-semibold">
                    {regRes.outlierIndices.length > 0
                      ? `发现 ${regRes.outlierIndices.length} 个显著离群点`
                      : '无高杠杆离群异常点'}
                  </div>
                  <div className="mt-0.5 opacity-90">
                    {regRes.outlierIndices.length > 0
                      ? `第 ${regRes.outlierIndices.map((i) => i + 1).join(', ')} 组标准化残差 |z| ≥ 2.2，请核查记录失误或特殊原因。`
                      : '所有样本标准化残差均位于 ±2.2 正常范围内。'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 3: INTERACTIVE STATISTICAL METHOD SELECTION WIZARD ==================== */}
      {subMode === 'wizard' && (
        <div
          className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-5 items-start"
          data-testid="stat-method-wizard"
        >
          {/* Left: 4-Step Condition Picker */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#0F172A]">六西格玛统计工具选型决策树</h2>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#475569]">1. 分析目标场景</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'hypothesis', label: '假设检验 / 回归' },
                    { id: 'spc', label: 'SPC 控制图选型' },
                    { id: 'capability', label: '过程能力评估' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setWGoal(item.id);
                      if (item.id === 'spc') setWX(wY === 'discrete' ? 'var_n' : 'two_groups');
                    }}
                    className={`py-2 px-2.5 text-xs font-medium rounded-md border cursor-pointer ${
                      wGoal === item.id
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:border-[#94A3B8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#475569]">2. 响应指标 Y 的数据类型</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'continuous', label: '连续计量型（厚度/强度/时长）' },
                    { id: 'discrete', label: '离散计数型（合格率/缺陷数）' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWY(item.id)}
                    className={`py-2 px-3 text-xs font-medium rounded-md border text-left cursor-pointer ${
                      wY === item.id
                        ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]'
                        : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {wGoal !== 'capability' && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#475569]">
                  {wGoal === 'spc' ? '3. 子组大小 / 抽样批量特征' : '3. 自变量 X 或比较组数'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(wGoal === 'spc'
                    ? wY === 'continuous'
                      ? ([
                          { id: 'one_group', label: '单值 (n = 1)' },
                          { id: 'two_groups', label: '子组 (n ≥ 2)' },
                        ] as const)
                      : ([
                          { id: 'fixed_n', label: '样本量 n 恒定' },
                          { id: 'var_n', label: '样本量 n 变化' },
                        ] as const)
                    : ([
                        { id: 'one_group', label: '单组对比目标值' },
                        { id: 'two_groups', label: '两组独立对比' },
                        { id: 'multi_groups', label: '≥3 组多水平对比' },
                        { id: 'paired', label: '同对象前后配对' },
                        { id: 'continuous_x', label: '连续因子 X 建模' },
                      ] as const)
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWX(item.id)}
                      className={`py-2 px-2.5 text-xs font-medium rounded-md border cursor-pointer ${
                        wX === item.id
                          ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {wY === 'continuous' && wGoal !== 'spc' && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#475569]">
                  4. Anderson-Darling 正态性检验前提
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'normal', label: '服从正态分布 (AD p ≥ 0.05)' },
                      { id: 'nonnormal', label: '显著非正态 (AD p < 0.05)' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWNorm(item.id)}
                      className={`py-2 px-3 text-xs font-medium rounded-md border text-left cursor-pointer ${
                        wNorm === item.id
                          ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]'
                          : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Exact Engineering Verdict Card */}
          <div className="bg-white border border-[#1E3A8A]/30 rounded-lg p-6 space-y-5">
            <div className="space-y-1.5 pb-4 border-b border-[#E2E8F0]">
              <div className="text-[11px] font-mono font-semibold text-[#0284C7]">
                RECOMMENDED ENGINEERING METHOD
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">{wizardAdvice.method}</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#0F172A] text-white rounded-md font-mono">
                <div className="text-[10px] text-[#7DD3FC] mb-1">Minitab 菜单路径</div>
                <div>{wizardAdvice.minitabPath}</div>
              </div>

              <div className="space-y-1">
                <div className="font-semibold text-[#64748B]">原假设与统计前提</div>
                <p className="text-[#0F172A] leading-relaxed">{wizardAdvice.nullHypothesis}</p>
              </div>

              <div className="space-y-1">
                <div className="font-semibold text-[#64748B]">工程决策判据</div>
                <p className="text-[#0F172A] leading-relaxed">{wizardAdvice.criterion}</p>
              </div>

              <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-md text-[#92400E] leading-relaxed">
                <span className="font-semibold mr-1">中质协高频排坑：</span>
                {wizardAdvice.pitfall}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => openTopic(wizardAdvice.topicId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#1E3A8A] hover:bg-[#172E6E] text-white rounded-md cursor-pointer"
              >
                精读对应大纲考点
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              {wizardAdvice.labId && (
                <button
                  type="button"
                  onClick={() => openLab(wizardAdvice.labId!)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0284C7] bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] rounded-md cursor-pointer"
                >
                  打开配套交互实验室
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
