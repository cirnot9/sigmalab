import { SYLLABUS_PART_1 } from './syllabusPart1';
import { SYLLABUS_PART_2 } from './syllabusPart2';
import { SYLLABUS_PART_3 } from './syllabusPart3';
import type { KnowledgeUnit } from '../types';

/**
 * Official CAQ Black Belt (id=314) & Green Belt (id=315) syllabus section anchors
 * mapped onto every atomic knowledge unit.
 */
const CAQ_SYLLABUS_REF_MAP: Record<string, string> = {
  ch1_philosophy: '黑带一.A.1–2 / 绿带一.A–B',
  ch1_org_roles: '黑带一.A.5、一.B / 绿带一.C',
  ch1_methodology: '黑带一.A.6 / 绿带一.D',
  ch1_lean_six_sigma: '黑带一.A.3–4 / 绿带一.E',
  ch2_metrics_rty: '黑带五.F.5 / 绿带二.C.4、三.E.8',
  ch2_copq_finance: '黑带二.E / 绿带二.C.6',
  ch2_customer_benchmark: '黑带二.A、二.D / 绿带二.B.5',
  ch3_project_charter: '黑带三.A–B / 绿带二.C.1/5/7',
  ch3_team_change: '黑带一.B.3、三.C/F–G / 绿带二.C.8–9',
  ch3_planning_tools: '黑带三.E / 绿带二.D',
  ch4_sipoc: '黑带四.A.3 / 绿带二.C.2',
  ch4_voc_kano_ctq: '黑带四.A.1–2 / 绿带二.B.1–4',
  ch4_process_map_vsm: '黑带五.A.1/3 / 绿带二.A.3、三.A.1',
  ch5_data_collection: '黑带五.B.1–4 / 绿带三.C.1–3',
  ch5_distributions_clt: '黑带五.D.1–4 / 绿带三.B.1–7',
  ch5_msa_variable: '黑带五.E.1–2 / 绿带三.D.1–2',
  ch5_msa_attribute: '黑带五.E.3 / 绿带三.D.3',
  ch5_capability_short_long: '黑带五.F.1–2 / 绿带三.E.1–7',
  ch5_nonnormal_service: '黑带五.F.3–4 / 绿带三.E.8',
  ch6_eda_pareto: '黑带五.C.1–3、六.A.1 / 绿带三.C.4–5',
  ch6_fishbone_fmea: '黑带五.A.2、六.C.3、九.E / 绿带三.A.2、七.C',
  ch6_hypothesis_core: '黑带六.B.1/4 / 绿带四.B',
  ch6_anova: '黑带六.B.5 / 绿带四.C',
  ch6_chi_nonparam: '黑带六.B.7–8 / 绿带四.D',
  ch6_regression_logistic: '黑带六.A.2–3/5 / 绿带四.F',
  ch6_multivari: '黑带六.A.4 / 绿带四.E',
  ch7_pokayoke_toc: '黑带七.C–D、八.C.1 / 绿带五.D、六.C',
  ch7_doe_principles: '黑带七.B.1–3 / 绿带五.B.1–4',
  ch7_doe_factorial: '黑带七.B.5–6 / 绿带五.C',
  ch7_rsm_taguchi: '黑带七.B.7、九.D / 绿带五.B.3',
  ch8_spc_principles: '黑带八.B.1–3 / 绿带六.B.1',
  ch8_spc_xbarr_rules: '黑带八.B.4–5 / 绿带六.B.2',
  ch8_spc_attribute_advanced: '黑带八.B.4/6 / 绿带六.B.3',
  ch8_control_plan_sop: '黑带八.A、八.C.2–3、八.D / 绿带六.A/C/D',
  ch9_dfss_qfd: '黑带九.A–B / 绿带七.A–B',
  ch9_dfmea_pugh_triz: '黑带九.C、九.E / 绿带七.C',
  ch9_tolerance_reliability: '黑带九.D',
  ch10_vsm_littles_law: '黑带六.C.1–2/6 / 绿带二.A.3、四.G.1',
  ch10_kanban_smed_tpm: '黑带六.C.5、七.C / 绿带四.G.3、五.D',
};

const RAW_TOPICS: KnowledgeUnit[] = [
  ...SYLLABUS_PART_1,
  ...SYLLABUS_PART_2,
  ...SYLLABUS_PART_3,
];

export const SYLLABUS_TOPICS: KnowledgeUnit[] = RAW_TOPICS
  .map((t) => ({
    ...t,
    caqRef: t.caqRef ?? CAQ_SYLLABUS_REF_MAP[t.id],
  }))
  .sort((a, b) => {
    if (a.chapterId !== b.chapterId) return a.chapterId - b.chapterId;
    return a.bbSection.localeCompare(b.bbSection, undefined, { numeric: true });
  });

export const TOPIC_MAP: Record<string, KnowledgeUnit> = Object.fromEntries(
  SYLLABUS_TOPICS.map((t) => [t.id, t]),
);
