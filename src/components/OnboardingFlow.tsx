import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SYLLABUS_TOPICS } from '../data/syllabus';
import { calculateCapability, normalPdf } from '../engine/statistics';
import { useLearner } from '../store/LearnerContext';
import type { BeltLevel } from '../types';

const WY_COUNT = SYLLABUS_TOPICS.filter((t) => t.belts.includes('white_yellow')).length;

const GOAL_OPTIONS: {
  id: BeltLevel;
  title: string;
  meta: string;
  firstChapter: string;
  examSummary: string;
}[] = [
  {
    id: 'white_yellow',
    title: '从零入门（白带 / 黄带）',
    meta: `核心思维 · 基础质量工具 · ${WY_COUNT} 个考点`,
    firstChapter: '第 1 章 · 六西格玛理念与 3.4 DPMO',
    examSummary: '从零建立数据决策习惯，可随时进阶绿带',
  },
  {
    id: 'green',
    title: '备考注册绿带',
    meta: '《六西格玛绿带手册》8 章 · 100 分模考',
    firstChapter: '第 1 章 · 六西格玛管理概论',
    examSummary: '150 分钟全真模拟，60 分达标',
  },
  {
    id: 'black',
    title: '冲刺注册黑带',
    meta: '《六西格玛管理（第三版）》10 章 · 120 分模考',
    firstChapter: '第 1 章 · 六西格玛管理概论',
    examSummary: '180 分钟全真模拟，80 分达标',
  },
];

export function OnboardingFlow() {
  const { completeOnboarding } = useLearner();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [selectedBelt, setSelectedBelt] = useState<BeltLevel>('green');
  const [shiftSigma, setShiftSigma] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  const selectedGoal = GOAL_OPTIONS.find((g) => g.id === selectedBelt) ?? GOAL_OPTIONS[1];
  const trackTopicCount = useMemo(
    () => SYLLABUS_TOPICS.filter((t) => t.belts.includes(selectedBelt)).length,
    [selectedBelt],
  );

  // Live statistical engine calculation (real product interaction, not a mockup)
  const cap = useMemo(
    () =>
      calculateCapability({
        usl: 56,
        lsl: 44,
        mean: 50 + shiftSigma,
        sigmaWithin: 1.0,
        sigmaBetween: 0,
      }),
    [shiftSigma],
  );

  const svgGeometry = useMemo(() => {
    const w = 520;
    const h = 148;
    const padX = 24;
    const baseY = 124;
    const xMin = 42;
    const xMax = 58;
    const toX = (val: number) => padX + ((val - xMin) / (xMax - xMin)) * (w - padX * 2);
    const maxY = normalPdf(cap.mean, cap.mean, 1.0);

    const curvePts: string[] = [];
    const fillPts: string[] = [`M ${toX(xMin).toFixed(1)} ${baseY}`];
    for (let i = 0; i <= 96; i += 1) {
      const x = xMin + (i / 96) * (xMax - xMin);
      const y = normalPdf(x, cap.mean, 1.0);
      const px = toX(x);
      const py = baseY - (y / (maxY * 1.15)) * 98;
      curvePts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
      fillPts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    fillPts.push(`L ${toX(xMax).toFixed(1)} ${baseY} Z`);

    return {
      w,
      h,
      baseY,
      lslX: toX(44),
      uslX: toX(56),
      targetX: toX(50),
      meanX: toX(cap.mean),
      curvePath: curvePts.join(' '),
      fillPath: fillPts.join(' '),
    };
  }, [cap.mean]);

  const liveInsight = useMemo(() => {
    if (shiftSigma < 0.25) {
      return '过程居中时几乎没有缺陷。向右拖动滑块，看看均值偏移带来的变化。';
    }
    if (shiftSigma >= 1.35 && shiftSigma <= 1.65) {
      return '偏移 1.5σ 时，每百万件出现 3.4 个缺陷——这就是六西格玛的标准定义。';
    }
    if (shiftSigma > 1.65) {
      return '偏移越大，尾端越快冲出规格红线。管住波动与中心，比放宽公差更关键。';
    }
    return '随着中心向右漂移，距离上限越来越近，缺陷率开始上升。';
  }, [shiftSigma]);

  const goToStep = (target: 1 | 2 | 3) => {
    setDirection(target >= step ? 'next' : 'prev');
    setStep(target);
  };

  const fmtDpmo = (v: number) =>
    v < 1 ? v.toFixed(3) : v < 100 ? v.toFixed(1) : Math.round(v).toLocaleString();

  const stepAnimClass = direction === 'next' ? 'motion-step-next' : 'motion-step-prev';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F8FAFC] overflow-y-auto flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="首次使用引导"
      data-testid="onboarding-flow"
    >
      {/* Top minimal chrome */}
      <div className="w-full max-w-[680px] mx-auto px-6 pt-8 pb-4 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#0F172A]">
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#1E3A8A] shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M16.5 7H8.5L13 12L8.5 17H16.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>SigmaLab</span>
        </div>

        <button
          type="button"
          onClick={() => completeOnboarding(undefined, false)}
          className="text-xs text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          跳过
        </button>
      </div>

      {/* Hairline 3-step progress rail */}
      <div className="w-full max-w-[680px] mx-auto px-6">
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="h-[2px] bg-[#E2E8F0] overflow-hidden rounded-full">
              <div
                className={`h-full transition-all duration-300 ${
                  step >= s ? 'bg-[#1E3A8A] w-full' : 'bg-transparent w-0'
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Main centered stage */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div key={step} className={`w-full max-w-[632px] ${stepAnimClass}`}>
          {step === 1 && (
            <div className="space-y-8">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  你的目标是什么？
                </h1>
                <p className="text-sm text-[#64748B]">
                  选定后将自动匹配对应教材目录与模拟考卷，随时可改。
                </p>
              </div>

              <div
                className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]"
                role="radiogroup"
                aria-label="选择学习目标"
              >
                {GOAL_OPTIONS.map((opt) => {
                  const active = selectedBelt === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedBelt(opt.id)}
                      className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                        active ? 'bg-[#EFF6FF]/70' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div
                          className={`text-sm sm:text-base font-semibold ${
                            active ? 'text-[#1E3A8A]' : 'text-[#0F172A]'
                          }`}
                        >
                          {opt.title}
                        </div>
                        <div className="text-xs text-[#64748B]">{opt.meta}</div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors cursor-pointer"
                >
                  下一步
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-7">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  10 秒感受什么是六西格玛
                </h1>
                <p className="text-sm text-[#64748B]">{liveInsight}</p>
              </div>

              {/* Single clean instrument surface — no nested cards */}
              <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-5">
                <div className="grid grid-cols-3 gap-4 pb-4 border-b border-[#E2E8F0] font-mono tabular-nums">
                  <div>
                    <div className="text-xs text-[#64748B]">过程能力 Cpk</div>
                    <div
                      className="text-2xl font-bold text-[#0F172A] mt-0.5"
                      data-testid="onboarding-cpk"
                    >
                      {cap.cpk.toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B]">每百万件缺陷</div>
                    <div
                      className={`text-2xl font-bold mt-0.5 ${
                        cap.dpmoLong <= 4 ? 'text-[#059669]' : cap.dpmoLong < 1000 ? 'text-[#0284C7]' : 'text-[#DC2626]'
                      }`}
                      data-testid="onboarding-dpmo"
                    >
                      {fmtDpmo(cap.dpmoLong)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#64748B]">合格率</div>
                    <div className="text-2xl font-bold text-[#0F172A] mt-0.5">
                      {cap.yieldLongPct.toFixed(cap.yieldLongPct > 99.9 ? 4 : 2)}%
                    </div>
                  </div>
                </div>

                <svg
                  viewBox={`0 0 ${svgGeometry.w} ${svgGeometry.h}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label="正态分布均值偏移实时曲线"
                >
                  <line
                    x1={24}
                    y1={svgGeometry.baseY}
                    x2={svgGeometry.w - 24}
                    y2={svgGeometry.baseY}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                  />
                  {/* LSL / USL */}
                  <line
                    x1={svgGeometry.lslX}
                    y1={18}
                    x2={svgGeometry.lslX}
                    y2={svgGeometry.baseY}
                    stroke="#DC2626"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={svgGeometry.lslX}
                    y={13}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#DC2626"
                  >
                    LSL (-6σ)
                  </text>
                  <line
                    x1={svgGeometry.uslX}
                    y1={18}
                    x2={svgGeometry.uslX}
                    y2={svgGeometry.baseY}
                    stroke="#DC2626"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={svgGeometry.uslX}
                    y={13}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#DC2626"
                  >
                    USL (+6σ)
                  </text>
                  {/* Target center */}
                  <line
                    x1={svgGeometry.targetX}
                    y1={24}
                    x2={svgGeometry.targetX}
                    y2={svgGeometry.baseY}
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="2 3"
                  />
                  {/* Live distribution curve */}
                  <path d={svgGeometry.fillPath} fill="rgba(2, 132, 199, 0.10)" />
                  <path d={svgGeometry.curvePath} fill="none" stroke="#1E3A8A" strokeWidth="2.2" />
                  {/* Live mean indicator */}
                  <line
                    x1={svgGeometry.meanX}
                    y1={26}
                    x2={svgGeometry.meanX}
                    y2={svgGeometry.baseY}
                    stroke="#0284C7"
                    strokeWidth="1.5"
                  />
                  <text
                    x={svgGeometry.meanX}
                    y={140}
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#0284C7"
                    fontWeight="600"
                  >
                    μ {shiftSigma === 0 ? '(居中)' : `+${shiftSigma.toFixed(1)}σ`}
                  </text>
                </svg>

                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#334155]">过程均值偏移</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShiftSigma(1.5);
                          setHasDragged(true);
                        }}
                        className="text-[#0284C7] hover:underline font-mono cursor-pointer"
                      >
                        设为 1.5σ 基准
                      </button>
                      <span className="font-mono font-bold text-[#1E3A8A] tabular-nums">
                        {shiftSigma.toFixed(1)}σ
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2.5}
                    step={0.1}
                    value={shiftSigma}
                    aria-label="过程均值偏移"
                    onChange={(e) => {
                      setShiftSigma(Number(e.target.value));
                      setHasDragged(true);
                    }}
                    className="eng-slider w-full"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-[#94A3B8] tabular-nums">
                    <span>0.0σ</span>
                    <span>1.5σ（3.4 DPMO）</span>
                    <span>2.5σ</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  返回
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors cursor-pointer"
                >
                  {hasDragged ? '看懂了，继续' : '下一步'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  你的学习路线已准备好
                </h1>
                <p className="text-sm text-[#64748B]">
                  每个知识点都配有案例、交互实验和随堂真题。
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0] text-sm">
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">当前目标</span>
                  <span className="font-semibold text-[#0F172A]">{selectedGoal.title}</span>
                </div>
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">考点数量</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {trackTopicCount} 个核心考点
                  </span>
                </div>
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">第一站</span>
                  <span className="font-medium text-[#1E3A8A]">{selectedGoal.firstChapter}</span>
                </div>
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <span className="text-[#64748B]">目标模考</span>
                  <span className="text-[#334155]">{selectedGoal.examSummary}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  返回
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => completeOnboarding(selectedBelt, false)}
                    className="px-4 py-2.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    先看总览
                  </button>
                  <button
                    type="button"
                    onClick={() => completeOnboarding(selectedBelt, true)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors cursor-pointer"
                  >
                    开始学习
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
