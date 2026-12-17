import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown, Sigma } from 'lucide-react';
import { TOPIC_FORMULA_BLOCKS } from '../data/formulaBlocks';
import { TOPIC_MAP } from '../data/syllabus';
import { useLearner } from '../store/LearnerContext';
import type { FormulaBlock, LabId } from '../types';
import { FormulaBlockList } from './FormulaBlockList';
import { AnovaRegressionLab } from './labs/AnovaRegressionLab';
import { CapabilityLab } from './labs/CapabilityLab';
import { FmeaFishboneLab } from './labs/FmeaFishboneLab';
import { HypothesisDoeLab } from './labs/HypothesisDoeLab';
import { LeanToolkitLab } from './labs/LeanToolkitLab';
import { MsaLab } from './labs/MsaLab';
import { SpcLab } from './labs/SpcLab';

const LAB_TABS: { id: LabId; label: string; topicIds: string[] }[] = [
  {
    id: 'capability',
    label: '过程能力',
    topicIds: ['ch5_capability_short_long', 'ch5_nonnormal_service'],
  },
  {
    id: 'spc',
    label: 'SPC 控制图',
    topicIds: ['ch8_spc_xbarr_rules', 'ch8_spc_principles', 'ch8_small_batch_spc'],
  },
  {
    id: 'hypothesis_doe',
    label: '假设检验与 DOE',
    topicIds: ['ch6_hypothesis_core', 'ch6_estimation_samplesize', 'ch7_doe_factorial'],
  },
  {
    id: 'anova_regression',
    label: '方差分析与回归',
    topicIds: ['ch6_anova', 'ch6_regression_logistic'],
  },
  {
    id: 'msa',
    label: 'MSA 测量系统',
    topicIds: ['ch5_msa_variable', 'ch5_msa_attribute'],
  },
  {
    id: 'fmea_fishbone',
    label: 'FMEA 与鱼骨图',
    topicIds: ['ch6_fishbone_fmea', 'ch9_dfmea_pugh_triz'],
  },
  {
    id: 'lean_toolkit',
    label: '精益计算箱',
    topicIds: ['ch2_metrics_rty', 'ch10_vsm_littles_law', 'ch10_kanban_smed_tpm'],
  },
];

export function LabWorkspace() {
  const { labLaunch, markLabVisited, openTopic } = useLearner();
  const [activeLab, setActiveLab] = useState<LabId>(labLaunch.labId);
  const [activePreset, setActivePreset] = useState<string | undefined>(labLaunch.presetId);
  const [formulasOpen, setFormulasOpen] = useState(false);

  useEffect(() => {
    setActiveLab(labLaunch.labId);
    setActivePreset(labLaunch.presetId);
    setFormulasOpen(false);
  }, [labLaunch]);

  useEffect(() => {
    markLabVisited(activeLab);
  }, [activeLab, markLabVisited]);

  const activeMeta = useMemo(
    () => LAB_TABS.find((t) => t.id === activeLab) ?? LAB_TABS[0],
    [activeLab],
  );

  const labFormulaBlocks = useMemo(() => {
    const list: FormulaBlock[] = [];
    for (const tid of activeMeta.topicIds) {
      const blocks = TOPIC_FORMULA_BLOCKS[tid] ?? [];
      for (const b of blocks) {
        if (b.latex) list.push(b);
      }
    }
    return list.slice(0, 6);
  }, [activeMeta]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-5">
      {/* Clean single-row hairline lab switcher */}
      <div
        role="tablist"
        aria-label="六西格玛交互实验室"
        className="flex items-center gap-6 overflow-x-auto border-b border-[#E2E8F0]"
      >
        {LAB_TABS.map((tab) => {
          const active = activeLab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveLab(tab.id);
                setActivePreset(undefined);
                setFormulasOpen(false);
              }}
              className={`relative pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? 'text-[#1E3A8A] font-semibold' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
              {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E3A8A]" />}
            </button>
          );
        })}
      </div>

      {/* Quiet 1-line contextual toolbar: linked CAQ topics + on-demand KaTeX formula disclosure */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[#64748B]">
          <span className="inline-flex items-center gap-1 text-[#475569] font-medium">
            <BookOpen className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            关联考点
          </span>
          {activeMeta.topicIds.map((tid, idx) => {
            const topic = TOPIC_MAP[tid];
            if (!topic) return null;
            return (
              <span key={tid} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true" className="text-[#CBD5E1]">·</span>}
                <button
                  type="button"
                  onClick={() => openTopic(tid)}
                  className="inline-flex items-center gap-0.5 text-[#1E3A8A] hover:underline cursor-pointer"
                >
                  <span>{topic.title.split('：')[0]}</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </span>
            );
          })}
        </div>

        {labFormulaBlocks.length > 0 && (
          <button
            type="button"
            aria-expanded={formulasOpen}
            onClick={() => setFormulasOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              formulasOpen
                ? 'bg-[#EFF6FF] border-[#0284C7] text-[#1E3A8A] font-medium'
                : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]'
            }`}
          >
            <Sigma className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formulasOpen ? '收起数理公式' : `查看数理公式 (${labFormulaBlocks.length})`}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${formulasOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {formulasOpen && labFormulaBlocks.length > 0 && (
        <div className="motion-enter" data-testid="lab-formula-drawer">
          <FormulaBlockList blocks={labFormulaBlocks} compact />
        </div>
      )}

      {/* Active Engineering Instrument */}
      <div key={activeLab} className="motion-enter">
        {activeLab === 'capability' && <CapabilityLab initialPresetId={activePreset} />}
        {activeLab === 'spc' && <SpcLab initialPresetId={activePreset} />}
        {activeLab === 'hypothesis_doe' && <HypothesisDoeLab initialPresetId={activePreset} />}
        {activeLab === 'anova_regression' && <AnovaRegressionLab initialPresetId={activePreset} />}
        {activeLab === 'msa' && <MsaLab initialPresetId={activePreset} />}
        {activeLab === 'fmea_fishbone' && <FmeaFishboneLab />}
        {activeLab === 'lean_toolkit' && <LeanToolkitLab initialPresetId={activePreset} />}
      </div>
    </div>
  );
}
