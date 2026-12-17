export type TopicDiagramType =
  | 'normal_shift'
  | 'belt_org_team'
  | 'dmaic_funnel'
  | 'lss_synergy'
  | 'rty_hidden_factory'
  | 'copq_iceberg'
  | 'bsc_strategy'
  | 'pert_planning'
  | 'sipoc_blueprint'
  | 'kano_ctq'
  | 'vsm_timeline'
  | 'sampling_subgroups'
  | 'servqual_gaps'
  | 'msa_bullseye_grr'
  | 'msa_kappa_matrix'
  | 'nonnormal_boxcox'
  | 'pareto_8020'
  | 'fishbone_fmea'
  | 'hypothesis_power'
  | 'anova_intervals'
  | 'multivari_tree'
  | 'line_balance_takt'
  | 'regression_residuals'
  | 'pokayoke_toc'
  | 'doe_interaction'
  | 'rsm_taguchi_loss'
  | 'spc_zones_rules'
  | 'ewma_arl_curve'
  | 'control_plan_layers'
  | 'qfd_house'
  | 'bathtub_rss_tolerance'
  | 'concurrent_cost_curve';

export interface TopicVisualSpec {
  diagramType: TopicDiagramType;
  title: string;
  caption: string;
}

/**
 * Exhaustive 1-to-1 visual diagram mapping for all 50 official CAQ syllabus topics.
 * Guaranteed 100% coverage by automated invariant test in src/engine/learning.test.ts.
 */
export const TOPIC_VISUAL_SPECS: Record<string, TopicVisualSpec> = {
  // Chapter 1: Overview
  ch1_philosophy: {
    diagramType: 'normal_shift',
    title: '图解：6σ 短期分布 vs 1.5σ 长期漂移（3.4 DPMO 几何由来）',
    caption: '即使规格宽达 ±6σ，长期均值漂移 1.5σ 后仍余 4.5σ 缓冲空间，对应单侧 3.4 DPMO。',
  },
  ch1_org_roles: {
    diagramType: 'belt_org_team',
    title: '图解：六西格玛治理层级与跨职能角色分工',
    caption: '高层倡导者（Champion）掌控战略与资源，黑带全职攻坚跨部门课题，绿带兼职改进本职流程。',
  },
  ch1_methodology: {
    diagramType: 'dmaic_funnel',
    title: '图解：DMAIC 变异漏斗与阶段关口（Tollgate）筛选逻辑',
    caption: 'DMAIC 的本质是用数据把 20+ 潜在 X 逐层收敛为 2–3 个关键少数（Vital Few）并固化控制。',
  },
  ch1_lean_six_sigma: {
    diagramType: 'lss_synergy',
    title: '图解：精益（提速去废）与六西格玛（降波居中）双引擎协同',
    caption: '精益压缩 85%+ 非增值等待时间，六西格玛收窄波动与偏移，两者共同击穿质量与交期瓶颈。',
  },

  // Chapter 2: Process & Metrics
  ch2_metrics_rty: {
    diagramType: 'rty_hidden_factory',
    title: '图解：流通合格率（RTY）如何揭开“隐蔽工厂”返工黑洞',
    caption: '最终出厂良率 96.5% 极具迷惑性，四道工序一次合格率连乘的 RTY 实际仅 78.9%。',
  },
  ch2_copq_finance: {
    diagramType: 'copq_iceberg',
    title: '图解：劣质质量成本（COPQ）冰山模型与财务硬/软收益边界',
    caption: '水面之上报废返工仅占 4%–5%，水面之下加急空运、客户流失与产能吞噬才是真正冰山主体。',
  },
  ch2_customer_benchmark: {
    diagramType: 'bsc_strategy',
    title: '图解：标杆超越与客户价值驱动链',
    caption: '通过内部流程指标与行业标杆差距对齐，把客户声音转化为可追踪的财务与运营成果。',
  },
  ch2_bsc_stakeholder: {
    diagramType: 'bsc_strategy',
    title: '图解：平衡计分卡（BSC）四维度因果战略地图',
    caption: '学习成长驱动内部流程升级，流程卓越赢得客户满意，最终兑现可持续财务回报。',
  },

  // Chapter 3: Project Management
  ch3_project_charter: {
    diagramType: 'dmaic_funnel',
    title: '图解：项目章程边界锁定与阶段关口评审架构',
    caption: '章程阶段只锁定问题、基线、目标与财务口径，严禁未分析先预置拍脑袋方案。',
  },
  ch3_team_change: {
    diagramType: 'belt_org_team',
    title: '图解：Tuckman 团队发展四阶段绩效演化曲线',
    caption: '震荡期（Storming）的冲突并非失败，而是黑带引导团队建立规则、迈向规范与高效期的必经拐点。',
  },
  ch3_planning_tools: {
    diagramType: 'pert_planning',
    title: '图解：PERT / CPM 关键路径法与总浮动时间（Slack = 0）',
    caption: '关键路径（A → C → E = 16 周）决定项目最短工期，缩短非关键路径无法提前结项。',
  },

  // Chapter 4: Define
  ch4_sipoc: {
    diagramType: 'sipoc_blueprint',
    title: '图解：SIPOC 宏观流程边界与上下游契约视图',
    caption: '用 5 个以内高层步骤厘清起止点、输入输出与客户对象，迅速达成跨部门范围共识。',
  },
  ch4_voc_kano_ctq: {
    diagramType: 'kano_ctq',
    title: '图解：Kano 客户满意度演化曲线与 VOC → CTQ 展开逻辑',
    caption: '必备属性（Must-be）缺失即引发强烈不满；魅力属性随时间会逐步退化为期望乃至必备属性。',
  },
  ch4_process_map_vsm: {
    diagramType: 'vsm_timeline',
    title: '图解：价值流图（VSM）增值时间（VA）vs 非增值等待（NVA）时间轴',
    caption: '多数工厂加工增值时间不到总交付周期的 5%，真正吞噬交期的是工序间的库存排队。',
  },
  ch4_problem_smart_tracking: {
    diagramType: 'dmaic_funnel',
    title: '图解：SMART 问题陈述与项目追踪闭环路线',
    caption: '用量化基线、时间窗与范围边界锚定可验证目标，并按月度财务实账复核收益。',
  },

  // Chapter 5: Measure
  ch5_data_collection: {
    diagramType: 'sampling_subgroups',
    title: '图解：合理子组（Rational Subgrouping）与组内/组间变异切分',
    caption: '组内只留同批短期普通原因，组间暴露班次/原料漂移，这是后续 Cpk 与 SPC 准确的根基。',
  },
  ch5_distributions_clt: {
    diagramType: 'normal_shift',
    title: '图解：正态分布 68-95-99.7 经验法则与中心极限定理（CLT）收缩效应',
    caption: '样本均值分布的标准误随 √n 收窄，即使原始分布略偏，当 n≥30 时样本均值仍趋近正态。',
  },
  ch5_msa_variable: {
    diagramType: 'msa_bullseye_grr',
    title: '图解：准确度（偏倚）vs 精密度（EV/AV）靶心与 Gage R&R 方差分解',
    caption: '先判断偏倚与波动，再拆解 EV（设备硬件）与 AV（人员手法），才能对症整改测量系统。',
  },
  ch5_msa_attribute: {
    diagramType: 'msa_kappa_matrix',
    title: '图解：计数型 MSA 混淆矩阵（α 误杀风险 vs β 漏判风险）',
    caption: '安全关键件最致命的是 β 漏判（不良品流入客户）；当 Kappa < 0.75 时应优先升级为连续计量。',
  },
  ch5_capability_short_long: {
    diagramType: 'normal_shift',
    title: '图解：Cp（潜在能力）vs Cpk（居中能力）vs Ppk（长期综合绩效）',
    caption: 'Cp 只看分布宽度能否装进公差，Cpk 惩罚均值偏心，Ppk 同时计入跨班次长期漂移。',
  },
  ch5_nonnormal_service: {
    diagramType: 'nonnormal_boxcox',
    title: '图解：右偏非正态周期分布与 Box-Cox 正态转换几何对比',
    caption: '服务等待时间天然右偏，硬套正态公式会严重低估长尾超时率，必须先做分布拟合或 Box-Cox 转换。',
  },
  ch5_metrology_nested_msa: {
    diagramType: 'msa_bullseye_grr',
    title: '图解：破坏性检测嵌套型（Nested）MSA 与线性/稳定性诊断',
    caption: '破坏性样本无法重复复测，必须通过批次内近邻配对样本采用嵌套方差模型分离测量误差。',
  },
  ch5_service_servqual: {
    diagramType: 'servqual_gaps',
    title: '图解：SERVQUAL 服务质量五差距（Gap 1–Gap 5）传导结构',
    caption: '客户感知与期望的最终落差（Gap 5）由管理认知、标准制定、服务交付与承诺沟通四个内部缺口叠加而成。',
  },

  // Chapter 6: Analyze
  ch6_eda_pareto: {
    diagramType: 'pareto_8020',
    title: '图解：帕累托 80/20 累积曲线锁定关键少数（Vital Few）',
    caption: '按缺陷频次或损失金额降序排列，用累积百分比折线一眼锁定前 2 项占比超 78% 的主矛盾。',
  },
  ch6_fishbone_fmea: {
    diagramType: 'fishbone_fmea',
    title: '图解：6M 鱼骨因果骨架与 FMEA 严重度优先（S≥9）风险矩阵',
    caption: '先用 6M 穷举潜在因子，再用 FMEA 量化拦截；凡严重度 S≥9 的安全红线无论 RPN 高低必须最高优先整改。',
  },
  ch6_hypothesis_core: {
    diagramType: 'hypothesis_power',
    title: '图解：假设检验 α（弃真）、β（取伪）与统计功效（1 − β）几何权衡',
    caption: '固定样本量时压低 α 会推高 β；唯一能同时压低两类错误的方法是增大样本量 n（收窄两条曲线）。',
  },
  ch6_anova: {
    diagramType: 'anova_intervals',
    title: '图解：单因子 ANOVA 组间变异（MS_Factor）vs 组内噪声（MS_Error）',
    caption: 'F 值本质是“信噪比”：当各组 95% 置信区间显著分离且组内分散较小，F 值飙升、P < 0.05。',
  },
  ch6_chi_nonparam: {
    diagramType: 'anova_intervals',
    title: '图解：非参数检验（中位数秩次对比）与卡方列联独立性判据',
    caption: '面对偏态、有序等级或存在极端离群点的数据，用秩次与中位数替代均值可避免参数检验失真。',
  },
  ch6_regression_logistic: {
    diagramType: 'regression_residuals',
    title: '图解：回归残差三大诊断形态（随机健康 / U形弯曲 / 喇叭异方差）',
    caption: '高 R² 不代表模型正确！残差呈 U 形暴露漏掉二次项，呈喇叭口暴露方差不齐，必须先修模型再预测。',
  },
  ch6_multivari: {
    diagramType: 'multivari_tree',
    title: '图解：多变异图（Multi-Vari）三层变异源分解：位置 / 批次 / 时间',
    caption: '无需停产做实验，仅凭被动抽样即可一眼分辨最大波动来自单件内位置、件间还是班次时间漂移。',
  },
  ch6_estimation_samplesize: {
    diagramType: 'hypothesis_power',
    title: '图解：置信区间宽度与样本量平方根（1/√n）收益递减规律',
    caption: '要把估计误差缩小一半，所需样本量必须扩大为原来的 4 倍，设计抽样方案须权衡检验成本与精度。',
  },
  ch6_goodness_of_fit: {
    diagramType: 'nonnormal_boxcox',
    title: '图解：拟合优度（Anderson-Darling / 卡方）检验分布贴合度',
    caption: '检验实测样本分布与理论分布（正态、威布尔、泊松）的尾部偏差，P > 0.05 才接受理论分布假设。',
  },
  ch6_workstudy_linebalance: {
    diagramType: 'line_balance_takt',
    title: '图解：山积表（Yamazumi）产线平衡率与客户节拍（Takt Time）红线',
    caption: '凡单工位作业时间（C/T）高出 Takt 红线即为制约全线产出的瓶颈，须拆解重排压缩等待损失。',
  },

  // Chapter 7: Improve
  ch7_pokayoke_toc: {
    diagramType: 'pokayoke_toc',
    title: '图解：防错三层级金字塔与约束理论（TOC）瓶颈限流模型',
    caption: '1 级物理防错从源头让错误不可能发生；TOC 聚焦瓶颈工位（鼓-缓冲-绳），拒绝非瓶颈盲目堆 WIP。',
  },
  ch7_doe_principles: {
    diagramType: 'doe_interaction',
    title: '图解：正交 DOE vs 单因子轮换（OFAT）——为何只有正交能捕捉交互作用',
    caption: '固定其他因子逐一试探（OFAT）永远漏掉角落里的最优交互甜点，正交设计以更少试验获得全域信息。',
  },
  ch7_doe_factorial: {
    diagramType: 'doe_interaction',
    title: '图解：2² 全因子交互作用图（平行线 = 无交互 vs 交叉线 = 强交互）',
    caption: '两条响应折线不平行即存在交互作用；当交互显著时，严禁孤立解读单个主效应，必须协同设定参数。',
  },
  ch7_rsm_taguchi: {
    diagramType: 'rsm_taguchi_loss',
    title: '图解：CCD 响应曲面等高线寻优与田口二次质量损失函数',
    caption: '左图用星点升级二次曲面锁定碗底甜点；右图揭示田口哲学——只要偏离目标值 T，合格品也在产生社会损失。',
  },
  ch7_creative_solution_verify: {
    diagramType: 'pokayoke_toc',
    title: '图解：方案发散收敛（Pugh 矩阵）与试点验证（Pilot）防错闭环',
    caption: '先用多维加权矩阵筛选高收益低风险对策，再通过小范围受控试点验证统计显著性后全面推广。',
  },
  ch7_crd_mixture_evop: {
    diagramType: 'doe_interaction',
    title: '图解：单纯形混料约束（Σxᵢ = 1）与调优运算（EVOP）在线爬坡',
    caption: '配方比例和恒为 100% 构成单纯形空间；EVOP 通过在量产窗内微幅扰动持续向更优工艺点演进。',
  },

  // Chapter 8: Control
  ch8_spc_principles: {
    diagramType: 'spc_zones_rules',
    title: '图解：SPC 控制限（VOP ±3σ）与规格限（VOC）的本质分野',
    caption: '控制限由过程自身数据算出，用于区分普通原因与特殊原因；绝不可把客户规格线画在均值图上替代控制限。',
  },
  ch8_spc_xbarr_rules: {
    diagramType: 'spc_zones_rules',
    title: '图解：X̄ 控制图 A/B/C 三区划分与西电八大判异模式',
    caption: '先看 R 图判稳再看 X̄ 图；单点出 3σ、连续 9 点同侧、连续 6 点递增递减均意味着特殊原因已入侵。',
  },
  ch8_spc_attribute_advanced: {
    diagramType: 'ewma_arl_curve',
    title: '图解：微小漂移检出力对比（平均链长 ARL₁：休哈特 X̄ vs EWMA）',
    caption: '面对 0.5σ–1.0σ 的缓慢漂移，EWMA/CUSUM 凭借历史记忆将报警速度比传统休哈特图提升 3–5 倍。',
  },
  ch8_control_plan_sop: {
    diagramType: 'control_plan_layers',
    title: '图解：三层长效防退化控制架构（防错互锁 → SPC+OCAP → 标准化审计）',
    caption: '控制阶段的终极目标是“去黑带化”：用防错互锁和清晰的失控反应矩阵（OCAP）把成果交给流程所有者。',
  },
  ch8_small_batch_spc: {
    diagramType: 'spc_zones_rules',
    title: '图解：小批量多品种标准化 Z-MR / 偏离目标（DNOM）统一控制图',
    caption: '把不同规格产品减去各自目标并除以各自标准差，即可在同一张 Z 控制图上连续追踪跨品种过程稳定性。',
  },

  // Chapter 9: DFSS
  ch9_dfss_qfd: {
    diagramType: 'qfd_house',
    title: '图解：质量功能展开（QFD）质量屋六大结构与屋顶技术冲突矩阵',
    caption: '将左墙模糊的客户需求（WHATs）通过中心关系矩阵定量翻译为天花板可测工程参数（HOWs），屋顶暴露参数冲突。',
  },
  ch9_dfmea_pugh_triz: {
    diagramType: 'concurrent_cost_curve',
    title: '图解：DFMEA 早期设计防错与变更成本 1-10-100-1000 杠杆法则',
    caption: '概念与设计阶段解决一个失效仅需 1 倍成本，流到量产与售后召回将放大至 100–1000 倍。',
  },
  ch9_tolerance_reliability: {
    diagramType: 'bathtub_rss_tolerance',
    title: '图解：产品可靠性浴盆曲线（失效率 λ）与 RSS 统计公差叠加',
    caption: '早期筛选消除婴儿期失效，预防维护避开耗损期；RSS 均方根公差可合理放宽零件公差、大幅降本。',
  },
  ch9_concurrent_dfx_service: {
    diagramType: 'concurrent_cost_curve',
    title: '图解：并行工程（CE）与面向制造/装配设计（DFMA）前置降本效应',
    caption: '设计冻结前已锁定 70%–80% 全生命周期成本，并行拉通工艺与服务团队是 DFSS 核心竞争力。',
  },

  // Chapter 10: Lean Enterprise
  ch10_vsm_littles_law: {
    diagramType: 'vsm_timeline',
    title: '图解：价值流（VSM）与利特尔法则（LT = WIP / 产出率）几何关系',
    caption: '在产出率受瓶颈制约不变的前提下，每砍掉一半在制品（WIP），交付周期（Lead Time）便严格减半。',
  },
  ch10_kanban_smed_tpm: {
    diagramType: 'lss_synergy',
    title: '图解：SMED 内外部作业剥离（换型压缩 70%）与拉动看板限流',
    caption: '将对刀、预热等外部准备剥离到停机外执行，使小批量单件流与看板拉动真正成为经济可行方案。',
  },
};
