import type { FormulaBlock } from '../types';

/**
 * 全部 50 个 CAQ 六西格玛考点的标准公式块目录。
 * 规则：
 * 1. 每条代数公式独占一个标准 LaTeX 块（禁止用分号连写多条公式）。
 * 2. 符号定义、适用条件与边界说明放在独立 note 字段中。
 * 3. 非代数类的管理流程与框架模型使用 steps 节点链清晰呈现。
 */
export const TOPIC_FORMULA_BLOCKS: Record<string, FormulaBlock[]> = {
  // ==================== 第1章 六西格玛管理概论 ====================
  ch1_philosophy: [
    {
      label: '过程响应基本模型',
      latex: 'Y = f(X_1, X_2, \\dots, X_k) + \\varepsilon',
      note: 'Y 为关键质量输出（CTQ），X 为可控关键输入因子，ε 为不可控随机噪声。',
    },
    {
      label: '长期与短期西格玛水平换算（1.5σ 漂移假设）',
      latex: 'Z_{\\text{LT}} = Z_{\\text{ST}} - 1.5',
      note: '摩托罗拉经验漂移假设：过程长期受换批、刀具磨损、环境波动影响，均值相对规格中心偏移约 1.5σ。',
    },
    {
      label: '6σ 长期百万机会缺陷数（3.4 DPMO）',
      latex: '\\text{DPMO}_{6\\sigma} = \\bigl[1 - \\Phi(4.5)\\bigr] \\times 10^6 \\approx 3.4',
      note: '对应短期 Z_ST = 6.0、长期 Z_LT = 4.5 的单侧尾概率，长期良率达 99.99966%。',
    },
  ],
  ch1_org_roles: [
    {
      label: '六西格玛推进组织层级',
      steps: ['执行领导层', '倡导者 (Champion)', '黑带大师 (MBB)', '黑带 (BB)', '绿带 (GB)', '项目成员'],
      note: '倡导者负责战略对齐、项目审批与跨部门壁垒消除；MBB 负责方法论把关；BB 专职主导复杂项目；GB 兼职推进局部改善。',
    },
  ],
  ch1_methodology: [
    {
      label: 'DMAIC 现有过程改进路径',
      steps: ['Define (界定)', 'Measure (测量)', 'Analyze (分析)', 'Improve (改进)', 'Control (控制)'],
      note: '用于突破性改善现有流程或产品的缺陷与波动。',
    },
    {
      label: 'DFSS 六西格玛设计路径（DMADV / IDDOV）',
      steps: ['Define (界定)', 'Measure (测量)', 'Analyze (分析)', 'Design (设计)', 'Verify (验证)'],
      note: '适用于全新产品/流程研发，或现有流程已触及约 5σ 固有设计天花板时。',
    },
  ],
  ch1_lean_six_sigma: [
    {
      label: '精益八大浪费（DOWNTIME）',
      steps: ['缺陷 (D)', '过量生产 (O)', '等待 (W)', '未发挥才智 (N)', '搬运 (T)', '库存 (I)', '多余动作 (M)', '过度加工 (E)'],
      note: '精益主攻消除非增值浪费、压缩前置期；六西格玛主攻降低过程变异 σ，两者融合实现速度与质量并进。',
    },
  ],

  // ==================== 第2章 过程管理与绩效度量 ====================
  ch2_bsc_stakeholder: [
    {
      label: '平衡计分卡（BSC）因果驱动链',
      steps: ['学习与成长（领先驱动）', '内部业务流程', '客户维度', '财务结果（滞后指标）'],
      note: '将公司顶层战略层层分解为可衡量的部门 KPI 与六西格玛项目 CTQ。',
    },
    {
      label: '项目绩效指标平衡组合',
      steps: ['主要指标 (Primary Metric)', '次要 / 约束指标 (Secondary Metric)'],
      note: '主要指标衡量核心改善目标（如良率），约束指标防止局部优化伤害其他维度（如成本、交期或安全）。',
    },
  ],
  ch2_metrics_rty: [
    {
      label: '单位缺陷数（DPU）',
      latex: '\\text{DPU} = \\frac{D}{U}',
      note: 'D 为总缺陷数，U 为检验总单位数。',
    },
    {
      label: '单位机会缺陷数（DPO）与百万机会缺陷数（DPMO）',
      latex: '\\begin{aligned} \\text{DPO} &= \\frac{D}{U \\times O} \\\\[6pt] \\text{DPMO} &= \\text{DPO} \\times 10^6 \\end{aligned}',
      note: 'O 为单个产品或服务单元内的缺陷机会数。',
    },
    {
      label: '单工序首次通过率（FTY）',
      latex: '\\text{FTY}_i = \\frac{\\text{投入数} - \\text{报废数} - \\text{返工数}}{\\text{投入数}}',
      note: 'FTY 严格扣除“隐蔽工厂”中的返工量，区别于仅看终检合格的传统合格率（FPY/最终良率）。',
    },
    {
      label: '流通合格率（RTY）及其泊松近似',
      latex: '\\text{RTY} = \\prod_{i=1}^{m} \\text{FTY}_i \\approx e^{-\\text{DPU}_{\\text{total}}}',
      note: 'm 为串联工序总数；RTY 完整揭示多工序串联后的真实一次直通水平。',
    },
  ],
  ch2_customer_benchmark: [
    {
      label: '标杆绩效差距（Benchmarking Gap）',
      latex: '\\text{Gap} = \\text{行业标杆水平} - \\text{组织当前基线}',
      note: '标杆管理包含内部标杆、竞争标杆、职能标杆与通用标杆四类，跨行业职能标杆往往最具突破价值。',
    },
  ],
  ch2_copq_finance: [
    {
      label: '总质量成本（COQ）四分结构',
      latex: '\\text{COQ} = C_{\\text{预防}} + C_{\\text{鉴定}} + C_{\\text{内部故障}} + C_{\\text{外部故障}}',
      note: '劣质成本（COPQ）通常涵盖内部故障成本、外部故障成本以及超出必要限度的鉴定成本。',
    },
    {
      label: '净现值（NPV）',
      latex: '\\text{NPV} = \\sum_{t=1}^{n} \\frac{\\text{CF}_t}{(1 + r)^t} - I_0',
      note: 'CF_t 为第 t 期净现金流，r 为折现率，I_0 为初始投资；NPV > 0 说明项目创造正向经济价值。',
    },
    {
      label: '投资回报率（ROI）',
      latex: '\\text{ROI} = \\frac{\\text{项目净收益}}{\\text{总投入成本}} \\times 100\\%',
      note: '硬收益（Hard Savings）直接体现于损益表，需由财务部门签字核准。',
    },
  ],

  // ==================== 第3章 六西格玛项目管理 ====================
  ch3_project_charter: [
    {
      label: '项目目标 SMART 准则',
      steps: ['Specific (具体)', 'Measurable (可测)', 'Achievable (可达)', 'Relevant (相关)', 'Time-bound (有时限)'],
      note: '项目章程核心六要素：商业论证、问题陈述、SMART 目标、项目范围、里程碑计划与团队角色。',
    },
  ],
  ch3_team_change: [
    {
      label: 'Beckhard-Harris 变革方程',
      latex: 'D \\times V \\times F > R',
      note: 'D = 对现状的不满（Dissatisfaction），V = 清晰愿景（Vision），F = 可行第一步（First Steps），R = 变革阻力（Resistance）。任意一项为零，变革都将停滞。',
    },
    {
      label: 'Tuckman 团队发展五阶段',
      steps: ['形成期 (Forming)', '震荡期 (Storming)', '规范期 (Norming)', '成熟期 (Performing)', '解散期 (Adjourning)'],
      note: '震荡期冲突最为激烈，领导者需以事实数据引导共识而非压制分歧。',
    },
  ],
  ch3_planning_tools: [
    {
      label: 'PERT 三点估计期望工期',
      latex: 'T_e = \\frac{T_o + 4 T_m + T_p}{6}',
      note: 'T_o 为乐观时间，T_m 为最可能时间，T_p 为悲观时间。',
    },
    {
      label: 'PERT 活动工期方差',
      latex: '\\sigma^2 = \\left(\\frac{T_p - T_o}{6}\\right)^2',
      note: '关键路径（CPM）总方差等于关键路径上各独立活动方差之和，总标准差为总方差开平方。',
    },
  ],

  // ==================== 第4章 界定阶段（Define） ====================
  ch4_process_map_vsm: [
    {
      label: '过程周期效率（PCE）',
      latex: '\\text{PCE} = \\frac{\\text{增值时间 (VA)}}{\\text{总前置期 (Lead Time)}} \\times 100\\%',
      note: '传统制造与办公流程的 PCE 往往低于 5%–10%，消除等待与在制品积压是提速核心。',
    },
  ],
  ch4_voc_kano_ctq: [
    {
      label: '客户之声到关键质量特性转化链（VOC → CTQ）',
      steps: ['VOC（客户原始定性诉求）', '关键驱动因素 (Driver)', 'CTQ（可量化指标 + 规格限 USL/LSL）'],
      note: 'Kano 模型将需求分为基本型（必须有）、期望型（越多越好）与魅力型（惊喜点），随时间推移魅力型会向基本型演化。',
    },
  ],
  ch4_sipoc: [
    {
      label: 'SIPOC 宏观流程图推荐构建顺序',
      steps: ['P 流程 (4–7步)', 'O 输出', 'C 顾客', 'I 输入', 'S 供应商'],
      note: '先锁定过程起点与终点（P），再向下游定义输出与顾客（O→C），最后向上游追溯输入与供应商（I→S）。',
    },
  ],
  ch4_problem_smart_tracking: [
    {
      label: '合格问题陈述四要素',
      steps: ['时间窗口', '发生位置与对象', '量化严重度（基线 vs 目标）', '业务与财务影响'],
      note: '铁律：问题陈述必须保持客观中立，严禁预设根本原因或提前写入解决方案。',
    },
  ],

  // ==================== 第5章 测量阶段（Measure） ====================
  ch5_data_collection: [
    {
      label: '数据收集与抽样设计链',
      steps: ['明确操作定义', '选择数据类型（计量优先）', '确定抽样策略（分层/随机/子组）', 'MSA 验证数据可信度'],
      note: '系统抽样（等距抽样）必须避开与设备或班次固有周期同频共振；分层抽样按各层比例分配样本量。',
    },
  ],
  ch5_distributions_clt: [
    {
      label: '中心极限定理（样本均值的抽样分布与标准误）',
      latex: '\\begin{aligned} \\bar{X} &\\sim N\\!\\left(\\mu,\\, \\frac{\\sigma^2}{n}\\right) \\\\[6pt] \\text{SE} &= \\frac{\\sigma}{\\sqrt{n}} \\end{aligned}',
      note: '即使总体非正态，只要样本量 n 足够大（通常 n ≥ 30），样本均值 X̄ 近似服从正态分布。',
    },
    {
      label: '二项分布期望与方差（不合格品数）',
      latex: '\\begin{aligned} E(X) &= np \\\\[4pt] \\text{Var}(X) &= np(1 - p) \\end{aligned}',
      note: '适用于固定试验次数 n、相互独立、单次不良率恒为 p 的计数型场景。',
    },
    {
      label: '泊松分布期望与方差（单位缺陷数）',
      latex: '\\begin{aligned} E(X) &= \\lambda \\\\[4pt] \\text{Var}(X) &= \\lambda \\end{aligned}',
      note: '适用于单位面积、单位长度或单位时间内的稀有缺陷计数，核心特征是均值与方差相等。',
    },
  ],
  ch5_msa_variable: [
    {
      label: '测量系统总方差分解（ANOVA 法）',
      latex: '\\sigma_{\\text{Total}}^2 = \\sigma_{\\text{Part}}^2 + \\sigma_{\\text{GRR}}^2',
      note: '总观测波动由真实零件间波动与测量系统波动两部分独立叠加而成。',
    },
    {
      label: 'Gage R&R 方差构成（重复性 + 再现性）',
      latex: '\\sigma_{\\text{GRR}}^2 = \\sigma_{\\text{EV}}^2 + \\sigma_{\\text{AV}}^2',
      note: 'EV 为设备变异（重复性，同一人同量具多次测同件），AV 为评价人变异（再现性，含评价人与零件交互作用）。',
    },
    {
      label: '研究变异百分比（%GRR / %SV）',
      latex: '\\%\\text{GRR}(\\text{SV}) = \\frac{\\sigma_{\\text{GRR}}}{\\sigma_{\\text{Total}}} \\times 100\\%',
      note: '判据：< 10% 优秀可接受；10%–30% 边际有条件接受；> 30% 不可接受，必须先整改测量系统。',
    },
    {
      label: '可区分类别数（ndc）',
      latex: '\\text{ndc} = \\left\\lfloor 1.41 \\times \\frac{\\sigma_{\\text{Part}}}{\\sigma_{\\text{GRR}}} \\right\\rfloor',
      note: 'AIAG MSA 要求 ndc ≥ 5，表示测量系统能将零件真实波动至少分辨为 5 个不重叠区间。',
    },
  ],
  ch5_msa_attribute: [
    {
      label: 'Cohen’s Kappa 一致性系数',
      latex: '\\kappa = \\frac{P_o - P_e}{1 - P_e}',
      note: 'P_o 为实际观测一致率，P_e 为纯随机猜测下的期望一致率；一般要求 κ ≥ 0.75（优秀 ≥ 0.90）。',
    },
  ],
  ch5_metrology_nested_msa: [
    {
      label: '测量偏倚（Bias）',
      latex: '\\text{Bias} = \\bar{x} - \\mu_{\\text{ref}}',
      note: 'μ_ref 为标准件可溯源基准真值；通过单样本 t 检验判断 0 是否落入偏倚置信区间内。',
    },
    {
      label: '分辨率十进位法则（10:1 Rule）',
      latex: '\\text{量具最小刻度} \\le \\frac{\\text{USL} - \\text{LSL}}{10}',
      note: '测量仪器最小分辨力至少应为产品公差宽度（或过程总变差 6σ）的十分之一。',
    },
    {
      label: '总测量误差结构',
      steps: ['位置误差（偏倚 / 线性 / 稳定性）', '宽度误差（重复性 EV / 再现性 AV）'],
      note: '破坏性检验无法对同一零件重复测量，必须采用嵌套型（Nested）MSA 而非交叉型（Crossed）MSA。',
    },
  ],
  ch5_capability_short_long: [
    {
      label: '短期过程潜在能力指数（Cp）',
      latex: 'C_p = \\frac{\\text{USL} - \\text{LSL}}{6\\sigma_{\\text{within}}}',
      note: '仅反映组内固有精度，不考虑过程均值是否居中；σ_within 通常由 R̄/d₂ 或 S̄/c₄ 估计。',
    },
    {
      label: '短期过程实际能力指数（Cpk）',
      latex: 'C_{pk} = \\min\\!\\left(\\frac{\\text{USL} - \\mu}{3\\sigma_{\\text{within}}},\\; \\frac{\\mu - \\text{LSL}}{3\\sigma_{\\text{within}}}\\right)',
      note: '恒有 Cpk ≤ Cp；当 Cp 高而 Cpk 明显偏低时，优先低成本调中心而非换设备。',
    },
    {
      label: '长期过程性能指数（Pp）',
      latex: 'P_p = \\frac{\\text{USL} - \\text{LSL}}{6\\sigma_{\\text{overall}}}',
      note: 'σ_overall 为全部样本合并计算的总标准差，包含组内波动与组间漂移。',
    },
    {
      label: '长期过程实际性能指数（Ppk）',
      latex: 'P_{pk} = \\min\\!\\left(\\frac{\\text{USL} - \\mu}{3\\sigma_{\\text{overall}}},\\; \\frac{\\mu - \\text{LSL}}{3\\sigma_{\\text{overall}}}\\right)',
      note: '前提条件：评估 Cp/Cpk 之前过程必须先经 SPC 验证处于统计受控且数据近似正态。',
    },
  ],
  ch5_nonnormal_service: [
    {
      label: 'Box-Cox 幂变换（仅适用于正值数据 Y > 0）',
      latex: 'Y^{(\\lambda)} = \\begin{cases} \\dfrac{Y^{\\lambda} - 1}{\\lambda}, & \\lambda \\neq 0 \\\\[6pt] \\ln(Y), & \\lambda = 0 \\end{cases}',
      note: '通过极大似然估计寻找最佳 λ，使变换后的数据满足正态性，再把 USL/LSL 同步变换后计算过程能力。',
    },
    {
      label: '非正态分位数法（ISO 22514 / Clements 法）',
      latex: 'P_{pk} = \\min\\!\\left(\\frac{\\text{USL} - X_{0.5}}{X_{0.99865} - X_{0.5}},\\; \\frac{X_{0.5} - \\text{LSL}}{X_{0.5} - X_{0.00135}}\\right)',
      note: '当数据无法通过 Box-Cox/Johnson 变换转为正态时，使用拟合分布的 50%、99.865% 与 0.135% 分位数替代 μ ± 3σ。',
    },
  ],
  ch5_service_servqual: [
    {
      label: 'SERVQUAL 服务质量得分（Gap 5）',
      latex: '\\text{SQ}_i = P_i - E_i',
      note: 'P_i 为顾客实际感知得分，E_i 为事前期望得分；SQ < 0 表明服务未达顾客预期。',
    },
    {
      label: '加权顾客满意度指数（CSI）',
      latex: '\\text{CSI} = \\frac{\\sum_{i=1}^{k} w_i s_i}{\\sum_{i=1}^{k} w_i}',
      note: 'w_i 为第 i 项服务维度的重要度权重，s_i 为对应满意度评分。',
    },
    {
      label: 'SERVQUAL 五大评价维度（RATER）',
      steps: ['可靠性 (Reliability)', '响应性 (Responsiveness)', '保证性 (Assurance)', '移情性 (Empathy)', '有形性 (Tangibles)'],
      note: '实证研究表明“可靠性（准时准确兑现承诺）”通常是顾客权重最高的维度。',
    },
  ],

  // ==================== 第6章 分析阶段（Analyze） ====================
  ch6_fishbone_fmea: [
    {
      label: '传统风险优先数（RPN）',
      latex: '\\text{RPN} = S \\times O \\times D',
      note: 'S = 严酷度，O = 发生度，D = 探测度，各项 1–10 分；强制规则：S ≥ 9 的安全/法规高风险项无论 RPN 高低都必须优先采取措施。',
    },
  ],
  ch6_eda_pareto: [
    {
      label: '四分位距（IQR）',
      latex: '\\text{IQR} = Q_3 - Q_1',
      note: '刻画数据中间 50% 的离散程度，对极端异常值高度稳健。',
    },
    {
      label: '箱线图异常值判定围栏',
      latex: '\\bigl[Q_1 - 1.5\\,\\text{IQR},\\; Q_3 + 1.5\\,\\text{IQR}\\bigr]',
      note: '落在此区间外的数据点在箱线图中标记为离群点（*），需排查特殊原因而非随意剔除。',
    },
  ],
  ch6_hypothesis_core: [
    {
      label: '双样本 t 检验统计量（Welch 不等方差）',
      latex: 't = \\frac{\\bar{X}_1 - \\bar{X}_2}{\\sqrt{\\dfrac{s_1^2}{n_1} + \\dfrac{s_2^2}{n_2}}}',
      note: '小样本且总体方差未知时必须使用 t 分布而非 Z 近似；若 p < α（通常 0.05），拒绝原假设 H₀。',
    },
    {
      label: '单样本均值检验样本量估算',
      latex: 'n = \\left(\\frac{(Z_{\\alpha/2} + Z_{\\beta})\\,\\sigma}{\\delta}\\right)^2',
      note: 'α 为第一类错误（弃真），β 为第二类错误（取伪），检验功效 Power = 1 − β，δ 为待检出的最小工程差异。',
    },
  ],
  ch6_estimation_samplesize: [
    {
      label: '总体均值置信区间（σ 未知）',
      latex: '\\bar{x} \\pm t_{\\alpha/2,\\, n-1} \\cdot \\frac{s}{\\sqrt{n}}',
      note: '置信区间（CI）估计总体均值 μ 的范围，样本量 n 越大区间越窄。',
    },
    {
      label: '新观测值预测区间（Prediction Interval）',
      latex: '\\hat{y} \\pm t_{\\alpha/2,\\, \\text{df}} \\cdot s \\sqrt{1 + \\frac{1}{n} + \\dots}',
      note: '预测区间（PI）预测未来单个观测值，因包含个体随机误差项“1”，在同置信水平下恒显著宽于 CI。',
    },
    {
      label: '双样本均值检验每组样本量估算',
      latex: 'n_{\\text{per group}} = 2 \\left(\\frac{(Z_{\\alpha/2} + Z_{\\beta})\\,\\sigma}{\\delta}\\right)^2',
      note: '双样本比较时两组均值差方差为单组的 2 倍，因此每组所需样本量需乘以 2。',
    },
    {
      label: '比率区间估计样本量（误差限 E）',
      latex: 'n = \\left(\\frac{Z_{\\alpha/2}}{E}\\right)^2 p(1 - p)',
      note: '当历史比例 p 未知时，取最保守极大方差值 p = 0.5 计算所需样本量。',
    },
  ],
  ch6_anova: [
    {
      label: '单因子方差分析平方和分解',
      latex: '\\text{SS}_{\\text{Total}} = \\text{SS}_{\\text{Factor}} + \\text{SS}_{\\text{Error}}',
      note: '对应自由度分解：df_Factor = k − 1，df_Error = N − k，df_Total = N − 1（k 为水平数，N 为总样本数）。',
    },
    {
      label: '均方（MS）与 F 检验统计量',
      latex: '\\begin{aligned} \\text{MS} &= \\frac{\\text{SS}}{\\text{df}} \\\\[6pt] F &= \\frac{\\text{MS}_{\\text{Factor}}}{\\text{MS}_{\\text{Error}}} \\end{aligned}',
      note: '核心前提：残差须满足独立性、正态性与方差齐性（可用 Levene / Bartlett 检验验证）。',
    },
  ],
  ch6_goodness_of_fit: [
    {
      label: '卡方拟合优度检验统计量（Chi-Square GOF）',
      latex: '\\chi^2 = \\sum_{i=1}^{k} \\frac{(O_i - E_i)^2}{E_i}',
      note: '自由度 df = k − 1 − m，其中 k 为分组数，m 为由样本估计的分布参数个数（如正态分布估计 μ 与 σ 时 m = 2）。',
    },
    {
      label: 'Anderson-Darling 正态性检验决策准则',
      latex: '\\begin{aligned} p \\ge 0.05 &\\implies \\text{不能拒绝正态假设} \\\\[4pt] p < 0.05 &\\implies \\text{显著非正态} \\end{aligned}',
      note: 'AD 统计量越小，数据与理论分布拟合越紧密；比 Shapiro-Wilk 对尾部偏离更敏感。',
    },
  ],
  ch6_chi_nonparam: [
    {
      label: '列联表独立性卡方统计量',
      latex: '\\begin{aligned} \\chi^2 &= \\sum_{i=1}^{r}\\sum_{j=1}^{c} \\frac{(O_{ij} - E_{ij})^2}{E_{ij}} \\\\[6pt] \\text{df} &= (r - 1)(c - 1) \\end{aligned}',
      note: '适用于定类计数型变量的独立性/齐性检验；一般要求各格期望频数 E_ij ≥ 5。',
    },
    {
      label: '列联表单元格期望频数',
      latex: 'E_{ij} = \\frac{\\text{第 } i \\text{ 行合计} \\times \\text{第 } j \\text{ 列合计}}{\\text{总样本量 } N}',
      note: '非正态计量数据或等级数据应改用非参数检验（如 Mann-Whitney、Kruskal-Wallis、Friedman）。',
    },
  ],
  ch6_regression_logistic: [
    {
      label: '决定系数（R²）',
      latex: 'R^2 = \\frac{\\text{SS}_{\\text{Reg}}}{\\text{SS}_{\\text{Total}}}',
      note: '多元回归比较不同自变量数量的模型时，须改用调整决定系数 R²_adj 避免过拟合。',
    },
    {
      label: '多重共线性方差膨胀因子（VIF）',
      latex: '\\text{VIF}_j = \\frac{1}{1 - R_j^2}',
      note: '一般要求 VIF < 5；超过 10 表明自变量之间存在严重多重共线性。',
    },
    {
      label: '二元 Logistic 回归（对数优势比模型）',
      latex: '\\ln\\!\\left(\\frac{p}{1 - p}\\right) = \\beta_0 + \\beta_1 X_1 + \\dots + \\beta_k X_k',
      note: '当响应变量 Y 为二分类（合格/不合格、流失/留存）时使用，不可直接套用普通最小二乘线性回归。',
    },
  ],
  ch6_multivari: [
    {
      label: '多变异图三大变异源结构',
      steps: ['位置变异（单件内部）', '周期 / 件间变异（连续零件间）', '时间变异（班次 / 日间漂移）'],
      note: '不干扰正常生产的被动观测工具，用于快速将数十个潜在 X 聚焦到主导变异家族。',
    },
  ],
  ch6_workstudy_linebalance: [
    {
      label: '客户节拍时间（Takt Time）',
      latex: '\\text{Takt Time} = \\frac{\\text{每日可用有效工作时间}}{\\text{每日客户需求量}}',
      note: '代表市场需求的节奏，所有工位周期时间 CT_i 原则上不应超过 Takt Time。',
    },
    {
      label: '产线平衡率（LOB）',
      latex: '\\text{LOB} = \\frac{\\sum_{i=1}^{N} \\text{CT}_i}{N \\times \\text{CT}_{\\max}} \\times 100\\%',
      note: 'N 为工位总数，CT_max 为瓶颈工位周期时间；平衡损失率 = 1 − LOB。',
    },
    {
      label: '最小理论工位数',
      latex: 'N_{\\min} = \\left\\lceil \\frac{\\sum \\text{CT}_i}{\\text{Takt Time}} \\right\\rceil',
      note: '结果向上取整，代表在不超时前提下理论最少所需工位数。',
    },
    {
      label: '标准工时（Standard Time）',
      latex: '\\text{标准工时} = \\bar{T}_{\\text{观测}} \\times \\text{评比系数} \\times (1 + \\text{宽放率})',
      note: '宽放率通常涵盖私事、疲劳与不可避免延误宽放。',
    },
  ],

  // ==================== 第7章 改进阶段（Improve） ====================
  ch7_pokayoke_toc: [
    {
      label: '约束理论（TOC）五步持续聚焦法',
      steps: ['识别系统约束', '挖尽约束潜能', '迁就约束节奏', '打破约束瓶颈', '回到第一步防止惰性'],
      note: '非瓶颈环节的局部效率提升不能增加系统有效产出，反而只会堆积在制品库存。',
    },
  ],
  ch7_creative_solution_verify: [
    {
      label: '改进方案收敛与验证流程',
      steps: ['发散创意（头脑风暴 / 六顶帽）', '加权决策矩阵 / 力场分析', 'FMEA 风险排查', '小批量试点验证（MSA + t/F + Cpk）'],
      note: '试点验证必须以统计显著性检验与过程能力复测收口，不能仅凭主观感受判定有效。',
    },
    {
      label: '加权决策矩阵综合得分',
      latex: 'S_j = \\sum_{i=1}^{m} w_i \\cdot r_{ij}',
      note: 'w_i 为第 i 项评价准则的权重，r_ij 为候选方案 j 在准则 i 上的评分。',
    },
  ],
  ch7_doe_principles: [
    {
      label: '试验设计（DOE）三大基本原则',
      steps: ['随机化（抵消未知趋势噪声）', '重复（估计纯误差、提高检出力）', '区组化（剥离已知可控干扰源）'],
      note: '注意区分“重复试验（Replicate，重新设置因子运行）”与“重复测量（Repeat，同一产出测多次）”，仅前者能估计过程纯误差。',
    },
  ],
  ch7_crd_mixture_evop: [
    {
      label: '混料设计比例和约束（Mixture Design）',
      latex: '\\sum_{i=1}^{q} x_i = 1 \\qquad (0 \\le x_i \\le 1)',
      note: '各组分比例相互牵制不能独立变化，不能套用常规 2^k 析因；存在上下界限制时改用极端顶点设计。',
    },
    {
      label: '进阶试验方法对比路径',
      steps: ['完全随机设计 (CRD)', '随机区组设计 (RCBD)', '混料设计 (Simplex)', '在线调优运算 (EVOP)'],
      note: 'EVOP 在正常量产中施加微小不致报废的参数扰动，靠多周期重复积累信噪比逐步逼近最优工艺点。',
    },
  ],
  ch7_doe_factorial: [
    {
      label: '两水平因子主效应（Main Effect）',
      latex: 'E_A = \\bar{Y}_{A+} - \\bar{Y}_{A-}',
      note: '表示因子 A 从低水平（−1）切换至高水平（+1）时，响应平均值的净变化。',
    },
    {
      label: '两因子交互效应（Interaction Effect）',
      latex: 'E_{AB} = \\frac{(Y_{++} - Y_{-+}) - (Y_{+-} - Y_{--})}{2}',
      note: '当 AB 交互显著时，两水平响应折线不平行甚至交叉，必须联合优化因子 A 与 B 而不能单独看主效应。',
    },
    {
      label: '部分析因设计分辨度准则（Resolution）',
      steps: ['III 级（主效应与二阶混杂）', 'IV 级（主效应干净，二阶互混）', 'V 级（主效应与二阶均干净）'],
      note: '筛选阶段通常至少选择分辨度 IV 级以上，避免把关键主效应误判为二阶交互作用。',
    },
  ],
  ch7_rsm_taguchi: [
    {
      label: '响应曲面二阶回归模型（RSM）',
      latex: 'Y = \\beta_0 + \\sum_{i=1}^{k} \\beta_i X_i + \\sum_{i=1}^{k} \\beta_{ii} X_i^2 + \\sum_{i<j} \\beta_{ij} X_i X_j + \\varepsilon',
      note: '当 2^k 试验中心点弯曲检验显著（p < 0.05）时，必须追加轴向点升级为二阶曲面模型寻优。',
    },
    {
      label: '中心复合设计（CCD）旋转性星臂长度',
      latex: '\\alpha = \\left(2^k\\right)^{1/4}',
      note: 'CCD 由立方体因子点（2^k）、中心点与 2k 个轴向星点构成；若物理边界不可超出 ±1，改用 Box-Behnken 设计（BBD）。',
    },
  ],

  // ==================== 第8章 控制阶段（Control） ====================
  ch8_spc_principles: [
    {
      label: '受控状态平均运行链长（ARL₀）',
      latex: '\\text{ARL}_0 = \\frac{1}{\\alpha} \\approx \\frac{1}{0.0027} \\approx 370',
      note: '在 ±3σ 控制限下，即使过程完全稳定，平均每抽 370 组样本也会出现 1 次虚发警报（第一类错误 α）。',
    },
    {
      label: '失控状态平均检出链长（ARL₁）',
      latex: '\\text{ARL}_1 = \\frac{1}{1 - \\beta}',
      note: '过程发生偏移后平均需要抽取多少组样本才能捕获报警；ARL₁ 越小说明控制图灵敏度越高。',
    },
  ],
  ch8_spc_xbarr_rules: [
    {
      label: '均值图（X̄ 图）控制限',
      latex: '\\begin{aligned} \\text{UCL}_{\\bar{X}} &= \\overline{\\overline{X}} + A_2 \\bar{R} \\\\[4pt] \\text{LCL}_{\\bar{X}} &= \\overline{\\overline{X}} - A_2 \\bar{R} \\end{aligned}',
      note: '必须先确认 R 图受控再解读 X̄ 图，因为 X̄ 图控制限依赖稳定的 R̄。',
    },
    {
      label: '极差图（R 图）控制限',
      latex: '\\begin{aligned} \\text{UCL}_{R} &= D_4 \\bar{R} \\\\[4pt] \\text{LCL}_{R} &= D_3 \\bar{R} \\end{aligned}',
      note: '当子组大小 n = 5 时，常用系数 A₂ = 0.577、D₃ = 0、D₄ = 2.114、d₂ = 2.326。',
    },
    {
      label: '由平均极差估计组内标准差',
      latex: '\\hat{\\sigma}_{\\text{within}} = \\frac{\\bar{R}}{d_2}',
      note: '当子组大小 n ≥ 10 时，极差效率下降，应改用 X̄-S 图。',
    },
  ],
  ch8_spc_attribute_advanced: [
    {
      label: '不合格品率控制图（p 图）',
      latex: '\\text{UCL/LCL}_p = \\bar{p} \\pm 3\\sqrt{\\frac{\\bar{p}(1 - \\bar{p})}{n_i}}',
      note: '适用于样本量 n_i 可变的二项分布不合格品率监控；下限为负时截断取 0。',
    },
    {
      label: '单位缺陷数控制图（u 图）',
      latex: '\\text{UCL/LCL}_u = \\bar{u} \\pm 3\\sqrt{\\frac{\\bar{u}}{n_i}}',
      note: '适用于检验面积或样本量 n_i 可变的泊松分布缺陷监控；固定样本量时可用 np 图或 c 图。',
    },
    {
      label: '指数加权移动平均控制图（EWMA）',
      latex: 'z_t = \\lambda x_t + (1 - \\lambda) z_{t-1}',
      note: '平滑权重 λ 通常取 0.05–0.25；λ 越小对 0.5σ–1.5σ 的微小持续均值漂移越敏感（与 CUSUM 同属小偏移利器）。',
    },
  ],
  ch8_small_batch_spc: [
    {
      label: '目标偏差法（DNOM 控制图）',
      latex: 'y_i = x_i - T_j',
      note: 'T_j 为第 j 种型号的名义目标值；使用前提是同设备各品种的过程标准差 σ_j 近似齐性。',
    },
    {
      label: '标准化控制图（Z-MR / 标准化 X̄-R）',
      latex: '\\begin{aligned} Z_i &= \\frac{x_i - \\mu_j}{\\sigma_j} \\\\[6pt] \\text{UCL} &= +3,\\quad \\text{CL} = 0,\\quad \\text{LCL} = -3 \\end{aligned}',
      note: '当不同品种均值与波动标准差均显著不同时使用，将多规格零件统一映射至标准正态标尺。',
    },
    {
      label: '预控制图（Pre-Control）三区划分',
      steps: ['绿区（中心 ±50% 公差）', '黄区（±50% ~ ±100% 公差）', '红区（超规格公差）'],
      note: '使用前提是过程能力已达标（Cp ≥ 1.33）；调机开工验证规则为连续 5 件全部落入绿区方可放行。',
    },
  ],
  ch8_control_plan_sop: [
    {
      label: '控制重心前移原则',
      steps: ['源头防错与输入因子 X 监控', '过程参数实时 SPC 预警', '异常反应计划 (Reaction Plan)', '减少事后检验输出 Y'],
      note: '控制计划须明确关键特性、规格/控制限、测量方法、抽样频次、责任人与失控应急响应动作。',
    },
  ],

  // ==================== 第9章 六西格玛设计（DFSS） ====================
  ch9_dfss_qfd: [
    {
      label: 'QFD 四阶段质量屋瀑布展开',
      steps: ['产品规划 (VOC → CTQ)', '零件配置展开', '工艺规划展开', '生产与控制规划'],
      note: '上游质量屋的“技术特性（HOW）”顺次成为下游质量屋的“顾客需求（WHAT）”。',
    },
    {
      label: '质量屋工程技术重要度加权计算',
      latex: 'W_j = \\sum_{i=1}^{m} \\bigl(I_i \\times R_{ij}\\bigr)',
      note: 'I_i 为第 i 项顾客需求权重，R_ij 为关系矩阵分值（通常强相关 = 9、中等 = 3、弱相关 = 1）。',
    },
  ],
  ch9_dfmea_pugh_triz: [
    {
      label: 'Pugh 概念选择矩阵评分法',
      steps: ['选定基准方案 (Datum = 0)', '逐项对比打分 (+1 / 0 / −1)', '融合各方案优势生成混合解', '迭代收敛最优概念'],
      note: 'Pugh 矩阵的核心价值不是简单淘汰，而是激发“吸收 B 方案亮点修补 A 方案短板”的混合创新。',
    },
  ],
  ch9_tolerance_reliability: [
    {
      label: '田口望目特性二次质量损失函数',
      latex: 'L(y) = k (y - T)^2',
      note: '只要产品特性 y 偏离目标值 T，即便仍在规格限内也会产生社会与使用损失，颠覆“合格即零损失”传统观念。',
    },
    {
      label: '统计公差叠加（RSS 均方根法）',
      latex: '\\sigma_{\\text{total}} = \\sqrt{\\sum_{i=1}^{n} \\sigma_i^2}',
      note: '当各组成零件尺寸相互独立且居中时，装配总波动远小于极值法（Worst-Case）线性累加。',
    },
    {
      label: '串联系统可靠度',
      latex: 'R_s = \\prod_{i=1}^{n} R_i',
      note: '串联系统环节越多可靠度越低（短板效应），任一单元失效即导致整体失效。',
    },
    {
      label: '并联系统可靠度',
      latex: 'R_p = 1 - \\prod_{i=1}^{n} (1 - R_i)',
      note: '并联冗余设计可大幅提升关键安全系统的整体可靠度。',
    },
  ],
  ch9_concurrent_dfx_service: [
    {
      label: '并行工程成本锁定规律与 DFX 体系',
      steps: ['DFMA（面向制造与装配）', 'DFC（面向成本）', 'DFT（面向可测性）', 'DFR（面向可靠性）', 'DFM（面向可维护性）'],
      note: '研发设计阶段虽仅消耗约 5%–10% 的开发费用，却锁定了产品全生命周期 70%–80% 的总成本。',
    },
  ],

  // ==================== 第10章 精益企业与高级工具 ====================
  ch10_vsm_littles_law: [
    {
      label: '节拍时间（Takt Time）',
      latex: '\\text{Takt Time} = \\frac{\\text{每日净可用生产时间}}{\\text{每日客户需求量}}',
      note: '客户拉动生产的指挥棒，用于对齐产线节拍与识别瓶颈工序。',
    },
    {
      label: '利特尔法则（Little’s Law）',
      latex: '\\text{Lead Time} = \\frac{\\text{WIP}}{\\text{Throughput}}',
      note: '在稳定产出率下，压缩在制品库存（WIP）是缩短交付前置期（Lead Time）最直接的杠杆。',
    },
  ],
  ch10_kanban_smed_tpm: [
    {
      label: '设备综合效率（OEE）',
      latex: '\\text{OEE} = \\text{时间开动率 } (A) \\times \\text{性能开动率 } (P) \\times \\text{合格品率 } (Q)',
      note: '世界级制造标杆通常以 OEE ≥ 85% 为参考，同步捕捉停机、降速与不良六大设备损失。',
    },
    {
      label: '拉动看板张数计算',
      latex: 'K = \\left\\lceil \\frac{D \\times L \\times (1 + \\alpha)}{C} \\right\\rceil',
      note: 'D 为日均需求量，L 为补货提前期（天），α 为安全库存系数，C 为单标准容器容量。',
    },
  ],
};
