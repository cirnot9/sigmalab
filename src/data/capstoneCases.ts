import type { DataTableBlock, DmaicCoreAxis, LabId } from '../types';

export interface CapstoneKpiSnapshot {
  primaryLabel: string;
  primaryValue: string;
  defectLabel: string;
  defectValue: string;
  financeLabel: string;
  financeValue: string;
  statusNote: string;
}

export interface CapstoneOption {
  key: 'A' | 'B' | 'C' | 'D';
  title: string;
  detail: string;
  mbbFeedback: string;
}

export interface CapstoneGate {
  id: string;
  phase: DmaicCoreAxis;
  phaseCode: 'D' | 'M' | 'A' | 'I' | 'C';
  phaseLabel: string;
  gateTitle: string;
  deliverableTitle: string;
  brief: string;
  dataTable: DataTableBlock;
  decisionPrompt: string;
  options: CapstoneOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  takeaway: string;
  kpisAfterPass: CapstoneKpiSnapshot;
  linkedTopicId: string;
  linkedLab: {
    labId: LabId;
    presetId?: string;
    label: string;
  };
}

export interface CapstoneProject {
  id: string;
  code: string;
  beltTag: string;
  industry: string;
  title: string;
  subtitle: string;
  coverImage: string;
  coverAlt: string;
  baselineKpis: CapstoneKpiSnapshot;
  targetSummary: string;
  gates: CapstoneGate[];
}

export const CAPSTONE_PROJECTS: CapstoneProject[] = [
  {
    id: 'ev_battery_coating',
    code: 'BB-CASE-01',
    beltTag: '黑带实战 · 连续型质量攻关',
    industry: '新能源动力电池 · 正极涂布工序',
    title: '锂电正极涂布面密度 Cpk 跃升项目',
    subtitle: '从 Cpk 0.81 到 1.62：贯通 MSA 再现性治理、四流道 ANOVA、2²+中心点弯曲升级与 X̄-R 闭环控制',
    coverImage: '/src/assets/images/case_battery_coating_1797406120636.jpg',
    coverAlt: '精密锂电池正极挤压涂布辊与在线激光面密度测量系统',
    baselineKpis: {
      primaryLabel: '涂布面密度 Cpk',
      primaryValue: '0.81',
      defectLabel: '超差不良水平',
      defectValue: '7,540 DPMO',
      financeLabel: '已审计年化硬收益',
      financeValue: '¥0 万 / 年',
      statusNote: '基准 COPQ 损失 ¥340 万/年（报废极片 + 分选返工）',
    },
    targetSummary: '目标：Cpk ≥ 1.60 · 不良率 < 50 DPMO · 年化硬收益 ≥ ¥200 万',
    gates: [
      {
        id: 'ev_d',
        phase: 'Define',
        phaseCode: 'D',
        phaseLabel: '界定阶段',
        gateTitle: '项目章程范围与财务基线签核',
        deliverableTitle: '涂布车间近 6 个月不良质量成本（COPQ）与 CTQ 规格基线',
        brief:
          '3 号双面挤压涂布线面密度规格为 180.0 ± 3.0 g/m²。生产经理在启动会上提出：“不用做复杂分析，直接花 180 万把旧涂布模头换成进口伺服模头即可解决波动”。作为黑带项目负责人，你需要依据项目章程与第一性原理给出界定关口决策。',
        dataTable: {
          caption: '3 号正极涂布线近 6 个月关键基线与 COPQ 分解表',
          headers: ['指标项', '当前实测值', '客户/内控规格', '年度财务影响 (COPQ)'],
          rows: [
            ['正极面密度 Cpk', '0.81 (Ppk 0.68)', '180.0 ± 3.0 g/m² (Cpk≥1.60)', '极片报废 ¥248 万/年'],
            ['模头横向极差', '3.4 g/m²', '≤ 1.2 g/m²', '分容容量分档降级 ¥92 万/年'],
            ['历史测厚仪校准记录', '三班口头交接，无标准化样片', '需通过 AIAG Gage R&R', '数据可信度待验证'],
            ['直接更换进口模头方案', 'CAPEX ¥180 万，交期 16 周', '尚无根因数据支撑', '存在盲目资本支出风险'],
          ],
        },
        decisionPrompt: '面对生产经理“直接采购 180 万新模头”的提议，你在 D 阶段关口评审中应如何确立项目章程？',
        options: [
          {
            key: 'A',
            title: '采纳采购建议，将“16 周内完成进口模头安装”写入项目目标',
            detail: '设备老化通常是核心原因，尽快立项采购可缩短改进周期。',
            mbbFeedback:
              '【Champion 驳回】严重违反 DMAIC“禁止在界定阶段预置解决方案”铁律！尚无 MSA 与根因数据就投入 ¥180 万 CAPEX，若真因是浆料粘度或班次校准差异，换模头后波动依旧存在。',
          },
          {
            key: 'B',
            title: '明确量化 Y（面密度 Cpk 从 0.81 提至 ≥1.60），冻结解决方案，先进入测量系统验证',
            detail: '将财务基线锁定为 COPQ ¥340 万/年，明确项目边界仅聚焦 3 号线正极主涂布段。',
            mbbFeedback:
              '【关口签核通过】精准符合黑带章程规范：只定义可量化的 Y 指标、缺陷定义、项目范围与财务部核准的 COPQ 基线，坚决抵制“未诊先治”的拍脑袋方案。',
          },
          {
            key: 'C',
            title: '把全厂 6 条正极与负极涂布线全部纳入本项目范围，力争一次性彻底解决',
            detail: '扩大项目覆盖面可以申报更高的年度财务收益。',
            mbbFeedback:
              '【MBB 驳回】典型的“范围蔓延（Boiling the Ocean）”。黑带项目应控制在 4–6 个月内完成，先在 3 号线完成端到端闭环验证，再于 C 阶段横向复制（Replication）至其余产线。',
          },
          {
            key: 'D',
            title: '将客户规格放宽至 180.0 ± 4.5 g/m²，使 Cpk 立即达标 1.33',
            detail: '放宽公差是最零成本的快速降本方案。',
            mbbFeedback:
              '【Champion 驳回】电芯面密度直接影响 N/P 比与热失控安全红线，私自放宽客户 CTQ 规格违背质量伦理，且无法消除真实过程波动。',
          },
        ],
        correctKey: 'B',
        takeaway: 'D 阶段的核心任务是“锁定问题与基线，严禁预置方案”，确保资源聚焦在单一核心 CTQ 与可审计财务基线上。',
        kpisAfterPass: {
          primaryLabel: '涂布面密度 Cpk',
          primaryValue: '0.81（基线锁定）',
          defectLabel: '超差不良水平',
          defectValue: '7,540 DPMO',
          financeLabel: '已审计年化硬收益',
          financeValue: '待验证（锁定 ¥340万池）',
          statusNote: 'D 关口签核完成：范围聚焦 3 号线正极面密度，拒绝盲目 CAPEX',
        },
        linkedTopicId: 'ch3_project_charter',
        linkedLab: {
          labId: 'capability',
          presetId: 'battery_drift',
          label: '在过程能力实验室复现 Cpk 0.81 基线',
        },
      },
      {
        id: 'ev_m',
        phase: 'Measure',
        phaseCode: 'M',
        phaseLabel: '测量阶段',
        gateTitle: '在线 β 射线测厚仪 Gage R&R (ANOVA) 诊断',
        deliverableTitle: 'Minitab 交叉型 Gage R&R（3 名班长 × 10 片标准极片 × 3 次重复）实测输出',
        brief:
          '团队采集现场数据前，先对 3 号线在线 β 射线测厚仪开展了 90 次交叉 Gage R&R 实验。下表为 Minitab 方差分析输出。你必须判断当前测量系统能否直接用于 A 阶段根因分析，以及首要整改方向是什么。',
        dataTable: {
          caption: 'Minitab Gage R&R Study - ANOVA Method（公差宽度 Tol = 6.0 g/m²）',
          headers: ['变异来源 (Source)', 'StdDev (SD)', 'Study Var (6×SD)', '%Study Var (%SV)', '%Tolerance'],
          rows: [
            ['Total Gage R&R', '0.324', '1.944', '24.8%', '32.4%'],
            ['  Repeatability (EV 重复性)', '0.159', '0.954', '12.2%', '15.9%'],
            ['  Reproducibility (AV 再现性)', '0.282', '1.692', '21.6%', '28.2%'],
            ['    Operator (操作员主效应)', '0.268', '1.608', '20.5%', '26.8%'],
            ['Part-To-Part (PV 部件变异)', '1.266', '7.596', '96.9%', '126.6%'],
            ['Total Variation (TV) | ndc = 5', '1.307', '7.842', '100.0%', '—'],
          ],
        },
        decisionPrompt: '根据上述 Gage R&R 报告，M 阶段关口最严谨的工程决策是？',
        options: [
          {
            key: 'A',
            title: '%SV = 24.8% 小于 30% 且 ndc = 5，直接放行进入 A 阶段分析',
            detail: 'AIAG 标准中 10%–30% 属于有条件接受，无需耽误项目进度。',
            mbbFeedback:
              '【MBB 警告】高风险误判！注意 `%Tolerance = 32.4% > 30%`（用于过程能力验收时已不达标），且 `AV = 21.6%` 远大于 `EV = 12.2%`，说明三班人员零点校准手法严重不一致，若直接采数会把人为校准偏差混入班次效应！',
          },
          {
            key: 'B',
            title: '判定仪器硬件精度报废，立即申请更换新款高分辨激光测厚仪',
            detail: '总 GR&R 超过 20%，说明设备自身分辨率不足。',
            mbbFeedback:
              '【MBB 驳回】看错主因！仪器自身重复性 `EV (%SV) = 12.2%` 明显低于人员再现性 `AV (%SV) = 21.6%`。换硬件解决不了人员校准 SOP 不统一的问题。',
          },
          {
            key: 'C',
            title: '锁定再现性（AV）主导：固化标准陶瓷片零点校准 SOP 并复测至 %SV < 10% 再采数',
            detail: 'AV 占 GR&R 方差超过 75%，统一三班校准基准片与防错锁死校准步骤即可快速降噪。',
            mbbFeedback:
              '【关口签核通过】教科书级 MSA 诊断！识别出 `AV >> EV` 后，团队制定了陶瓷标准块自动零点校准 SOP，复测 `%SV` 降至 `8.4%`、`%Tol = 9.2%`、`ndc = 16`，同时意外将跨班均值漂移先压降了一半（Cpk 升至 1.04）。',
          },
          {
            key: 'D',
            title: '仅保留表现最稳定的甲班班长负责全厂所有测量任务，绕过再现性问题',
            detail: '消除人员差异最简单的办法是只让一个人测。',
            mbbFeedback:
              '【Champion 驳回】24 小时三班倒连续产线不可能由单人执行测量，回避再现性根因会导致 SOP 无法落地。',
          },
        ],
        correctKey: 'C',
        takeaway: 'Gage R&R 不仅看总值，更必须拆解 EV 与 AV：AV 主导指向人员手法与校准 SOP，EV 主导才指向量具硬件或夹具。',
        kpisAfterPass: {
          primaryLabel: '涂布面密度 Cpk',
          primaryValue: '1.04（+0.23）',
          defectLabel: '超差不良水平',
          defectValue: '1,810 DPMO',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥42 万 / 年（快赢）',
          statusNote: 'M 关口签核完成：Gage R&R 降至 8.4% (ndc=16)，消除三班校准偏倚',
        },
        linkedTopicId: 'ch5_msa_variable',
        linkedLab: {
          labId: 'msa',
          presetId: 'gage_rr',
          label: '在 MSA 实验室验证 EV vs AV 方差分解',
        },
      },
      {
        id: 'ev_a',
        phase: 'Analyze',
        phaseCode: 'A',
        phaseLabel: '分析阶段',
        gateTitle: '横向 4 流道单因子 ANOVA 与变异源锁定',
        deliverableTitle: 'Minitab One-Way ANOVA（模头左/中左/中右/右 4 个测点流道，每组 n=10）',
        brief:
          '测量系统过关后，团队对极片幅宽方向的 4 个等距流道进行了分层抽样与单因子方差分析（α = 0.05），以检验横向厚薄不均是否具有统计显著性并定位异常流道。',
        dataTable: {
          caption: 'Minitab One-Way ANOVA: 面密度 (g/m²) versus 横向流道 (Lane 1–4)',
          headers: ['来源 / 流道', 'DF / N', 'Mean (g/m²)', 'StDev / MS', 'F-Value / 95% CI', 'P-Value'],
          rows: [
            ['Factor (流道)', 'DF = 3', '—', 'MS = 9.482', 'F = 16.42', '0.000'],
            ['Error (组内误差)', 'DF = 36', '—', 'MS = 0.577', 'S = 0.760 · R² = 57.8%', '—'],
            ['Lane 1 (操作侧边缘)', 'N = 10', '179.42', 'SD = 0.72', '(178.93, 179.91)', '组 B'],
            ['Lane 2 (中左区)', 'N = 10', '179.88', 'SD = 0.78', '(179.39, 180.37)', '组 B'],
            ['Lane 3 (中右区)', 'N = 10', '180.15', 'SD = 0.74', '(179.66, 180.64)', '组 B'],
            ['Lane 4 (传动侧边缘)', 'N = 10', '181.84', 'SD = 0.80', '(181.35, 182.33)', '组 A (显著偏高)'],
          ],
        },
        decisionPrompt: '结合 ANOVA 表格与 95% 置信区间，你在 A 阶段关口应锁定哪项关键 X 根因进入改进阶段？',
        options: [
          {
            key: 'A',
            title: 'R² = 57.8% 未达到 80%，说明流道位置不是主要问题，应放弃流道调查',
            detail: '统计学要求 R² 超过 80% 才值得投入工程整改。',
            mbbFeedback:
              '【MBB 驳回】典型统计教条错误！单个因子就解释了 57.8% 的总方差（F = 16.42, P = 0.000），这在连续化工涂布中是极其巨大的主变异源，绝不可忽略！',
          },
          {
            key: 'B',
            title: '锁定传动侧边缘（Lane 4）系统性偏厚 +1.84 g/m²，拆检传动侧垫片与泵压流场交互',
            detail: 'Lane 4 置信区间与前 3 组完全不重叠，且组内 SD 仅 0.76，定位明确。',
            mbbFeedback:
              '【关口签核通过】一击命中关键少数（Vital Few）！团队随后拆检发现传动侧模唇垫片存在 18 μm 磨损变形，且与螺杆泵背压存在强烈耦合效应，成功把 14 个候选 X 筛选收敛至 2 个关键工艺参数。',
          },
          {
            key: 'C',
            title: '将 4 个流道合并计算总均值 180.32 g/m²，仅微调总涂布转速把均值压回 180.0',
            detail: '整体均值非常接近目标 180.0，只需小幅下调泵速即可居中。',
            mbbFeedback:
              '【MBB 驳回】致命平均主义陷阱！整体下调泵速会让 Lane 1 跌破下限，而 Lane 4 与 Lane 1 之间 2.42 g/m² 的横向极差纹丝不动。',
          },
          {
            key: 'D',
            title: '把组内标准差 S = 0.76 当成不可改善的设备极限，直接申报项目结题',
            detail: '组内方差已小于公差，说明已达过程极限。',
            mbbFeedback:
              '【Champion 驳回】若组内 S = 0.76 且完全居中，Cpk = 3.0/(3×0.76) = 1.32，仍低于目标 1.60；必须既消除 Lane 4 偏倚，又通过 DOE 优化工艺窗口压低波动。',
          },
        ],
        correctKey: 'B',
        takeaway: 'ANOVA 的真正价值是将总变异拆解为组间（Factor）与组内（Error），并用事后成对比较锁定偏离的特定水平。',
        kpisAfterPass: {
          primaryLabel: '涂布面密度 Cpk',
          primaryValue: '1.28（+0.47）',
          defectLabel: '超差不良水平',
          defectValue: '132 DPMO',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥115 万 / 年',
          statusNote: 'A 关口签核完成：修正传动侧垫片并锁定模唇间隙 × 泵压两大核心因子',
        },
        linkedTopicId: 'ch6_anova',
        linkedLab: {
          labId: 'anova_regression',
          presetId: 'anova',
          label: '在 ANOVA 实验室实操多组方差与区间图',
        },
      },
      {
        id: 'ev_i',
        phase: 'Improve',
        phaseCode: 'I',
        phaseLabel: '改进阶段',
        gateTitle: '2² 全因子 DOE + 中心点弯曲检验与响应曲面升级',
        deliverableTitle: 'Minitab Factorial Fit（因子 A: 模唇间隙, 因子 B: 泵压, 含 3 个中心点，响应 Y = 波动 SD）',
        brief:
          '修复传动侧垫片后，团队对关键因子 A（模唇间隙 140–180 μm）与 B（背压 2.2–3.0 bar）执行 2² 析因实验，并按黑带最佳实践加入了 3 个中心点以检验弯曲效应（响应为幅宽极差，越小越好）。',
        dataTable: {
          caption: 'Minitab DOE Coded Coefficients & ANOVA（响应 Y = 横向极差 g/m²，越小越好）',
          headers: ['模型项 (Term)', '效应 / 均值', 'DF', 'F-Value', 'P-Value', '统计判定'],
          rows: [
            ['A: 模唇间隙 (140 vs 180 μm)', '-0.48', '1', '26.4', '0.001', '显著'],
            ['B: 螺杆泵背压 (2.2 vs 3.0 bar)', '-0.34', '1', '14.8', '0.004', '显著'],
            ['A * B 交互作用', '+0.42', '1', '21.1', '0.002', '强交互显著'],
            ['Curvature (中心点弯曲项)', '中心点均值 0.44 vs 角点均值 0.96', '1', '34.9', '0.001', '高度显著弯曲！'],
            ['Lack-of-Fit / Pure Error', 'S = 0.082', '6', '—', 'R²(adj) = 92.6%', '模型可信'],
          ],
        },
        decisionPrompt: '看到上述 DOE 表中 Curvature P = 0.001 且中心点均值（0.44）远优于角点均值（0.96），I 阶段应执行哪项决策？',
        options: [
          {
            key: 'A',
            title: '沿线性最速下降方向继续把间隙放大到 220 μm、背压升到 3.8 bar 外推寻优',
            detail: '主效应 A 和 B 均为负值，继续增大两者即可把极差降到 0。',
            mbbFeedback:
              '【MBB 严厉驳回】重大 DOE 错误！中心点弯曲 `P = 0.001` 且中心点极差（0.44）远低于四角均值（0.96），证明真实极小值正位于实验空间内部（碗状二次曲面），盲目线性外推反而会滑向高缺陷区！',
          },
          {
            key: 'B',
            title: '在现有 2² 析因基础上追加轴向星点（α=1.414）升级为 CCD 响应曲面，精确锁定最佳甜点区',
            detail: '复用已完成角点与中心点数据，仅需增补 4 个星点即可拟合二次项 A²、B²。',
            mbbFeedback:
              '【关口签核通过】这正是中心复合设计（CCD）序贯实验的威力！仅增补 4 组星点便建立二次曲面模型，精准锁定最优稳健窗口（间隙 162 μm、背压 2.65 bar），经 30 卷中试确认极差稳态降至 0.41 g/m²，Cpk 跃升至 1.62！',
          },
          {
            key: 'C',
            title: '因为存在显著弯曲，说明之前的 2² 析因实验全盘作废，必须重新开展 3 水平全因子',
            detail: '推翻重做最稳妥。',
            mbbFeedback:
              '【MBB 驳回】浪费昂贵浆料与机时！CCD 设计的精妙之处就是完全兼容已有的 2^k 角点与中心点，作为第二区组增补星点即可，绝无需推倒重来。',
          },
          {
            key: 'D',
            title: '忽略弯曲项，直接将 A 和 B 固定在角点最低值投产',
            detail: '角点实测已经满足交付底线，不必追求极致。',
            mbbFeedback:
              '【Champion 驳回】放弃近一半的波动降幅（0.96 vs 0.44），无法达成 Cpk ≥ 1.60 的客户审核红线。',
          },
        ],
        correctKey: 'B',
        takeaway: '2^k 析因加中心点是低成本探测非线性的标准武器；一旦弯曲显著，序贯增补轴向点升级为 CCD RSM 即可精确寻优。',
        kpisAfterPass: {
          primaryLabel: '涂布面密度 Cpk',
          primaryValue: '1.62（达标）',
          defectLabel: '超差不良水平',
          defectValue: '12 DPMO',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥218 万 / 年（待控稳）',
          statusNote: 'I 关口签核完成：CCD 锁定最优参数窗，中试 30 卷 Cpk = 1.62',
        },
        linkedTopicId: 'ch7_rsm_taguchi',
        linkedLab: {
          labId: 'hypothesis_doe',
          presetId: 'doe_etch',
          label: '在 DOE 沙盒查看主效应、交互与等高线',
        },
      },
      {
        id: 'ev_c',
        phase: 'Control',
        phaseCode: 'C',
        phaseLabel: '控制阶段',
        gateTitle: '控制计划、失控反应矩阵与财务硬收益闭环',
        deliverableTitle: '3 号涂布线量产控制计划与财务部审核账本（投产连续 60 天跟踪）',
        brief:
          '新参数投产两个月稳定运行，Cpk 保持 1.62。现进入最终结项关口（Control Tollgate），需确认现场监控机制与经财务部（Finance）签核的真实硬收益，确保成果不会在黑带撤离后反弹回退。',
        dataTable: {
          caption: '量产控制计划与财务审计结项表',
          headers: ['审核模块', '控制措施 / 财务明细', '关键指标 / 金额', '责任归属'],
          rows: [
            ['在线 SPC 控制图', '每卷抽 n=5 点绘 X̄-R 图，MES 自动触发八大判异报警', '先看 R 图再看 X̄ 图，异常自动锁机', '涂布产线工艺员'],
            ['防错与点检', '模唇垫片厚度激光防错 + 陶瓷块每班自动校零互锁', 'Poka-Yoke 1 级（拦截未校零开机）', '设备维护部'],
            ['年度硬收益（报废降本）', '极片面密度报废率由 0.75% 降至 0.002%（直接原料节约）', '+¥250 万 / 年（财务实账）', '财务 BP 签核'],
            ['一次性改造成本扣除', '精密垫片定制 + MES 互锁与校准块改造 CAPEX', '-¥32 万（一次性）', '财务 BP 签核'],
          ],
        },
        decisionPrompt: '在最终结项评审（C 关口）中，以下哪项组合能确保收益长效固化且符合黑带结项审计标准？',
        options: [
          {
            key: 'A',
            title: '在 X̄-R 控制图上直接画上 USL=183 / LSL=177 规格线，只要点不超规格就不停机',
            detail: '不超规格线就没有废品，能最大限度减少产线停机时间。',
            mbbFeedback:
              '【MBB 严厉驳回】六西格玛红线禁忌！规格线（VOC）绝不可替代控制限（VOP）。等均值漂移到触碰规格线时早已产生批量废品，完全丧失 SPC 预防预警意义。',
          },
          {
            key: 'B',
            title: '把“节约了工艺员每周 3 小时排查精力”折算为 60 万硬收益一并计入结项奖池',
            detail: '工时节省也是公司实实在在的效益。',
            mbbFeedback:
              '【财务总监驳回】未导致实际裁员或加班费现金流减少的工时节约属于“软收益（Soft Savings）”，绝不可混入损益表硬收益（Hard Savings）！',
          },
          {
            key: 'C',
            title: '固化三层控制计划（防错互锁 + MES X̄-R 失控 OCAP 反应计划），按财务净硬收益 ¥218 万结项并移交流程所有者',
            detail: '将标准参数写入 MES 配方权限锁，同步启动 1、2、4 号线的横向复制计划。',
            mbbFeedback:
              '【项目完美结项签核】恭喜！你完成了完整的黑带端到端 DMAIC 闭环：以数据拒绝 180 万盲目采购，最终仅花费 32 万改造费实现 Cpk 0.81→1.62 跃升与 ¥218 万/年经财务审计净硬收益，并由流程所有者正式接管控制计划。',
          },
          {
            key: 'D',
            title: '项目已达标，停止 SPC 监控以节省操作员抽检工时，改为每季度抽测一次 Cpk',
            detail: '过程能力已经超过 1.60，不再需要高频监控。',
            mbbFeedback:
              '【Champion 驳回】垫片磨损与浆料批次漂移持续存在，撤除实时监控与 OCAP 反应计划会导致 3 个月内工艺水平悄然回落。',
          },
        ],
        correctKey: 'C',
        takeaway: 'C 阶段的本质是“去黑带化”：用物理防错 + SPC 失控反应计划（OCAP）替代人治，并以财务部核准的净硬收益完成交接。',
        kpisAfterPass: {
          primaryLabel: '涂布面密度 Cpk',
          primaryValue: '1.62（稳态锁定）',
          defectLabel: '超差不良水平',
          defectValue: '12 DPMO（-99.8%）',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥218 万 / 年',
          statusNote: '全周期 DMAIC 结项通过 · 已正式移交流程所有者并启动横向复制',
        },
        linkedTopicId: 'ch8_control_plan_sop',
        linkedLab: {
          labId: 'spc',
          presetId: 'spc_rule2',
          label: '在 SPC 实验室演练 X̄-R 八大判异预警',
        },
      },
    ],
  },
  {
    id: 'ev_brake_valve',
    code: 'BB-CASE-02',
    beltTag: '黑带实战 · 精益六西格玛融合',
    industry: '新能源汽车 · 线控液压制动阀体装配',
    title: '制动阀体零缺陷与周期压缩 LSS 项目',
    subtitle: '安全关键件零泄漏（0 PPM）与交期从 6.5 天压缩至 2.1 天：贯通 VSM、Kappa、PFMEA S≥9、防错与 EWMA',
    coverImage: '/src/assets/images/case_brake_valve_1797406119342.jpg',
    coverAlt: 'CNC精密加工新能源汽车液压制动阀体与数字扭矩传感器检测台',
    baselineKpis: {
      primaryLabel: '流通合格率 RTY',
      primaryValue: '82.4%',
      defectLabel: '高压泄漏率 / 交期',
      defectValue: '1,920 PPM · 6.5 天',
      financeLabel: '已审计年化硬收益',
      financeValue: '¥0 万 / 年',
      statusNote: '主机厂索赔告警 + 在制品积压 480 件导致频繁加急空运',
    },
    targetSummary: '目标：RTY ≥ 97.0% · 高压泄漏 0 PPM · 交期 ≤ 2.5 天 · 硬收益 ¥165 万/年',
    gates: [
      {
        id: 'bv_d',
        phase: 'Define',
        phaseCode: 'D',
        phaseLabel: '界定阶段',
        gateTitle: 'Kano 安全红线界定与 VSM 瓶颈识别',
        deliverableTitle: '阀体装配价值流现状图（Current State VSM）核心节拍与隐蔽工厂数据',
        brief:
          '主机厂日需求 480 件（有效工时 6 小时/班，单班节拍 Takt Time = 45 秒/件）。现状 VSM 显示全线总增值加工时间仅 168 秒，但客户交付周期高达 6.5 天，且线尾高压试漏反复返工形成巨大“隐蔽工厂”。',
        dataTable: {
          caption: '制动阀体装配线现状 VSM 与工序能力摘要',
          headers: ['工序节点', '周期 C/T (秒)', '换型 C/O (分)', '一次合格率 FTY', '工序前 WIP (件)'],
          rows: [
            ['1. 阀块精镗与清洗', '38 s', '12 min', '98.2%', '60 件'],
            ['2. 阀芯微米级珩磨 (瓶颈)', '62 s (> Takt 45s)', '54 min', '94.1%', '280 件 (严重积压)'],
            ['3. 电磁阀扭矩装配', '41 s', '8 min', '91.6%', '95 件'],
            ['4. 人工水检高压试漏', '43 s', '5 min', '97.4% (漏检率未知)', '45 件'],
            ['全线汇总 (RTY = 82.4%)', 'VA = 184 s', '累计换型 79 min', 'RTY = 82.4%', '总 WIP = 480 件'],
          ],
        },
        decisionPrompt: '依据 VSM 与利特尔法则（Lead Time = WIP / 产出率），D 阶段应如何精准界定精益六西格玛双目标？',
        options: [
          {
            key: 'A',
            title: '在精镗工序（C/T 38s）增购一台自动化清洗机以提升全线产能',
            detail: '前端加工越快，总交期越短。',
            mbbFeedback:
              '【MBB 驳回】违背约束理论（TOC）！非瓶颈工序提速只会在瓶颈（珩磨 C/T 62s）前堆出更多 WIP，反而按利特尔法则拉长交付周期！',
          },
          {
            key: 'B',
            title: '明确双轨 CTQ：质量端攻克安全基本型需求（零泄漏 RTY≥97%），精益端直击珩磨瓶颈（C/T 62s、C/O 54min）与 WIP 积压',
            detail: '同时追踪流通合格率 RTY（暴露隐蔽工厂）与周期压缩，拒绝用“最终直通率”掩盖返工。',
            mbbFeedback:
              '【关口签核通过】精准把握 LSS 融合精髓：制动泄漏属于 Kano 必备属性（Must-be，一旦失效即召回），而交期 6.5 天的核心瓶颈就在 C/T 超节拍且换型长达 54 分钟的珩磨工位。',
          },
          {
            key: 'C',
            title: '仅关注最终出厂检验合格率（97.4%），忽略前道返工以降低团队考核压力',
            detail: '只要最终出厂合格率高，前道内部返工不算客户投诉。',
            mbbFeedback:
              '【Champion 驳回】这是典型的“隐蔽工厂”幻觉！FTY 连乘的 RTY 仅 82.4%，意味着 17.6% 的产能在反复拆装重工，严重吞噬产能与现金流。',
          },
          {
            key: 'D',
            title: '增加 500 件安全成品库存以掩盖交期过长问题',
            detail: '有库存就能保证主机厂不断供。',
            mbbFeedback:
              '【Champion 驳回】增加库存会占用营运资金、掩盖质量缺陷并在发生批量泄漏时成倍放大报废规模。',
          },
        ],
        correctKey: 'B',
        takeaway: '精益抓流速与瓶颈（TOC/VSM/Little 法则），六西格玛抓波动与隐蔽工厂（RTY/CTQ），双轨协同才是 LSS 威力所在。',
        kpisAfterPass: {
          primaryLabel: '流通合格率 RTY',
          primaryValue: '82.4%（双轨立项）',
          defectLabel: '高压泄漏率 / 交期',
          defectValue: '1,920 PPM · 6.5 天',
          financeLabel: '已审计年化硬收益',
          financeValue: '待验证（双轨收益池）',
          statusNote: 'D 关口签核完成：锁定珩磨瓶颈与零泄漏安全 CTQ',
        },
        linkedTopicId: 'ch4_voc_kano_ctq',
        linkedLab: {
          labId: 'lean_toolkit',
          presetId: 'rty',
          label: '在精益计算箱复现 RTY 与利特尔法则',
        },
      },
      {
        id: 'bv_m',
        phase: 'Measure',
        phaseCode: 'M',
        phaseLabel: '测量阶段',
        gateTitle: '高压试漏计数型 MSA（Kappa 与漏检风险审计）',
        deliverableTitle: '3 名质检员 × 50 件盲测样件（含 20 件微漏基准阀）属性一致性分析结果',
        brief:
          '现场试漏采用“浸水肉眼观测气泡”方式。由于制动阀体属于汽车安全关键件，团队在 M 阶段强制开展盲测属性 MSA（Attribute Agreement Analysis），结果触目惊心。',
        dataTable: {
          caption: 'Minitab Attribute Agreement Analysis（标准参照 = 氦质谱检漏仪基准）',
          headers: ['评估维度', '实测指标值', 'AIAG 合格门槛', '风险诊断'],
          rows: [
            ['检员自身重复性 Kappa', '0.86', '≥ 0.75 (优秀 ≥0.90)', '个人判断尚可'],
            ['检员间一致性 Kappa (Between)', '0.54', '≥ 0.75', '严重不合格！'],
            ['全员 vs 基准一致性 Kappa', '0.51', '≥ 0.75', '无法区分微漏边界件'],
            ['漏判率 False Accept (β 风险)', '8.0%（放行微漏件！）', '安全件必须为 0%', '致命主机厂召回风险'],
            ['误杀率 False Reject (α 风险)', '11.5%', '< 5%', '造成大量良品误报废'],
          ],
        },
        decisionPrompt: '面对检员间 Kappa 仅 0.54、漏判率高达 8.0% 的致命结论，M 阶段必须立即执行什么措施？',
        options: [
          {
            key: 'A',
            title: '因为单人重复性 Kappa = 0.86 已达标，只需对质检员做一次口头宣导即可继续',
            detail: '个人一致性不错，加强责任心就能把漏检降下来。',
            mbbFeedback:
              '【Champion 严厉驳回】“加强责任心”永远不是六西格玛对策！肉眼看水中微气泡在 43 秒节拍下受光线、疲劳与视角限制，存在天然物理极限，8.0% 漏检随时引发车祸召回！',
          },
          {
            key: 'B',
            title: '淘汰主观肉眼看气泡，改用高精度数字差压衰减检漏仪（将计数型升级为计量型连续数据）并重新验证 Gage R&R',
            detail: '将“合格/不合格”主观目视升级为连续压降值（Pa/s），既彻底杜绝 β 漏判，又能为 A 阶段回归分析提供高信息量 Y。',
            mbbFeedback:
              '【关口签核通过】顶级的工程转化思维！升级数字差压衰减检漏仪后，实测 Gage R&R = 7.6%，安全件漏判率直降为 0%，同时获得了连续压降数据用于后续精准回归分析！',
          },
          {
            key: 'C',
            title: '把人工浸水观察时间从 43 秒延长至 120 秒，并安排双人复检',
            detail: '看得越久越不容易漏检。',
            mbbFeedback:
              '【MBB 驳回】节拍 Takt 仅 45 秒，单件看 120 秒会让试漏沦为全线最大新瓶颈，且依旧无法解决人工视觉疲劳与无连续数据的问题。',
          },
          {
            key: 'D',
            title: '忽略测量偏差，直接进入 A 阶段分析当前漏水不良品',
            detail: '先解决生产问题，检漏可以最后再改。',
            mbbFeedback:
              '【MBB 驳回】Garbage In, Garbage Out！检漏仪把 11.5% 良品错当不良、把 8% 漏水件放行，在此噪声数据上做分析只会得出完全错误的伪根因。',
          },
        ],
        correctKey: 'B',
        takeaway: '在六西格玛中，凡是安全红线或高成本计数型检验，首选将主观计数（Pass/Fail）升级为客观连续计量测量。',
        kpisAfterPass: {
          primaryLabel: '流通合格率 RTY',
          primaryValue: '86.8%（消除误杀）',
          defectLabel: '高压泄漏率 / 交期',
          defectValue: '1,180 PPM · 6.2 天',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥28 万 / 年（降误报）',
          statusNote: 'M 关口签核完成：升级数字差压检漏（GR&R 7.6%），β 漏判率归零',
        },
        linkedTopicId: 'ch5_msa_attribute',
        linkedLab: {
          labId: 'msa',
          presetId: 'kappa',
          label: '在 MSA 实验室演练 Kappa 与 α/β 错判率',
        },
      },
      {
        id: 'bv_a',
        phase: 'Analyze',
        phaseCode: 'A',
        phaseLabel: '分析阶段',
        gateTitle: '紧固扭矩回归残差审计与 PFMEA 安全红线排序',
        deliverableTitle: '电磁阀压降泄漏（Pa/s）vs 紧固扭矩（Nm）回归残差与 PFMEA 高风险项对比',
        brief:
          '拿到连续差压数据后，工程师对“紧固扭矩 X”与“泄漏压降 Y”做了简单线性回归（R² = 68%），但在残差 vs 拟合值图中发现明显的 U 形弯曲：扭矩过低导致密封圈压不紧，扭矩过高反而压溃铝阀体螺纹导致微裂纹泄漏！同时 PFMEA 列出两项待整改风险。',
        dataTable: {
          caption: 'A 阶段回归残差诊断 & PFMEA 风险排序对比表',
          headers: ['分析项 / 失效模式', '关键量化指标', 'S / O / D', 'RPN', '现象特征'],
          rows: [
            ['线性回归：压降 Y vs 扭矩 X', 'R² = 68.4%, P = 0.002', '—', '—', '残差图呈明显 U 形弯曲（极小值在 75 Nm）'],
            ['PFMEA-01：扭矩超限致阀座微裂纹泄漏', '制动失效（安全红线）', 'S=10 / O=3 / D=3', '90', '高严重度，RPN 仅 90'],
            ['PFMEA-02：阀体外壳非密封面轻微毛刺', '外观瑕疵（不影响功能）', 'S=4 / O=6 / D=6', '144', '低严重度，RPN 高达 144'],
          ],
        },
        decisionPrompt: '综合回归残差U形特征与 PFMEA 风险规则，你在 A 阶段关口如何拍板优先级与数学模型？',
        options: [
          {
            key: 'A',
            title: '按 RPN 从大到小排序，优先投入资源解决 RPN=144 的外观毛刺，并按线性模型把扭矩调到越高越好',
            detail: 'RPN 越高越先改；线性回归斜率为负，说明扭矩越大泄漏越小。',
            mbbFeedback:
              '【MBB 严厉驳回】连踩两大经典黑带死穴：① 盲目迷信 RPN 排序忽视了 `S=10` 安全红线强制优先原则；② 未看残差图导致把 U 形关系误当单调递减，调大扭矩会把铝阀体压裂造成批量爆漏！',
          },
          {
            key: 'B',
            title: '强制将 S=10（RPN=90）列为最高优先级，引入扭矩二次项建立曲线模型锁定 75.0 ± 1.5 Nm 最优窗口',
            detail: '遵循 AIAG PFMEA 安全红线优先铁律，并以残差诊断纠偏线性假设。',
            mbbFeedback:
              '【关口签核通过】展现了极高水准的统计严谨性与质量敬畏！引入二次项后模型 `R²(adj)` 跃升至 `94.2%`，残差完全随机分布，精准锁定 `75.0 ± 1.5 Nm` 零泄漏窗口。',
          },
          {
            key: 'C',
            title: '既然线性回归残差有 U 形，说明扭矩与泄漏没有关系，应彻底删除扭矩因子',
            detail: '不满足线性假设的变量说明没有相关性。',
            mbbFeedback:
              '【MBB 驳回】混淆了“无线性关系”与“无函数关系”！U 形残差恰恰证明 X 与 Y 存在极强的非线性最优甜点关系。',
          },
          {
            key: 'D',
            title: '两个问题都不改，直接加装昂贵进口密封胶带兜底',
            detail: '加辅助材料省去工艺分析成本。',
            mbbFeedback:
              '【Champion 驳回】属于事后补丁且会引入胶屑堵塞液压油路的新增 FMEA 失效模式。',
          },
        ],
        correctKey: 'B',
        takeaway: '做回归必看残差图（防曲线与离群点误判），做 FMEA 必守 S≥9 强制优先铁律（绝不可唯 RPN 论）。',
        kpisAfterPass: {
          primaryLabel: '流通合格率 RTY',
          primaryValue: '91.5%（锁定窗口）',
          defectLabel: '高压泄漏率 / 交期',
          defectValue: '310 PPM · 5.8 天',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥68 万 / 年',
          statusNote: 'A 关口签核完成：二次曲线锁定 75.0±1.5 Nm 甜点 + S=10 安全优先',
        },
        linkedTopicId: 'ch6_fishbone_fmea',
        linkedLab: {
          labId: 'anova_regression',
          presetId: 'regression',
          label: '在回归实验室体验 U 形残差与离群诊断',
        },
      },
      {
        id: 'bv_i',
        phase: 'Improve',
        phaseCode: 'I',
        phaseLabel: '改进阶段',
        gateTitle: '1 级防错互锁 + SMED 快速换模与拉动看板',
        deliverableTitle: '装配防错（Poka-Yoke）与珩磨瓶颈 SMED / 拉动系统改进方案验证表',
        brief:
          '现在要同步落地“零泄漏”与“交期压缩至 2.5 天内”两大改进。团队针对扭矩装配与珩磨瓶颈给出了实测改进结果，需要你作为黑带拍板最优工程组合。',
        dataTable: {
          caption: 'I 阶段工程改进方案实测对照表',
          headers: ['改进工位', '原状态痛点', '实施工程对策', '试产 2,000 件实测结果'],
          rows: [
            ['电磁阀扭矩装配', '普通气动扳手易打偏/漏打', '伺服拧紧枪（扭矩+转角双控）+ PLC 托盘放行互锁', '扭矩超窗自动锁死夹具，高压泄漏 0 PPM'],
            ['珩磨瓶颈换型', '内部换型 C/O = 54 分钟', 'SMED：夹具预热与对刀外置化 + 快拆定位销', '换型时间 54 min → 14 min（-74%）'],
            ['珩磨周期与在制品', '单件 C/T = 62s，前道推式 WIP 280 件', '优化进给曲线至 C/T 41s (< Takt 45s) + 设 40 件看板超市', '全线 WIP 480 → 145 件，交期 6.5 天 → 2.1 天'],
          ],
        },
        decisionPrompt: '针对扭矩防错等级与拉动补货机制，哪项工程组合最符合“源头防错 + 单件流拉动”原则？',
        options: [
          {
            key: 'A',
            title: '在扭矩工位贴醒目红色警示标语“严禁漏打超拧”（3 级提示），同时保持大批量推式生产',
            detail: '成本最低且不改动产线节拍。',
            mbbFeedback:
              '【MBB 驳回】警示标语属于最弱的人工提醒，无法阻止人为失误导致的 S=10 制动失效；大批量推式生产则让 WIP 居高不下。',
          },
          {
            key: 'B',
            title: '部署扭矩-转角 PLC 物理防错互锁（不合格不放行托盘），联动珩磨 SMED 压缩换型与看板 WIP 上限控制',
            detail: '将质量防线前移至装配瞬间，将珩磨节拍压至 Takt 45s 以下并锁死 WIP 上限。',
            mbbFeedback:
              '【关口签核通过】教科书级精益六西格玛落地！伺服拧紧 PLC 互锁直接把装配不良截杀在工位内（高压泄漏降至 0 PPM），SMED + 看板拉动使全线 RTY 跃升至 97.6%、交付周期由 6.5 天骤降至 2.1 天！',
          },
          {
            key: 'C',
            title: '只实施 SMED 提速，暂缓投入伺服拧紧互锁，等年底有预算再说',
            detail: '先把产能和交期提上去，泄漏靠后端差压检漏仪拦截即可。',
            mbbFeedback:
              '【Champion 驳回】检验不能创造质量！后端拦截依然会产生大量返工与报废成本，且未消除 S=10 失效源头。',
          },
          {
            key: 'D',
            title: '把珩磨工序外包给低价小作坊，内部只留装配线',
            detail: '外包能快速减少内部在制品数量。',
            mbbFeedback:
              '【Champion 驳回】精密微米珩磨是阀体密封核心工艺，仓促外包会导致供应链质量失控与交付周期不可控。',
          },
        ],
        correctKey: 'B',
        takeaway: '对 S≥9 安全失效必须部署 1 级/2 级物理防错互锁；精益压缩交期的核心是“瓶颈 C/T < Takt + SMED 降批量 + 看板限 WIP”。',
        kpisAfterPass: {
          primaryLabel: '流通合格率 RTY',
          primaryValue: '97.6%（+15.2%）',
          defectLabel: '高压泄漏率 / 交期',
          defectValue: '0 PPM · 2.1 天',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥165 万 / 年（待控稳）',
          statusNote: 'I 关口签核完成：PLC 互锁实现 0 PPM 泄漏，SMED+看板将交期压至 2.1 天',
        },
        linkedTopicId: 'ch10_kanban_smed_tpm',
        linkedLab: {
          labId: 'fmea_fishbone',
          label: '在 FMEA 实验室演练 S≥9 优先与降险闭环',
        },
      },
      {
        id: 'bv_c',
        phase: 'Control',
        phaseCode: 'C',
        phaseLabel: '控制阶段',
        gateTitle: '微小漂移 EWMA 预警控制与结项财务签核',
        deliverableTitle: '高能力工艺微小漂移检出力对比（X̄-R vs EWMA）与项目结项损益账本',
        brief:
          '伺服拧紧枪长期运行后，离合器与传感器可能出现 0.5σ–1.0σ 的缓慢微小漂移（尚未触及 3σ 界限，但已逼近安全窗边缘）。在 C 阶段设计 SPC 预警方案时，需对比传统休哈特 X̄-R 图与指数加权移动平均图（EWMA）的平均链长（ARL）。',
        dataTable: {
          caption: 'SPC 检出力 ARL 对比（监控 0.8σ 微小均值漂移）与财务结项审计',
          headers: ['控制方案 / 财务项', '受控误报 ARL₀', '0.8σ 漂移检出 ARL₁', '工程 / 财务结论'],
          rows: [
            ['传统休哈特 X̄ 图 (n=5)', '370', '33.4 组（响应滞后）', '对 <1.5σ 慢漂移极不敏感'],
            ['EWMA 控制图 (λ=0.20, L=2.86)', '370', '9.2 组（提速 3.6 倍！）', '提前数小时捕捉传感器缓慢漂移'],
            ['年化硬收益（取消空运 + 报废/返工归零）', '—', '财务实账审计', '+¥192 万 / 年'],
            ['扣除项目改造成本（伺服枪 + 检漏 + 夹具）', '—', '一次性 CAPEX 摊销', '-¥27 万 → 净硬收益 ¥165 万/年'],
          ],
        },
        decisionPrompt: '为了对制动阀体拧紧扭矩实现最敏锐的慢漂移预警并完成黑带项目闭环，C 阶段应签核哪项方案？',
        options: [
          {
            key: 'A',
            title: '继续只用休哈特 X̄ 图，把控制限人为收窄到 ±1.5σ 来提高灵敏度',
            detail: '把限收窄就能更快报警。',
            mbbFeedback:
              '【MBB 驳回】把休哈特控制限收窄到 ±1.5σ 会让受控误报率 α 从 0.27% 暴增至 13.4%（ARL₀ ≈ 7.5），产线每隔几批就假报警停机，很快会被现场关闭！',
          },
          {
            key: 'B',
            title: '在伺服拧紧 MES 数据流上部署 EWMA (λ=0.2) 预警图 + 分层 OCAP 校准预案，按财务净硬收益 ¥165 万正式结项',
            detail: '在保持低误报（ARL₀=370）前提下，将 0.8σ 慢漂移检出速度提升 3.6 倍。',
            mbbFeedback:
              '【项目完美结项签核】黑带典范！兼顾统计深度与精益实效：实现制动安全件 0 PPM 零泄漏、RTY 82.4%→97.6%、交期 6.5 天→2.1 天、经财务部审计净硬收益 ¥165 万/年，并建立 EWMA 预防性防退化体系。',
          },
          {
            key: 'C',
            title: '改用计数型 p 图抽检合格率，完全替代连续扭矩 SPC',
            detail: 'p 图简单易懂，一线操作员更容易接受。',
            mbbFeedback:
              '【MBB 驳回】零缺陷（0 PPM）高能力工艺下 p 图几乎全是 0 点，彻底失去过程预警能力，属于严重技术倒退。',
          },
          {
            key: 'D',
            title: '保留高库存以缓冲未来可能出现的任何设备故障',
            detail: '多备库存最省心。',
            mbbFeedback:
              '【Champion 驳回】一旦放开看板 WIP 上限，交期会迅速反弹回 6 天以上，吞噬精益改进成果。',
          },
        ],
        correctKey: 'B',
        takeaway: '高能力工艺防缓慢退化首选 EWMA/CUSUM（在保持低误报的同时大幅缩短微小偏移 ARL₁），而非盲目收窄休哈特控制限。',
        kpisAfterPass: {
          primaryLabel: '流通合格率 RTY',
          primaryValue: '97.6%（稳态锁定）',
          defectLabel: '高压泄漏率 / 交期',
          defectValue: '0 PPM · 2.1 天',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥165 万 / 年',
          statusNote: '全周期 LSS 黑带结项通过 · EWMA 自动监控与拉动看板长效运行',
        },
        linkedTopicId: 'ch8_spc_attribute_advanced',
        linkedLab: {
          labId: 'spc',
          label: '在 SPC 实验室对比 ARL 检出曲线',
        },
      },
    ],
  },
  {
    id: 'hospital_imaging_tat',
    code: 'BB-CASE-03',
    beltTag: '黑带实战 · 服务业与医疗流程',
    industry: '三甲医院急诊卒中中心 · MRI 影像报告周转',
    title: '急诊 MRI 报告周转周期（TAT）服务六西格玛项目',
    subtitle: '打破服务业右偏长尾瓶颈：贯通 SERVQUAL 差距诊断、分级一致性 Kappa、Box-Cox 非正态能力、并行分诊与 I-MR 闭环',
    coverImage: '/src/assets/images/case_hospital_service_1797490063526.jpg',
    coverAlt: '现代化三甲医院急诊影像控制室与多屏诊断工作站',
    baselineKpis: {
      primaryLabel: '急诊报告中位 TAT / P90',
      primaryValue: '64 min · P90 118 min',
      defectLabel: '超时率（>45 min 红线）',
      defectValue: '34.2%（1.9σ）',
      financeLabel: '已审计年化硬收益',
      financeValue: '¥0 万 / 年',
      statusNote: '卒中黄金溶栓窗口延迟 + 急诊留观床位周转受阻（设备日均有效扫描仅 61%）',
    },
    targetSummary: '目标：超时率 < 5.0% · P90 ≤ 42 min · 急诊 MRI 日产能 +28% · 年化硬收益 ¥186 万',
    gates: [
      {
        id: 'hosp_d',
        phase: 'Define',
        phaseCode: 'D',
        phaseLabel: '界定阶段',
        gateTitle: 'SERVQUAL 差距诊断与服务 CTQ 界定',
        deliverableTitle: '急诊科医患 SERVQUAL 调研与近 90 天 1,840 例 MRI 周转基线',
        brief:
          '医院急诊部投诉“MRI 报告出得太慢，耽误卒中黄金溶栓时间”。放射科主任认为“3.0T 磁共振扫描物理时间没法再压，唯一出路是花 1,800 万新买一台设备”。你在 D 阶段采集了 SERVQUAL 五维度打分与全流程时间切分数据。',
        dataTable: {
          caption: '急诊 MRI 报告周转（开单 → 签发报告）现状分解与 SERVQUAL 差距',
          headers: ['流程环节 / SERVQUAL 维度', '实测均值 / 得分', 'P90 长尾 / 期望值', '占比 / 差距诊断'],
          rows: [
            ['1. 预约登记与禁忌症筛查等待', '24.6 min', '52.0 min', '非增值等待占比 38%'],
            ['2. 实际 MRI 扫描成像时间 (VA)', '14.2 min', '17.5 min', '纯增值时间仅占 22%'],
            ['3. 影像归档排队与医生写报告', '25.2 min', '48.5 min', '批处理积压占比 40%'],
            ['SERVQUAL 响应性 (Responsiveness)', '实测 3.1 / 5.0', '期望 4.8 / 5.0', '差距5 = -1.7（最大痛点）'],
          ],
        },
        decisionPrompt: '基于上述服务流程切分与 SERVQUAL 数据，你在 D 阶段关口评审中应如何确立项目焦点？',
        options: [
          {
            key: 'A',
            title: '支持新购 1,800 万 MRI 设备，把物理扫描速度作为唯一突破口',
            detail: '设备硬件提速最直接，可以一劳永逸解决排队问题。',
            mbbFeedback:
              '【Champion 驳回】严重误判瓶颈！数据清楚显示纯扫描增值时间（VA）仅 14.2 分钟（占 22%），高达 78% 的时间耗散在登记筛查等待与报告批处理排队上，买新机器根本消除不了流程浪费！',
          },
          {
            key: 'B',
            title: '锁定服务 CTQ 为“急诊开单至报告签发 TAT ≤ 45 min”，聚焦消除 78% 非增值等待与响应性差距5',
            detail: '将高危卒中/胸痛与普通急诊分流边界写入章程，冻结盲目设备采购。',
            mbbFeedback:
              '【关口签核通过】典范级服务业六西格玛界定！精准识别出 SERVQUAL 差距5 中最大的“响应性”缺口，并将 78% 非增值等待（前段筛查排队 + 后段报告积压）锁定为攻坚靶心。',
          },
          {
            key: 'C',
            title: '把平均 TAT 64 分钟作为唯一考核指标，忽略 P90 长尾 118 分钟',
            detail: '均值下降就代表整体医疗服务效率提升。',
            mbbFeedback:
              '【MBB 驳回】服务业时间分布严重右偏（长尾）！病人投诉和医疗纠纷往往发生在 P90/P95 极端等待区间，只看均值会掩盖大量超时高危病例。',
          },
          {
            key: 'D',
            title: '将项目范围扩大至全院门诊 CT、超声、核医学科所有影像检查',
            detail: '同步整改所有影像科室可提升医院综合排名。',
            mbbFeedback:
              '【MBB 驳回】典型范围蔓延（Scope Creep）。先聚焦急诊 MRI 高危通道跑通方法论并闭环验证，再向 CT 与门诊推广复制。',
          },
        ],
        correctKey: 'B',
        takeaway: '服务业六西格玛的突破口往往不在“硬件增值环节”，而在占总周期 70%–85% 的排队、信息传递与批处理等待。',
        kpisAfterPass: {
          primaryLabel: '急诊报告中位 TAT / P90',
          primaryValue: '64 min · P90 118 min（锁定）',
          defectLabel: '超时率（>45 min 红线）',
          defectValue: '34.2%（基线审计）',
          financeLabel: '已审计年化硬收益',
          financeValue: '规避 ¥1,800万盲目采购',
          statusNote: 'D 关口签核完成：锁定 78% 非增值等待，聚焦急诊 MRI 45 分钟红线',
        },
        linkedTopicId: 'ch5_service_servqual',
        linkedLab: {
          labId: 'lean_toolkit',
          presetId: 'littles_law',
          label: '在精益计算箱验证利特尔法则与等待周期',
        },
      },
      {
        id: 'hosp_m',
        phase: 'Measure',
        phaseCode: 'M',
        phaseLabel: '测量阶段',
        gateTitle: '急诊优先分级计数型 MSA（Fleiss Kappa）与数据完整性审计',
        deliverableTitle: '4 名分诊护士/值班技师 × 60 份急诊申请单优先分级一致性评估',
        brief:
          '团队在 M 阶段抽检发现，急诊申请单的“危急（一级）/ 紧急（二级）/ 普通急诊（三级）”分级全凭个人经验，导致大量普通急诊插队占用了卒中危急通道，且 HIS 系统时间节点存在手工补录现象。',
        dataTable: {
          caption: 'Minitab Attribute Agreement Analysis（4 名分诊员 vs 主任医师黄金标准）',
          headers: ['评估指标', '实测值', 'AIAG / 临床门槛', '诊断结论'],
          rows: [
            ['分诊员自身重复性 Kappa', '0.78', '≥ 0.75', '个人习惯尚稳'],
            ['分诊员间一致性 Fleiss Kappa', '0.46', '≥ 0.75', '跨班次标准严重分裂'],
            ['全员 vs 临床黄金标准 Kappa', '0.42', '≥ 0.75', '大量普通急诊被误标为一级危急'],
            ['一级危急误标率（假阳性插队）', '29.5%', '< 5%', '虚假插队挤爆绿色通道'],
          ],
        },
        decisionPrompt: '面对分诊员间 Kappa = 0.46 且 29.5% 普通申请单被误标为一级危急，M 阶段应优先采取什么行动？',
        options: [
          {
            key: 'A',
            title: 'Kappa 是制造业零件检验工具，医疗服务主观性强，直接跳过 MSA 进入分析阶段',
            detail: '医生和护士的临床判断本就有差异，强求一致性不现实。',
            mbbFeedback:
              '【MBB 驳回】极其危险的误区！正因为服务业依赖人工判断，计数型 MSA（Kappa）才更关键。近三成虚假插队本身就是打乱排程的最大噪声源！',
          },
          {
            key: 'B',
            title: '制定明确的操作性定义（危急症状清单），在电子医嘱系统嵌入结构化强制勾选规则并复测至 Kappa ≥ 0.85，同时启用扫码自动采集时间戳',
            detail: '将模糊口头分级变为客观结构化标准，并用系统自动戳记取代手工补录。',
            mbbFeedback:
              '【关口签核通过】精准治理服务业测量系统！固化危急分级操作性定义并上线医嘱结构化勾选后，复测全员 vs 黄金标准 Kappa 跃升至 0.89，虚假一级插队直降为 3.1%，P90 等待时间当即先降了 22 分钟！',
          },
          {
            key: 'C',
            title: '取消优先分级制度，所有急诊病人严格按先来后到排队扫描',
            detail: '先来后到最公平，完全不需要做分级判断。',
            mbbFeedback:
              '【Champion 驳回】违背临床急救伦理！急性脑卒中每延误 1 分钟损失约 190 万个神经元，绝不可与普通扭伤混排。',
          },
          {
            key: 'D',
            title: '把分诊员扣绩效罚款，要求他们自行背诵分级口诀',
            detail: '奖惩机制能立刻提升准确性。',
            mbbFeedback:
              '【MBB 驳回】系统没有清晰的操作性定义与防错规则，单纯罚款只会引发推诿与防御性全部标“危急”的逆向激励。',
          },
        ],
        correctKey: 'B',
        takeaway: '服务业测量系统的核心杀手是“缺乏操作性定义”和“手工补录时间戳”：必须先用结构化标准拉高 Kappa，再信任流程数据。',
        kpisAfterPass: {
          primaryLabel: '急诊报告中位 TAT / P90',
          primaryValue: '55 min · P90 96 min',
          defectLabel: '超时率（>45 min 红线）',
          defectValue: '24.8%（-9.4%）',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥36 万 / 年（快赢）',
          statusNote: 'M 关口签核完成：分诊 Kappa 0.42 → 0.89，HIS 自动采集精准时间戳',
        },
        linkedTopicId: 'ch5_msa_attribute',
        linkedLab: {
          labId: 'msa',
          presetId: 'kappa',
          label: '在 MSA 实验室演练多评价员 Kappa 一致性',
        },
      },
      {
        id: 'hosp_a',
        phase: 'Analyze',
        phaseCode: 'A',
        phaseLabel: '分析阶段',
        gateTitle: '非正态右偏分布 Box-Cox 能力评估与关键根因验证',
        deliverableTitle: 'TAT 正态性检验（AD 检验）及 3 项候选根因的非参数/回归验证表',
        brief:
          '采集到干净的自动时间戳数据后，Minitab 显示急诊 TAT 呈强烈右偏分布（Anderson-Darling P < 0.005，偏度 = +1.84）。一名绿带成员直接套用正态公式算出 Ppk = 0.28 并提出直接用双样本 t 检验对比白班/夜班，同时数据暴露出三大显著延迟源。',
        dataTable: {
          caption: 'A 阶段 TAT 分布检验与分层根因验证摘要（USL = 45 min，单边上规格）',
          headers: ['分析检验项', '统计量 / P 值', '实测影响幅度', '工程解读'],
          rows: [
            ['Anderson-Darling 正态性检验', 'AD = 14.82, P < 0.005', '显著右偏（需 Box-Cox λ=0.18）', '不可直接套用正态 Ppk 公式'],
            ['金属植入物禁忌症二次折返', 'Chi-Square P = 0.000', '发生率 19%，单次额外延误 +31 min', '急诊室未初筛，推到机房门口才返工'],
            ['阅片医生“攒够 8 份批量写报告”', 'Mann-Whitney P = 0.000', '单份报告净写 4.5 min，攒批排队 +24 min', '批处理导致利特尔法则 WIP 暴增'],
            ['白班 vs 夜班扫描设备物理速度', 'Mann-Whitney P = 0.614', '中位差仅 0.4 min（不显著）', '推翻“夜班技师手慢”的主观臆断'],
          ],
        },
        decisionPrompt: '针对严重右偏的非正态周期数据与验证表，A 阶段最严谨的统计与根因决策是？',
        options: [
          {
            key: 'A',
            title: '把所有超过 90 分钟的右偏长尾病例当“异常离群点”删掉，使数据变成正态后再算 Cpk',
            detail: '删除极端值可以让分布更干净，方便套用标准公式。',
            mbbFeedback:
              '【MBB 严厉驳回】学术造假级大忌！超过 90 分钟的病例恰恰是金属禁忌症折返与攒批积压的真实临床痛点，删掉长尾就是掩耳盗铃！',
          },
          {
            key: 'B',
            title: '用 Box-Cox 转换（或对数正态/非参数百分位法）准确评估单边上规格能力，并用 Mann-Whitney 锁定两大真因：前置禁忌症折返与后置阅片攒批',
            detail: '同时依据 P = 0.614 正式排除“夜班技师手慢”伪假设，避免错误归因。',
            mbbFeedback:
              '【关口签核通过】统计功底扎实！既遵守了非正态数据（AD P<0.005）严禁硬套正态 Ppk 的铁律，又通过假设检验一举锁定了占比超 82% 延误方差的两大关键少数（Vital Few）真因。',
          },
          {
            key: 'C',
            title: '忽略 AD 检验 P < 0.005，继续用普通双样本 t 检验与正态 Ppk 汇报以节省解释成本',
            detail: '中心极限定理保证了任何数据都可以直接用正态 Ppk。',
            mbbFeedback:
              '【MBB 驳回】混淆了“样本均值的分布（CLT）”与“个体观测值的分布（过程能力）”！过程能力衡量的是个体是否超 USL，个体数据右偏时强行用正态公式会严重错估真实超时率。',
          },
          {
            key: 'D',
            title: '尽管白夜班 P = 0.614 不显著，仍加强对夜班技师的技能考核',
            detail: '临床经验说明夜班更容易疲劳，先改夜班没错。',
            mbbFeedback:
              '【Champion 驳回】违背“以数据说话”原则，把宝贵的管理资源浪费在统计证实无显著差异的假因上。',
          },
        ],
        correctKey: 'B',
        takeaway: '周期时间（Cycle Time / TAT）天然呈右偏非正态：评价能力必须用 Box-Cox/Johnson 转换或分布拟合，对比中位数首选 Mann-Whitney 等非参数检验。',
        kpisAfterPass: {
          primaryLabel: '急诊报告中位 TAT / P90',
          primaryValue: '52 min · P90 89 min',
          defectLabel: '超时率（>45 min 红线）',
          defectValue: '21.4%（真因锁定）',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥58 万 / 年',
          statusNote: 'A 关口签核完成：Box-Cox 建模精准度量长尾，锁定禁忌症折返 + 攒批积压双真因',
        },
        linkedTopicId: 'ch5_nonnormal_service',
        linkedLab: {
          labId: 'capability',
          presetId: 'off_center',
          label: '在过程能力实验室对比单边规格 Ppk',
        },
      },
      {
        id: 'hosp_i',
        phase: 'Improve',
        phaseCode: 'I',
        phaseLabel: '改进阶段',
        gateTitle: '并行前置准备 + 单件流阅片拉动试点（Pilot）',
        deliverableTitle: '精益流程重构（并行作业 + 限制 WIP 单件流 + 结构化报告模板）30 天试点对照',
        brief:
          '针对“机房门口才发现金属禁忌症折返”和“医生攒够 8 份批量写报告”两大真因，团队设计了零 CAPEX 的精益流程重构，并开展为期 30 天的试点（Pilot，n = 610 例急诊 MRI）。',
        dataTable: {
          caption: 'I 阶段精益重构试点实测对照表（改进前 vs 改进后 30 天）',
          headers: ['改进举措', '改进前机制', '改进后精益机制', '试点实测收益'],
          rows: [
            ['1. 禁忌症前置防错 + 并行转运', '推到 MRI 机房门口才口头询问金属物', '急诊开单同步推送电子防错核查单 + 预检换衣间并行准备（外部作业化）', '禁忌症折返率 19% → 0.8%，前段等待 -17.4 min'],
            ['2. 阅片单件流（One-Piece Flow）', '医生攒够 8 份影像再集中写报告（WIP=8）', '取消攒批，建立“扫描完成即弹窗推送”单件流，限定待签 WIP 上限 ≤ 2 例', '后段报告等待 25.2 → 7.8 min（-69%）'],
            ['3. 高频急诊结构化语音模板', '自由手打描述耗时长且易漏关键阴性征象', '卒中/外伤/急腹症 12 套结构化模板 + 语音录入', '单份净写报告 4.5 → 2.6 min，报告完整度 99.6%'],
            ['全流程试点总计', '中位 64 min · P90 118 min · 超时 34.2%', '中位 29 min · P90 40 min · 超时 3.8%', '设备日有效扫描利用率 61% → 86%（+25%）'],
          ],
        },
        decisionPrompt: '依据利特尔法则（TAT = WIP / 产出率）与试点数据，I 阶段应如何决策推广方案？',
        options: [
          {
            key: 'A',
            title: '把“攒够 8 份写报告”改成“攒够 4 份写报告”，既保留医生批处理习惯又减少一半等待',
            detail: '折中方案阻力最小，不需要改造 PACS 推送逻辑。',
            mbbFeedback:
              '【MBB 驳回】妥协式改进！攒 4 份仍会制造约 12 分钟的纯排队浪费，导致 P90 仍超过 45 分钟临床溶栓红线，无法达标！',
          },
          {
            key: 'B',
            title: '固化三项协同重构（禁忌症前置并行防错 + PACS 单件流 WIP≤2 限流 + 结构化模板），以 30 天统计显著试点数据签核全急诊推广',
            detail: '零硬件投入将 P90 从 118 min 压缩至 40 min、超时率降至 3.8%，同时释放 25% 磁共振机时产能。',
            mbbFeedback:
              '【关口签核通过】教科书级服务精益六西格玛重构！用 SMED 外部化思想（前置预检）和利特尔法则单件流（压低 WIP），一分设备钱没花就把 P90 压进 40 分钟、设备日产能提升 25% 以上！',
          },
          {
            key: 'C',
            title: '跳过 30 天小范围试点，直接连夜在全院 4 个院区同步强制切换新流程',
            detail: '试点太慢，全院一步到位见效更快。',
            mbbFeedback:
              '【Champion 驳回】医疗临床流程涉及生命安全，未经小范围试点（Pilot）与 FMEA 风险演练就全院切换，一旦 IT 弹窗堵塞或模板漏项将酿成重大医疗安全事故！',
          },
          {
            key: 'D',
            title: '取消结构化报告模板，仅靠增加两名专职值班医生硬扛积压',
            detail: '加人手是最稳妥的医院传统做法。',
            mbbFeedback:
              '【财务总监驳回】不消除攒批浪费和前置返工而盲目加编，只会推高长期人力固定成本且无法解决患者在机房门口的等待。',
          },
        ],
        correctKey: 'B',
        takeaway: '医疗与服务业最强大的改进杠杆是“SMED 并行前置 + 单件流压低 WIP + 标准化模板防错”，常能以极低投入释放 20%–35% 隐形产能。',
        kpisAfterPass: {
          primaryLabel: '急诊报告中位 TAT / P90',
          primaryValue: '29 min · P90 40 min（达标）',
          defectLabel: '超时率（>45 min 红线）',
          defectValue: '3.8%（-88.9%）',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥186 万 / 年（待控稳）',
          statusNote: 'I 关口签核完成：30 天试点 P90 = 40 min，释放 25% MRI 有效机时产能',
        },
        linkedTopicId: 'ch10_vsm_littles_law',
        linkedLab: {
          labId: 'lean_toolkit',
          presetId: 'littles_law',
          label: '在精益计算箱仿真 WIP 限流与 TAT 压缩',
        },
      },
      {
        id: 'hosp_c',
        phase: 'Control',
        phaseCode: 'C',
        phaseLabel: '控制阶段',
        gateTitle: '数字安灯（Andon）+ I-MR 过程监控与医院财务硬收益结项',
        deliverableTitle: '急诊影像科长期控制计划、PACS 升级预警规则与医院运营财务审计表',
        brief:
          '改进上线 90 天后，急诊 MRI 超时率稳定在 3.6%，但历史经验表明医院流程极易在轮转医师换届后“回退老习惯”。现进入最终结项关口（Control Tollgate），需确认防回退机制与医院财务部认可的真实硬收益。',
        dataTable: {
          caption: 'C 阶段服务控制计划与医院财务审计结项单',
          headers: ['控制模块 / 财务项', '固化措施 / 收益来源', '量化标准 / 金额', '责任归属'],
          rows: [
            ['PACS 实时电子安灯 (Andon)', '单份扫描完成超 10 分钟未签发自动黄灯、超 15 分钟自动红灯推送二线主任', '实时拦截单件流退回攒批', '放射科住院总'],
            ['每周 I-MR 转换数据控制图', '对 Box-Cox 转换后的每日 P90 TAT 绘 I-MR 图，触发失控即启动 OCAP 复盘', '受控稳态监控 + 月度轮转培训准入', '质控办 + 科主任'],
            ['年化硬收益（释放机时增收 + 减少留观超时损耗）', '3.0T MRI 有效扫描利用率 61%→86%，在不新增设备下日均多承接 9 例常规检查', '+¥204 万 / 年（财务实账）', '医院运营财务部'],
            ['一次性 IT 改造支出扣除', 'HIS 电子禁忌症核查防错 + PACS 实时弹窗与安灯看板开发', '-¥18 万 → 净硬收益 ¥186 万/年', '信息科 + 财务部'],
          ],
        },
        decisionPrompt: '在医院运营委员会最终结项评审（C 关口）中，哪项方案既能彻底杜绝轮转换届后的流程反弹，又符合财务审计铁律？',
        options: [
          {
            key: 'A',
            title: '把“规避了 1,800 万新设备采购”直接全额记作当年 1,800 万净硬收益发放团队奖金',
            detail: '确实帮医院省下了 1,800 万预算，理应计入项目硬收益。',
            mbbFeedback:
              '【财务总监驳回】重大财务口径混淆！未实际发生的资本支出属于“成本规避（Cost Avoidance）”，只能在结项报告中单独列示，绝不可混入损益表年度净硬收益（Hard Savings ¥186 万）！',
          },
          {
            key: 'B',
            title: '部署 PACS 实时电子安灯 + 转换后 I-MR 周监控与 OCAP 升级预案，将结构化模板纳入轮转医师上岗准入，按财务净硬收益 ¥186 万正式结项移交',
            detail: '同时在结项汇报中将“规避 ¥1,800 万 CAPEX”作为成本规避单独标注，移交放射科与急诊科双流程所有者。',
            mbbFeedback:
              '【项目完美结项签核】顶级服务业黑带项目典范！用实时电子安灯和系统防错取代“靠自觉”，严守财务硬收益（¥186 万/年）与成本规避（¥1,800 万）的边界，正式完成医疗流程长效闭环！',
          },
          {
            key: 'C',
            title: '项目已达标，撤掉 PACS 超时弹窗以免打扰医生专心阅片，改为每半年抽查一次病历',
            detail: '减少系统提醒能降低医生警报疲劳。',
            mbbFeedback:
              '【MBB 驳回】每半年事后抽查毫无预防力，一旦轮转医师换届且失去实时安灯提示，两个月内就会悄悄退回“攒批写报告”的旧习惯！',
          },
          {
            key: 'D',
            title: '继续保留黑带专职驻场每日人工催促医生签报告',
            detail: '黑带亲自盯场效果最好。',
            mbbFeedback:
              '【Champion 驳回】违背 C 阶段“去黑带化”移交原则，依赖个人催促的流程一旦黑带调离就会立即崩塌。',
          },
        ],
        correctKey: 'B',
        takeaway: '服务业控制阶段的黄金组合是“系统防错 + 实时电子安灯（Andon）+ SPC 周期监控”，结项财务必须严格区分损益硬收益与资本成本规避。',
        kpisAfterPass: {
          primaryLabel: '急诊报告中位 TAT / P90',
          primaryValue: '28 min · P90 39 min（稳态）',
          defectLabel: '超时率（>45 min 红线）',
          defectValue: '3.6%（3.3σ 跃升）',
          financeLabel: '已审计年化硬收益',
          financeValue: '¥186 万 / 年',
          statusNote: '全周期医疗 LSS 黑带结项通过 · 实时电子安灯与单件流长效运行',
        },
        linkedTopicId: 'ch8_control_plan_sop',
        linkedLab: {
          labId: 'spc',
          presetId: 'spc_stable',
          label: '在 SPC 实验室演练受控稳态监控',
        },
      },
    ],
  },
];

