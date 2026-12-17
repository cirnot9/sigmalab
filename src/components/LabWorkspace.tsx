import { useEffect, useState } from 'react';
import { useLearner } from '../store/LearnerContext';
import type { LabId } from '../types';
import { AnovaRegressionLab } from './labs/AnovaRegressionLab';
import { CapabilityLab } from './labs/CapabilityLab';
import { FmeaFishboneLab } from './labs/FmeaFishboneLab';
import { HypothesisDoeLab } from './labs/HypothesisDoeLab';
import { LeanToolkitLab } from './labs/LeanToolkitLab';
import { MsaLab } from './labs/MsaLab';
import { SpcLab } from './labs/SpcLab';

const LAB_TABS: { id: LabId; label: string }[] = [
  { id: 'capability', label: '过程能力' },
  { id: 'spc', label: 'SPC 控制图' },
  { id: 'hypothesis_doe', label: '假设检验与 DOE' },
  { id: 'anova_regression', label: '方差分析与回归' },
  { id: 'msa', label: 'MSA 测量系统' },
  { id: 'fmea_fishbone', label: 'FMEA 与鱼骨图' },
  { id: 'lean_toolkit', label: '精益计算箱' },
];

export function LabWorkspace() {
  const { labLaunch, markLabVisited } = useLearner();
  const [activeLab, setActiveLab] = useState<LabId>(labLaunch.labId);
  const [activePreset, setActivePreset] = useState<string | undefined>(labLaunch.presetId);

  useEffect(() => {
    setActiveLab(labLaunch.labId);
    setActivePreset(labLaunch.presetId);
  }, [labLaunch]);

  useEffect(() => {
    markLabVisited(activeLab);
  }, [activeLab, markLabVisited]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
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
