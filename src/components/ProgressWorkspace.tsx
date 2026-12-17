import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Compass, Download, FileText, RotateCcw, Upload } from 'lucide-react';
import { QUESTION_MAP } from '../data/questions';
import { SYLLABUS_TOPICS, TOPIC_MAP } from '../data/syllabus';
import {
  computeDmaicRadar,
  computeNextStudyAction,
  computeReadinessIndex,
  exportMistakesMarkdown,
  formatLocalDateKey,
  getPrioritizedMistakes,
  isExactAnswerMatch,
  UNIFIED_CHAPTER_META,
} from '../engine/learning';
import { useLearner } from '../store/LearnerContext';
import type { DmaicCoreAxis, ExamCertification, MistakeStatus } from '../types';

const AXES: { key: DmaicCoreAxis; label: string }[] = [
  { key: 'Define', label: 'D 界定' },
  { key: 'Measure', label: 'M 测量' },
  { key: 'Analyze', label: 'A 分析' },
  { key: 'Improve', label: 'I 改进' },
  { key: 'Control', label: 'C 控制' },
];

const STATUS_META: Record<MistakeStatus, { label: string; cls: string }> = {
  active: { label: '待攻克', cls: 'text-[#DC2626]' },
  reviewing: { label: '巩固中', cls: 'text-[#D97706]' },
  mastered: { label: '已掌握', cls: 'text-[#059669]' },
};

function buildLast28Days(activityLog: Record<string, number>) {
  const days: { date: string; count: number }[] = [];
  const today = new Date();
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatLocalDateKey(d);
    days.push({ date: key, count: activityLog[key] ?? 0 });
  }
  return days;
}

export function ProgressWorkspace() {
  const {
    state,
    openTopic,
    openLab,
    launchExam,
    recordMistakeRedo,
    updateMistakeNote,
    exportStateJson,
    importStateJson,
    resetAllProgress,
    reopenOnboarding,
    notify,
  } = useLearner();

  const [statusFilter, setStatusFilter] = useState<MistakeStatus | 'all'>('all');
  const [certFilter, setCertFilter] = useState<ExamCertification | 'all'>('all');
  const [redoSelection, setRedoSelection] = useState<Record<string, string[]>>({});
  const [redoFeedback, setRedoFeedback] = useState<Record<string, 'correct' | 'wrong' | null>>({});
  const [manageOpen, setManageOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readiness = useMemo(() => computeReadinessIndex(SYLLABUS_TOPICS, state), [state]);

  const activityDays = useMemo(() => buildLast28Days(state.activityLog), [state.activityLog]);
  const activeDayCount = activityDays.filter((d) => d.count > 0).length;
  const totalActions28 = activityDays.reduce((acc, d) => acc + d.count, 0);

  const radar = useMemo(
    () => computeDmaicRadar(SYLLABUS_TOPICS, state.masteredTopicIds, state.examHistory),
    [state.masteredTopicIds, state.examHistory],
  );

  const nextAction = useMemo(
    () => computeNextStudyAction(SYLLABUS_TOPICS, state, radar),
    [state, radar],
  );

  const examTrendPoints = useMemo(() => {
    const recent = [...state.examHistory]
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .slice(-8);
    if (recent.length === 0) return [];
    const w = 260;
    const h = 64;
    const padX = 12;
    const padY = 8;
    const spanX = w - padX * 2;
    const spanY = h - padY * 2;
    return recent.map((rec, idx) => {
      const pct = rec.totalPoints > 0 ? Math.round((rec.score / rec.totalPoints) * 100) : 0;
      const x = recent.length === 1 ? w / 2 : padX + (idx / (recent.length - 1)) * spanX;
      const y = padY + (1 - Math.min(100, Math.max(0, pct)) / 100) * spanY;
      return { id: rec.id, x, y, pct, passed: rec.passed, date: rec.timestamp.slice(5, 10) };
    });
  }, [state.examHistory]);

  const chapterCoverage = useMemo(() => {
    const masteredSet = new Set(state.masteredTopicIds);
    return Object.entries(UNIFIED_CHAPTER_META).map(([cidStr, meta]) => {
      const cid = Number(cidStr);
      const topics = SYLLABUS_TOPICS.filter((t) => t.chapterId === cid);
      const mastered = topics.filter((t) => masteredSet.has(t.id)).length;
      return {
        cid,
        title: meta.title,
        mastered,
        total: topics.length,
        firstTopicId: topics[0]?.id,
      };
    });
  }, [state.masteredTopicIds]);

  const allMistakes = useMemo(() => getPrioritizedMistakes(state.mistakes), [state.mistakes]);

  const filteredMistakes = useMemo(
    () =>
      allMistakes.filter((m) => {
        const q = QUESTION_MAP[m.questionId];
        if (!q) return false;
        if (statusFilter !== 'all' && m.status !== statusFilter) return false;
        if (certFilter !== 'all' && q.certification !== certFilter) return false;
        return true;
      }),
    [allMistakes, statusFilter, certFilter],
  );

  // SVG Pentagon Radar Geometry
  const radarSvg = useMemo(() => {
    const cx = 150;
    const cy = 140;
    const maxR = 95;
    const angleFor = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    const pointAt = (idx: number, ratio: number) => {
      const a = angleFor(idx);
      return [cx + Math.cos(a) * maxR * ratio, cy + Math.sin(a) * maxR * ratio] as const;
    };

    const rings = [0.25, 0.5, 0.75, 1].map((r) =>
      AXES.map((_, i) => pointAt(i, r).join(',')).join(' '),
    );
    const dataPolygon = AXES.map((a, i) => pointAt(i, Math.max(0.06, radar[a.key] / 100)).join(',')).join(
      ' ',
    );
    const labels = AXES.map((a, i) => {
      const [x, y] = pointAt(i, 1.24);
      return { key: a.key, label: a.label, value: radar[a.key], x, y };
    });
    const spokes = AXES.map((_, i) => pointAt(i, 1));
    return { cx, cy, rings, dataPolygon, labels, spokes };
  }, [radar]);

  const handleExport = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sigmalab-progress-${formatLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('已导出进度文件', 'success');
  };

  const handleExportMistakesMd = () => {
    const md = exportMistakesMarkdown(allMistakes, QUESTION_MAP, TOPIC_MAP);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sigmalab-mistakes-${formatLocalDateKey()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    notify('已导出错题清单', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify('文件不能超过 2 MB', 'warn');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      importStateJson(String(reader.result ?? ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const activeMistakeCount = allMistakes.filter((m) => m.status !== 'mastered').length;
  const masteredTopicPct = Math.round(
    (state.masteredTopicIds.length / Math.max(SYLLABUS_TOPICS.length, 1)) * 100,
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      {/* Top Executive Readiness & 28-Day Real Study Activity Band */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">
        <section
          className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4"
          data-testid="readiness-card"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-sm font-bold text-[#0F172A]">考前就绪度</h1>
            <div className="flex items-baseline gap-2.5 font-mono tabular-nums">
              <span className="text-3xl font-bold text-[#1E3A8A]">{readiness.overallPct}%</span>
              <span className="text-xs font-semibold text-[#0284C7]">{readiness.tierLabel}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#E2E8F0]">
            {[
              { label: '大纲掌握', pct: readiness.syllabusPct, color: 'bg-[#1E3A8A]' },
              { label: '模考正确率', pct: readiness.examAccuracyPct, color: 'bg-[#0284C7]' },
              { label: '错题清零', pct: readiness.mistakeClearancePct, color: 'bg-[#059669]' },
              { label: '实验实操', pct: readiness.labCoveragePct, color: 'bg-[#D97706]' },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#64748B]">{item.label}</span>
                  <span className="font-semibold text-[#0F172A]">{item.pct}%</span>
                </div>
                <div className="h-1.5 bg-[#F1F5F9] rounded-sm overflow-hidden">
                  <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div
            className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3"
            data-testid="next-study-action"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#0F172A]">{nextAction.headline}</div>
              <div className="text-xs text-[#64748B] mt-0.5">{nextAction.detail}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (nextAction.kind === 'exam' && nextAction.targetExamMode) {
                  launchExam(nextAction.targetExamMode);
                } else if (nextAction.kind === 'topic' && nextAction.targetTopicId) {
                  openTopic(nextAction.targetTopicId);
                } else if (nextAction.kind === 'lab' && nextAction.targetLabId) {
                  openLab(nextAction.targetLabId);
                }
              }}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[#1E3A8A] hover:bg-[#172E6E] text-white rounded-md inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {nextAction.actionLabel}
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* 28-Day Study Activity */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">近 28 天学习记录</h2>
            <span className="text-xs font-mono text-[#64748B] tabular-nums">
              {activeDayCount} 天 · {totalActions28} 次
            </span>
          </div>

          <div
            className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5"
            role="list"
            aria-label="近28天学习热力格"
          >
            {activityDays.map((day) => {
              let bg = 'bg-[#F1F5F9] border-[#E2E8F0]';
              if (day.count >= 6) bg = 'bg-[#1E3A8A] border-[#1E3A8A]';
              else if (day.count >= 3) bg = 'bg-[#0284C7] border-[#0284C7]';
              else if (day.count >= 1) bg = 'bg-[#93C5FD] border-[#93C5FD]';
              return (
                <div
                  key={day.date}
                  role="listitem"
                  title={`${day.date}：${day.count} 次学习/演练记录`}
                  className={`aspect-square rounded-[3px] border ${bg}`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B]">
            <span>{activityDays[0]?.date.slice(5)}</span>
            <div className="flex items-center gap-1.5">
              <span>低</span>
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#F1F5F9] border border-[#E2E8F0]" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#93C5FD]" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0284C7]" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#1E3A8A]" />
              <span>高</span>
            </div>
            <span>今日</span>
          </div>
        </section>
      </div>

      {/* Middle Band: DMAIC Radar + 10-Chapter Coverage + Exam History & Local Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_340px] gap-5 items-stretch">
        {/* DMAIC 5-Axis Radar */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A]">DMAIC 五维能力雷达</h2>
            <span className="font-mono text-xs text-[#64748B] tabular-nums">
              大纲 {masteredTopicPct}%
            </span>
          </div>

          <svg
            viewBox="0 0 300 280"
            className="w-full h-auto my-1"
            role="img"
            aria-label="DMAIC五维能力雷达图"
            data-testid="dmaic-radar-svg"
          >
            {radarSvg.rings.map((pts, idx) => (
              <polygon
                key={idx}
                points={pts}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            ))}
            {radarSvg.spokes.map(([x, y], idx) => (
              <line
                key={idx}
                x1={radarSvg.cx}
                y1={radarSvg.cy}
                x2={x}
                y2={y}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            ))}
            <polygon
              points={radarSvg.dataPolygon}
              fill="rgba(2, 132, 199, 0.18)"
              stroke="#1E3A8A"
              strokeWidth="2"
            />
            {radarSvg.labels.map((l) => (
              <g key={l.key}>
                <text
                  x={l.x}
                  y={l.y - 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#0F172A"
                >
                  {l.label}
                </text>
                <text
                  x={l.x}
                  y={l.y + 10}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#0284C7"
                >
                  {l.value}%
                </text>
              </g>
            ))}
          </svg>
        </section>

        {/* 10-Chapter CAQ Syllabus Coverage */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-bold text-[#0F172A]">中质协 10 章大纲覆盖度</h2>
            <span className="font-mono text-xs text-[#64748B] tabular-nums">
              {state.masteredTopicIds.length} / {SYLLABUS_TOPICS.length} 考点
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-3">
            {chapterCoverage.map((ch) => {
              const pct = ch.total > 0 ? Math.round((ch.mastered / ch.total) * 100) : 0;
              return (
                <button
                  key={ch.cid}
                  type="button"
                  onClick={() => ch.firstTopicId && openTopic(ch.firstTopicId)}
                  className="text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#0F172A] group-hover:text-[#1E3A8A] truncate pr-2">
                      <span className="font-mono text-[#64748B] mr-1">Ch.{ch.cid}</span>
                      {ch.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums shrink-0">
                      {ch.mastered}/{ch.total}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#F1F5F9] rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-[#0284C7] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Exam History + Local Persistence Controls */}
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0F172A]">模考成绩记录</h2>
              <span className="font-mono text-xs text-[#64748B] tabular-nums">
                共 {state.examHistory.length} 次
              </span>
            </div>

            {state.examHistory.length === 0 ? (
              <div className="py-6 text-center space-y-2.5">
                <div className="text-xs text-[#64748B]">还没有模考记录</div>
                <button
                  type="button"
                  onClick={() => launchExam('mock_green')}
                  className="px-3.5 py-1.5 text-xs font-medium text-[#1E3A8A] border border-[#1E3A8A] rounded-md hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                >
                  开始绿带模考
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {examTrendPoints.length > 0 && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#64748B] mb-1">
                      <span>得分率趋势</span>
                      <span>虚线 65% 及格参考</span>
                    </div>
                    <svg
                      viewBox="0 0 260 64"
                      className="w-full h-16"
                      role="img"
                      aria-label="模考得分率趋势折线图"
                    >
                      <line
                        x1="12"
                        y1={8 + (1 - 0.65) * 48}
                        x2="248"
                        y2={8 + (1 - 0.65) * 48}
                        stroke="#CBD5E1"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      {examTrendPoints.length >= 2 && (
                        <polyline
                          fill="none"
                          stroke="#0284C7"
                          strokeWidth="2"
                          strokeLinejoin="round"
                          points={examTrendPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                        />
                      )}
                      {examTrendPoints.map((p) => (
                        <g key={p.id}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="3.5"
                            fill={p.passed ? '#059669' : '#DC2626'}
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          >
                            <title>{`${p.date}：${p.pct}%`}</title>
                          </circle>
                        </g>
                      ))}
                    </svg>
                  </div>
                )}

                <ul className="space-y-2 max-h-40 overflow-y-auto">
                  {state.examHistory.slice(0, 6).map((rec) => (
                    <li
                      key={rec.id}
                      className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#F1F5F9]"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[#0F172A] truncate">{rec.label}</div>
                        <div className="font-mono text-[11px] text-[#64748B] tabular-nums">
                          {rec.timestamp.slice(0, 10)}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <span
                          className={`font-semibold ${
                            rec.passed ? 'text-[#059669]' : 'text-[#DC2626]'
                          }`}
                        >
                          {rec.score}/{rec.totalPoints}
                        </span>
                        <div className="text-[10px] text-[#64748B]">
                          {rec.passed ? '达标' : '未达标'}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Secondary Data Management (on-demand disclosure) */}
          <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
            <button
              type="button"
              aria-expanded={manageOpen}
              onClick={() => setManageOpen((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <span>管理记录与目标</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${manageOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {manageOpen && (
              <div className="space-y-2 pt-1 motion-enter">
                <button
                  type="button"
                  onClick={reopenOnboarding}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs border border-[#E2E8F0] hover:border-[#94A3B8] rounded-md text-[#0F172A] cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  重新选择学习目标
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs border border-[#E2E8F0] hover:border-[#94A3B8] rounded-md text-[#0F172A] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    导出进度
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs border border-[#E2E8F0] hover:border-[#94A3B8] rounded-md text-[#0F172A] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    导入进度
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    清空学习记录
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2 p-2 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-xs">
                    <span className="text-[#991B1B]">确认清空？</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2 py-0.5 bg-white border border-[#E2E8F0] rounded text-[#475569] cursor-pointer"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetAllProgress();
                          setConfirmReset(false);
                        }}
                        className="px-2 py-0.5 bg-[#DC2626] text-white rounded cursor-pointer"
                      >
                        确认
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Lower Band: Mistake Notebook */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
        <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-sm font-bold text-[#0F172A]">错题本</h2>
            <span className="text-xs font-mono text-[#64748B] tabular-nums">
              待攻克 {activeMistakeCount} · 共 {allMistakes.length} 题
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {allMistakes.length > 0 && (
              <button
                type="button"
                onClick={handleExportMistakesMd}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-md cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                导出错题清单 (.md)
              </button>
            )}

            <div className="inline-flex p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'active', label: '待攻克' },
                  { id: 'reviewing', label: '巩固中' },
                  { id: 'mastered', label: '已掌握' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-2.5 py-1 rounded-[4px] cursor-pointer ${
                    statusFilter === s.id
                      ? 'bg-white text-[#1E3A8A] font-semibold'
                      : 'text-[#64748B]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="inline-flex p-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-xs">
              {(
                [
                  { id: 'all', label: '全带级' },
                  { id: 'green', label: '绿带' },
                  { id: 'black', label: '黑带' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCertFilter(c.id)}
                  className={`px-2.5 py-1 rounded-[4px] cursor-pointer ${
                    certFilter === c.id
                      ? 'bg-white text-[#1E3A8A] font-semibold'
                      : 'text-[#64748B]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredMistakes.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="text-sm font-medium text-[#0F172A]">
              {allMistakes.length === 0 ? '错题队列为空' : '当前筛选条件下无错题'}
            </div>
            {allMistakes.length === 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => launchExam('minitab_drill')}
                  className="px-4 py-2 text-xs font-semibold bg-[#1E3A8A] text-white rounded-md cursor-pointer"
                >
                  开始 Minitab 读图专项
                </button>
                <button
                  type="button"
                  onClick={() => launchExam('mock_green')}
                  className="px-4 py-2 text-xs font-medium border border-[#CBD5E1] text-[#0F172A] rounded-md cursor-pointer"
                >
                  启动绿带全真模考
                </button>
              </div>
            )}
          </div>
        ) : (
          filteredMistakes.map((entry) => {
            const q = QUESTION_MAP[entry.questionId];
            if (!q) return null;
            const topic = TOPIC_MAP[q.topicId];
            const selected = redoSelection[q.id] ?? [];
            const fb = redoFeedback[q.id] ?? null;
            const meta = STATUS_META[entry.status];

            const toggleOpt = (k: string) => {
              setRedoFeedback((p) => ({ ...p, [q.id]: null }));
              setRedoSelection((p) => {
                const cur = p[q.id] ?? [];
                if (q.type === 'single') return { ...p, [q.id]: [k] };
                const exists = cur.includes(k);
                return {
                  ...p,
                  [q.id]: exists ? cur.filter((x) => x !== k) : [...cur, k].sort(),
                };
              });
            };

            const verifyRedo = () => {
              if (selected.length === 0) return;
              const ok = isExactAnswerMatch(selected, q.correctAnswers);
              recordMistakeRedo(q.id, ok);
              setRedoFeedback((p) => ({ ...p, [q.id]: ok ? 'correct' : 'wrong' }));
              setRedoSelection((p) => ({ ...p, [q.id]: [] }));
            };

            return (
              <div key={entry.questionId} className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                    <span className={`font-semibold ${meta.cls}`}>{meta.label}</span>
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="text-[#475569]">
                      {q.certification === 'black' ? '黑带' : '绿带'} · 第{q.chapterId}章 ·{' '}
                      {q.type === 'multiple' ? '多选' : '单选'}
                    </span>
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="text-[#64748B]">
                      累计错 {entry.wrongCount} 次 · 连对 {entry.consecutiveCorrect}/2
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {topic && (
                      <button
                        type="button"
                        onClick={() => openTopic(q.topicId)}
                        className="inline-flex items-center gap-1 text-[#0284C7] hover:underline cursor-pointer"
                      >
                        {topic.title}
                        <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {q.linkedLabId && (
                      <button
                        type="button"
                        onClick={() => openLab(q.linkedLabId!)}
                        className="text-[#1E3A8A] hover:underline cursor-pointer"
                      >
                        实验室复现
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm font-medium text-[#0F172A] leading-relaxed">{q.stem}</div>

                {q.dataTable && (
                  <div className="overflow-x-auto border border-[#E2E8F0] rounded-md">
                    <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                          {q.dataTable.headers.map((h, i) => (
                            <th key={i} className="py-2 px-3 font-semibold whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {q.dataTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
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
                )}

                {/* Inline Redo Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const isSel = selected.includes(opt.key);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => toggleOpt(opt.key)}
                        className={`text-left px-3 py-2 rounded-md border text-xs flex items-start gap-2 transition-colors cursor-pointer ${
                          isSel
                            ? 'bg-[#EFF6FF] border-[#1E3A8A] text-[#1E3A8A]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:border-[#94A3B8]'
                        }`}
                      >
                        <span className="font-mono font-bold shrink-0">{opt.key}.</span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={selected.length === 0}
                    onClick={verifyRedo}
                    className="px-4 py-1.5 text-xs font-semibold bg-[#1E3A8A] text-white rounded-md disabled:opacity-40 cursor-pointer"
                  >
                    重做验证
                  </button>

                  {fb && (
                    <span
                      className={`text-xs font-semibold ${
                        fb === 'correct' ? 'text-[#059669]' : 'text-[#DC2626]'
                      }`}
                    >
                      {fb === 'correct'
                        ? `验证通过（连对进度更新为 ${entry.consecutiveCorrect}/2）`
                        : `答案有误 · 正确答案：${q.correctAnswers.join('')}`}
                    </span>
                  )}
                </div>

                {fb === 'wrong' && (
                  <p className="text-xs text-[#475569] bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0] leading-relaxed">
                    {q.explanation}
                  </p>
                )}

                {/* Personal Mistake Note */}
                <input
                  type="text"
                  value={entry.note}
                  onChange={(e) => updateMistakeNote(entry.questionId, e.target.value)}
                  placeholder="记下错因..."
                  aria-label={`第${q.chapterId}章错题笔记`}
                  className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
