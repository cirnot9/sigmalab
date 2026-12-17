import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Lock,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { CAPSTONE_PROJECTS } from '../data/capstoneCases';
import { useLearner } from '../store/LearnerContext';
import { ReadableProse } from './ReadableProse';

export function CaseSandboxWorkspace() {
  const { state, completeCaseGate, openLab, openTopic } = useLearner();
  const [activeCaseId, setActiveCaseId] = useState(CAPSTONE_PROJECTS[0].id);
  const [activeGateIdx, setActiveGateIdx] = useState(0);
  const [selectedOptionMap, setSelectedOptionMap] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [submittedGateMap, setSubmittedGateMap] = useState<Record<string, boolean>>({});
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const project = useMemo(
    () => CAPSTONE_PROJECTS.find((c) => c.id === activeCaseId) ?? CAPSTONE_PROJECTS[0],
    [activeCaseId],
  );

  const passedGateIds = useMemo(
    () => new Set(state.completedCaseGates[project.id] ?? []),
    [state.completedCaseGates, project.id],
  );

  // Determine highest unlocked gate index (0..4)
  const highestUnlockedIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < project.gates.length; i += 1) {
      if (passedGateIds.has(project.gates[i].id)) {
        idx = Math.min(project.gates.length - 1, i + 1);
      } else {
        break;
      }
    }
    return idx;
  }, [project.gates, passedGateIds]);

  const safeGateIdx = Math.min(activeGateIdx, highestUnlockedIdx);
  const gate = project.gates[safeGateIdx];
  const isGatePassed = passedGateIds.has(gate.id);

  // Compute live KPI snapshot from the latest passed gate (or baseline if none passed)
  const liveKpis = useMemo(() => {
    let snapshot = project.baselineKpis;
    for (const g of project.gates) {
      if (passedGateIds.has(g.id)) {
        snapshot = g.kpisAfterPass;
      }
    }
    return snapshot;
  }, [project, passedGateIds]);

  const allPassed = passedGateIds.size === project.gates.length;
  const chosenKey = selectedOptionMap[gate.id] ?? (isGatePassed ? gate.correctKey : undefined);
  const isSubmitted = Boolean(submittedGateMap[gate.id]) || isGatePassed;
  const chosenOption = gate.options.find((o) => o.key === chosenKey);
  const isCorrectChoice = chosenKey === gate.correctKey;

  const handleSelectProject = (projectId: string) => {
    setActiveCaseId(projectId);
    const target = CAPSTONE_PROJECTS.find((c) => c.id === projectId) ?? CAPSTONE_PROJECTS[0];
    const doneSet = new Set(state.completedCaseGates[projectId] ?? []);
    const nextIdx = target.gates.findIndex((g) => !doneSet.has(g.id));
    setActiveGateIdx(nextIdx === -1 ? target.gates.length - 1 : nextIdx);
  };

  const handleSubmitDecision = () => {
    if (!chosenKey) return;
    setSubmittedGateMap((prev) => ({ ...prev, [gate.id]: true }));
    if (chosenKey === gate.correctKey) {
      completeCaseGate(project.id, gate.id);
    }
  };

  const handleRetryGate = () => {
    setSubmittedGateMap((prev) => ({ ...prev, [gate.id]: false }));
    setSelectedOptionMap((prev) => {
      const next = { ...prev };
      delete next[gate.id];
      return next;
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      {/* Header & 2-Project Industrial Selector */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
            DMAIC 工业项目实战
          </h1>
          <div className="text-xs font-mono tabular-nums text-[#64748B]">
            已通关{' '}
            <strong className="text-[#1E3A8A]">
              {CAPSTONE_PROJECTS.reduce(
                (acc, p) => acc + (state.completedCaseGates[p.id]?.length ?? 0),
                0,
              )}
              /{CAPSTONE_PROJECTS.reduce((acc, p) => acc + p.gates.length, 0)}
            </strong>{' '}
            关口
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {CAPSTONE_PROJECTS.map((item) => {
            const doneCount = (state.completedCaseGates[item.id] ?? []).length;
            const active = item.id === project.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProject(item.id)}
                className={`text-left rounded-lg border overflow-hidden transition-colors flex flex-col justify-between bg-white cursor-pointer ${
                  active
                    ? 'border-[#1E3A8A] ring-1 ring-[#1E3A8A]/20'
                    : 'border-[#E2E8F0] hover:border-[#94A3B8]'
                }`}
              >
                <div>
                  <div className="relative aspect-[16/9] bg-[#0F172A] overflow-hidden">
                    {!imgErrors[item.id] ? (
                      <img
                        src={item.coverImage}
                        alt={item.coverAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((p) => ({ ...p, [item.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0F172A] to-[#1E3A8A]" />
                    )}
                    <div className="absolute inset-x-0 bottom-0 px-3 py-1.5 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/60 to-transparent flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#7DD3FC]">{item.code}</span>
                      <span className="text-white/90 tabular-nums">
                        {doneCount}/{item.gates.length} 关口
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] font-medium text-[#0284C7]">{item.industry}</div>
                    <h2 className="text-sm font-bold text-[#0F172A] leading-snug">{item.title}</h2>
                    <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                      {item.targetSummary}
                    </p>
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <div className="h-1.5 bg-[#F1F5F9] rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all ${doneCount === item.gates.length ? 'bg-[#059669]' : 'bg-[#1E3A8A]'}`}
                      style={{ width: `${(doneCount / item.gates.length) * 100}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Project KPI Evolution Strip (flat hairline dividers, zero nested cards) */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
            <span className="text-sm font-bold text-[#0F172A]">{project.title}</span>
          </div>
          <span
            className={`text-xs font-medium ${allPassed ? 'text-[#059669]' : 'text-[#0284C7]'}`}
          >
            {liveKpis.statusNote}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-[#E2E8F0] font-mono tabular-nums">
          <div className="sm:pr-6">
            <div className="text-xs text-[#64748B]">{liveKpis.primaryLabel}</div>
            <div className="text-2xl font-bold text-[#0F172A] mt-1" data-testid="case-kpi-primary">
              {liveKpis.primaryValue}
            </div>
          </div>
          <div className="sm:px-6">
            <div className="text-xs text-[#64748B]">{liveKpis.defectLabel}</div>
            <div className="text-2xl font-bold text-[#0284C7] mt-1">{liveKpis.defectValue}</div>
          </div>
          <div className="sm:pl-6">
            <div className="text-xs text-[#64748B]">{liveKpis.financeLabel}</div>
            <div
              className={`text-2xl font-bold mt-1 ${
                passedGateIds.size > 0 ? 'text-[#059669]' : 'text-[#475569]'
              }`}
            >
              {liveKpis.financeValue}
            </div>
          </div>
        </div>

        {allPassed && (
          <div className="p-4 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] flex flex-wrap items-center justify-between gap-3 motion-ceremony">
            <div className="flex items-center gap-2.5 text-[#065F46]">
              <Award className="w-5 h-5 text-[#059669] shrink-0" aria-hidden="true" />
              <span className="text-sm font-semibold">
                项目已全部结项 · 5/5 关口签核通过
              </span>
            </div>
            <span className="text-xs font-mono text-[#059669] font-semibold tabular-nums">
              {liveKpis.primaryValue} · {liveKpis.financeValue}
            </span>
          </div>
        )}

        {/* 5-Stage Horizontal DMAIC Tollgate Stepper */}
        <div
          className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1"
          role="tablist"
          aria-label="DMAIC 关口进度"
        >
          {project.gates.map((g, idx) => {
            const passed = passedGateIds.has(g.id);
            const unlocked = idx <= highestUnlockedIdx;
            const current = idx === safeGateIdx;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={current}
                disabled={!unlocked}
                onClick={() => unlocked && setActiveGateIdx(idx)}
                className={`px-3 py-2.5 rounded-md border text-left transition-colors ${
                  current
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] cursor-pointer'
                    : passed
                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:border-[#059669] cursor-pointer'
                      : unlocked
                        ? 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0284C7] cursor-pointer'
                        : 'bg-[#F8FAFC] text-[#94A3B8] border-[#E2E8F0] opacity-70 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-bold">
                    {g.phaseCode} · {g.phaseLabel}
                  </span>
                  {passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : !unlocked ? (
                    <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : null}
                </div>
                <div className="text-[11px] mt-1 truncate opacity-90">{g.gateTitle}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split Workbench: Left Deliverable & Minitab Readout | Right Tollgate Decision */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        {/* Left: Authentic Deliverable & Minitab Table */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
          <div className="p-5 sm:p-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#1E3A8A] font-semibold">
                GATE {safeGateIdx + 1} / 5 · {gate.phase} ({gate.phaseLabel})
              </span>
              <span className={isGatePassed ? 'text-[#059669] font-semibold' : 'text-[#D97706]'}>
                {isGatePassed ? '关口已签核通过' : '等待黑带决策'}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">{gate.gateTitle}</h2>
            <ReadableProse text={gate.brief} compact />
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="text-xs font-semibold text-[#0F172A]">{gate.deliverableTitle}</div>
            <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
              <div className="px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-mono text-[#475569]">
                {gate.dataTable.caption}
              </div>
              <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC]/80 border-b border-[#E2E8F0] text-[#475569]">
                    {gate.dataTable.headers.map((h, i) => (
                      <th key={i} className="py-2 px-3 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {gate.dataTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[#F8FAFC]/70">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2 px-3 text-[#0F172A] whitespace-nowrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Deep Links to Lab & Syllabus */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openLab(gate.linkedLab.labId, gate.linkedLab.presetId)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-md transition-colors cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                {gate.linkedLab.label}
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openTopic(gate.linkedTopicId)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                查阅关联 CAQ 考点
              </button>
            </div>
          </div>
        </section>

        {/* Right: Tollgate Decision Console */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6 space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
            {gate.decisionPrompt}
          </h3>

          <div className="space-y-2.5" role="radiogroup" aria-label="关口工程决策选项">
            {gate.options.map((opt) => {
              const selected = chosenKey === opt.key;
              const isRightOpt = opt.key === gate.correctKey;
              let cardStyle = 'bg-white border-[#E2E8F0] hover:border-[#94A3B8] text-[#0F172A]';
              if (isSubmitted) {
                if (selected && isRightOpt) {
                  cardStyle = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                } else if (selected && !isRightOpt) {
                  cardStyle = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else if (isGatePassed && isRightOpt) {
                  cardStyle = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                }
              } else if (selected) {
                cardStyle = 'bg-[#EFF6FF] border-[#1E3A8A] text-[#1E3A8A]';
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={isSubmitted && isCorrectChoice}
                  onClick={() => {
                    if (isSubmitted && !isCorrectChoice) {
                      setSubmittedGateMap((p) => ({ ...p, [gate.id]: false }));
                    }
                    setSelectedOptionMap((p) => ({ ...p, [gate.id]: opt.key }));
                  }}
                  className={`w-full text-left p-3.5 rounded-md border transition-colors cursor-pointer disabled:cursor-default ${cardStyle}`}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-bold mt-0.5 shrink-0">{opt.key}.</span>
                    <div className="space-y-1">
                      <div className="text-xs sm:text-sm font-semibold leading-snug">
                        {opt.title}
                      </div>
                      <div className="text-[11px] opacity-80 leading-relaxed">{opt.detail}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action / Feedback Panel */}
          {!isSubmitted ? (
            <button
              type="button"
              disabled={!chosenKey}
              onClick={handleSubmitDecision}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:opacity-40 rounded-md transition-colors cursor-pointer"
            >
              提交决策
            </button>
          ) : (
            <div
              className={`p-4 rounded-md border space-y-3 text-xs motion-enter ${
                isCorrectChoice
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              }`}
              data-testid="tollgate-feedback"
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {isCorrectChoice ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
                    <span>评审通过</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                    <span>方案未通过</span>
                  </>
                )}
              </div>

              {chosenOption && (
                <ReadableProse
                  text={chosenOption.mbbFeedback}
                  compact
                  className={isCorrectChoice ? '[&_p]:text-[#065F46]' : '[&_p]:text-[#991B1B]'}
                />
              )}

              {isCorrectChoice && (
                <div className="pt-2 border-t border-[#A7F3D0] text-[#065F46]">
                  <strong>核心要点：</strong>
                  {gate.takeaway}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!isCorrectChoice ? (
                  <button
                    type="button"
                    onClick={handleRetryGate}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-[#991B1B] border border-[#FECACA] hover:bg-[#FEE2E2] rounded-md cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    重新选择
                  </button>
                ) : safeGateIdx < project.gates.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveGateIdx(safeGateIdx + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#059669] hover:bg-[#047857] text-white rounded-md cursor-pointer"
                  >
                    进入下一关：{project.gates[safeGateIdx + 1].phaseCode} ·{' '}
                    {project.gates[safeGateIdx + 1].phaseLabel}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669]">
                    <Award className="w-4 h-4" aria-hidden="true" />
                    该项目全部 5 个 DMAIC 关口已签核结项！
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
