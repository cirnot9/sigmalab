import type { CapabilityInput, Doe2x2Input, FmeaItem, TTestInput } from '../types';

export interface CapabilityPreset {
  id: string;
  label: string;
  unit: string;
  input: CapabilityInput;
}

export const CAPABILITY_PRESETS: CapabilityPreset[] = [
  {
    id: 'battery_drift',
    label: '电池涂布漂移',
    unit: 'g/m²',
    input: { usl: 146, lsl: 134, mean: 141.6, sigmaWithin: 1.15, sigmaBetween: 1.4 },
  },
  {
    id: 'centered_capable',
    label: '受控达标基线',
    unit: 'mm',
    input: { usl: 56, lsl: 44, mean: 50.0, sigmaWithin: 1.1, sigmaBetween: 0.35 },
  },
  {
    id: 'off_center',
    label: '高精偏心失调',
    unit: 'μm',
    input: { usl: 106, lsl: 94, mean: 103.2, sigmaWithin: 1.0, sigmaBetween: 0.25 },
  },
  {
    id: 'six_sigma_shift',
    label: '6σ + 1.5σ 漂移',
    unit: 'mm',
    input: { usl: 56, lsl: 44, mean: 51.5, sigmaWithin: 1.0, sigmaBetween: 0 },
  },
];

export interface SpcPreset {
  id: string;
  label: string;
  subgroupSize: number;
  unit: string;
  subgroups: { xbar: number; r: number }[];
}

export const SPC_PRESETS: SpcPreset[] = [
  {
    id: 'spc_stable',
    label: '受控基线',
    subgroupSize: 5,
    unit: 'nm',
    subgroups: [
      { xbar: 50.1, r: 1.1 }, { xbar: 49.8, r: 0.9 }, { xbar: 50.3, r: 1.2 }, { xbar: 49.9, r: 1.0 },
      { xbar: 50.2, r: 0.8 }, { xbar: 49.7, r: 1.1 }, { xbar: 50.0, r: 1.3 }, { xbar: 50.4, r: 0.9 },
      { xbar: 49.8, r: 1.0 }, { xbar: 50.1, r: 1.2 }, { xbar: 49.9, r: 0.9 }, { xbar: 50.3, r: 1.1 },
      { xbar: 49.7, r: 1.0 }, { xbar: 50.2, r: 0.8 }, { xbar: 50.0, r: 1.2 }, { xbar: 49.8, r: 1.1 },
      { xbar: 50.1, r: 0.9 }, { xbar: 49.9, r: 1.0 }, { xbar: 50.2, r: 1.1 }, { xbar: 50.0, r: 1.0 },
    ],
  },
  {
    id: 'spc_rule2',
    label: '规则2 · 同侧9点',
    subgroupSize: 5,
    unit: 'nm',
    subgroups: [
      { xbar: 49.7, r: 1.1 }, { xbar: 49.8, r: 0.9 }, { xbar: 49.6, r: 1.0 }, { xbar: 49.9, r: 1.2 },
      { xbar: 49.7, r: 0.9 }, { xbar: 49.8, r: 1.1 }, { xbar: 49.5, r: 1.0 }, { xbar: 49.9, r: 0.8 },
      { xbar: 49.7, r: 1.0 }, { xbar: 50.2, r: 1.1 }, { xbar: 50.4, r: 1.0 }, { xbar: 50.3, r: 0.9 },
      { xbar: 50.5, r: 1.2 }, { xbar: 50.4, r: 1.0 }, { xbar: 50.3, r: 1.1 }, { xbar: 50.5, r: 0.9 },
      { xbar: 50.4, r: 1.0 }, { xbar: 50.3, r: 1.1 }, { xbar: 50.5, r: 1.0 }, { xbar: 50.4, r: 0.9 },
    ],
  },
  {
    id: 'spc_rule3',
    label: '规则3 · 刀具磨损趋势',
    subgroupSize: 5,
    unit: 'μm',
    subgroups: [
      { xbar: 49.9, r: 1.0 }, { xbar: 50.1, r: 0.9 }, { xbar: 49.8, r: 1.1 }, { xbar: 50.0, r: 1.0 },
      { xbar: 49.9, r: 0.8 }, { xbar: 50.0, r: 1.1 }, { xbar: 49.7, r: 1.0 }, { xbar: 49.9, r: 0.9 },
      { xbar: 49.8, r: 1.0 }, { xbar: 49.7, r: 1.1 }, { xbar: 49.9, r: 1.0 }, { xbar: 50.1, r: 0.9 },
      { xbar: 50.3, r: 1.1 }, { xbar: 50.5, r: 1.0 }, { xbar: 50.7, r: 1.2 }, { xbar: 50.9, r: 1.0 },
      { xbar: 51.1, r: 1.1 }, { xbar: 50.2, r: 1.0 }, { xbar: 50.0, r: 0.9 }, { xbar: 49.9, r: 1.0 },
    ],
  },
  {
    id: 'spc_r_unstable',
    label: 'R图失控 · 先验报警',
    subgroupSize: 5,
    unit: 'nm',
    subgroups: [
      { xbar: 50.0, r: 1.0 }, { xbar: 50.1, r: 1.1 }, { xbar: 49.9, r: 0.9 }, { xbar: 50.2, r: 1.0 },
      { xbar: 49.8, r: 1.2 }, { xbar: 50.0, r: 0.9 }, { xbar: 50.1, r: 1.1 }, { xbar: 49.9, r: 1.0 },
      { xbar: 50.3, r: 1.2 }, { xbar: 49.8, r: 0.8 }, { xbar: 50.1, r: 3.4 }, { xbar: 49.9, r: 1.0 },
      { xbar: 50.2, r: 1.1 }, { xbar: 50.0, r: 0.9 }, { xbar: 49.8, r: 1.2 }, { xbar: 50.1, r: 3.1 },
      { xbar: 49.9, r: 1.0 }, { xbar: 50.0, r: 0.9 }, { xbar: 50.2, r: 1.1 }, { xbar: 50.0, r: 1.0 },
    ],
  },
];

export const TTEST_PRESETS: { id: string; label: string; unit: string; input: TTestInput }[] = [
  {
    id: 'ttest_alloy',
    label: '铝合金热处理对比',
    unit: 'MPa',
    input: { mean1: 416.8, sd1: 4.2, n1: 12, mean2: 412.0, sd2: 4.5, n2: 12, alpha: 0.05, pooled: false },
  },
  {
    id: 'ttest_small_n',
    label: '小样本 Z近似陷阱 (df=8)',
    unit: 'mm',
    input: { mean1: 52.01, sd1: 1.58, n1: 5, mean2: 50.0, sd2: 1.58, n2: 5, alpha: 0.05, pooled: true },
  },
];

export const DOE_PRESETS: { id: string; label: string; input: Doe2x2Input }[] = [
  {
    id: 'doe_etch',
    label: '晶圆刻蚀强交互',
    input: {
      factorAName: '温度 (A)',
      factorALow: '180°C',
      factorAHigh: '220°C',
      factorBName: '腔室压力 (B)',
      factorBLow: '20 mTorr',
      factorBHigh: '60 mTorr',
      responseName: '刻蚀良率 (%)',
      y00: 78.5,
      y10: 94.5,
      y01: 89.0,
      y11: 77.0,
    },
  },
  {
    id: 'doe_additive',
    label: '无交互叠加主效应',
    input: {
      factorAName: '进给速度 (A)',
      factorALow: '低速',
      factorAHigh: '高速',
      factorBName: '冷却液浓度 (B)',
      factorBLow: '5%',
      factorBHigh: '10%',
      responseName: '表面光洁度分',
      y00: 72.0,
      y10: 80.0,
      y01: 82.0,
      y11: 90.0,
    },
  },
];

export const FMEA_INITIAL_ITEMS: FmeaItem[] = [
  {
    id: 'f1',
    category: 'Machine',
    processStep: '制动阀体紧固',
    failureMode: '液压密封螺栓欠拧',
    failureEffect: '高压制动液渗漏（安全风险）',
    cause: '气动扳手气压波动导致扭矩不足',
    severity: 9,
    occurrence: 4,
    detection: 5,
    action: '更换闭环伺服防错拧紧枪并锁定下道夹具',
    occurrenceAfter: 2,
    detectionAfter: 2,
  },
  {
    id: 'f2',
    category: 'Material',
    processStep: '密封圈来料装配',
    failureMode: 'O型圈硬度超差老化',
    failureEffect: '低温密封失效',
    cause: '供应商混入超期硫化橡胶批次',
    severity: 9,
    occurrence: 2,
    detection: 3,
    action: '条码先进先出防错扫描 + 来料硬度抽检',
    occurrenceAfter: 1,
    detectionAfter: 2,
  },
  {
    id: 'f3',
    category: 'Method',
    processStep: '涂胶路径固化',
    failureMode: '胶条局部断胶',
    failureEffect: '防水等级未达 IP67',
    cause: '拐角速度与出胶压力未同步标定',
    severity: 6,
    occurrence: 6,
    detection: 6,
    action: '导入 3D 视觉在线胶路检测联锁停机',
    occurrenceAfter: 3,
    detectionAfter: 2,
  },
  {
    id: 'f4',
    category: 'Measurement',
    processStep: '终检气密性测试',
    failureMode: '微漏误判为合格',
    failureEffect: '不良品流出至整车厂',
    cause: '压差传感器漂移且未做每日标样点检',
    severity: 8,
    occurrence: 3,
    detection: 6,
    action: '每班强制标准漏孔盲测防错解锁',
    occurrenceAfter: 2,
    detectionAfter: 2,
  },
  {
    id: 'f5',
    category: 'Man',
    processStep: '线束插接',
    failureMode: '接插件未插到位',
    failureEffect: '偶发信号中断报警',
    cause: '新员工凭手感装配无二次锁止确认',
    severity: 7,
    occurrence: 5,
    detection: 5,
    action: '采用 CPA 二次防呆锁扣与导通测试工装',
    occurrenceAfter: 2,
    detectionAfter: 2,
  },
  {
    id: 'f6',
    category: 'Environment',
    processStep: '涂装烘干',
    failureMode: '壳体表面轻微色差',
    failureEffect: '外观降级返修',
    cause: '车间湿度波动影响喷雾雾化',
    severity: 3,
    occurrence: 5,
    detection: 5,
    action: '加装喷房恒湿闭环控制',
    occurrenceAfter: 2,
    detectionAfter: 3,
  },
];
