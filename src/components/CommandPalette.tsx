import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Briefcase, FlaskConical, Search, Target, X } from 'lucide-react';
import { CAPSTONE_PROJECTS } from '../data/capstoneCases';
import { QUESTION_BANK } from '../data/questions';
import { SYLLABUS_TOPICS } from '../data/syllabus';
import { useLearner } from '../store/LearnerContext';
import type { LabId } from '../types';

const LAB_ITEMS: { id: LabId; presetId?: string; title: string; keywords: string }[] = [
  { id: 'capability', title: '过程能力分析器（Cp/Cpk/Pp/Ppk/Cpm + 原始数据粘贴）', keywords: 'cp cpk pp ppk cpm dpmo 过程能力 正态' },
  { id: 'spc', title: 'SPC 控制图实验室（X̄-R · 八大判异 · ARL 曲线）', keywords: 'spc xbar r 控制图 判异 arl' },
  { id: 'hypothesis_doe', title: '假设检验、功效样本量与 2² DOE 等高线', keywords: 'ttest p值 功效 样本量 doe 析因 交互' },
  { id: 'anova_regression', presetId: 'anova', title: '单因子 ANOVA 方差分析、回归残差诊断与统计选型向导', keywords: 'anova 方差分析 回归 残差 离群 选型 向导 minitab' },
  { id: 'msa', title: 'MSA 测量系统分析（Gage R&R ANOVA · ndc · Kappa）', keywords: 'msa gage r&r grr ndc kappa 重复性 再现性' },
  { id: 'fmea_fishbone', title: 'FMEA 风险热力矩阵与 6M 鱼骨图', keywords: 'fmea rpn 鱼骨图 6m 严重度' },
  { id: 'lean_toolkit', title: '精益与六西格玛计算箱（DPMO / RTY / OEE / 利特尔法则）', keywords: 'dpmo rty oee 精益 little 节拍' },
];

export function CommandPalette() {
  const { commandOpen, setCommandOpen, openTopic, openLab, launchExam, setActiveTab } = useLearner();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const topics = SYLLABUS_TOPICS.filter((t) => {
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.essence.toLowerCase().includes(q) ||
        t.formulas.some((f) => f.toLowerCase().includes(q)) ||
        `第${t.chapterId}章`.includes(q)
      );
    }).slice(0, 6);

    const labs = LAB_ITEMS.filter((l) => {
      if (!q) return true;
      return l.title.toLowerCase().includes(q) || l.keywords.includes(q);
    }).slice(0, 5);

    const cases = CAPSTONE_PROJECTS.filter((c) => {
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        'dmaic 实战 沙盘 黑带 案例'.includes(q)
      );
    });

    const questions = q
      ? QUESTION_BANK.filter(
          (item) =>
            item.stem.toLowerCase().includes(q) || item.explanation.toLowerCase().includes(q),
        ).slice(0, 4)
      : [];

    return { topics, labs, cases, questions };
  }, [query]);

  if (!commandOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局快速检索"
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-start justify-center pt-[10vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCommandOpen(false);
      }}
    >
      <div className="bg-white border border-[#E2E8F0] rounded-lg w-full max-w-2xl shadow-lg overflow-hidden motion-modal">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0]">
          <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索考点、公式、实验室或真题（如 Cpk、Gage R&R、VIF）"
            aria-label="全局检索输入框"
            className="flex-1 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            aria-label="关闭全局检索"
            className="p-1 text-[#64748B] hover:text-[#0F172A] rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#E2E8F0]">
          {/* Matching Labs */}
          {results.labs.length > 0 && (
            <div className="p-3 space-y-1">
              <div className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">交互实验室</div>
              {results.labs.map((lab) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => openLab(lab.id, lab.presetId)}
                  className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[#F8FAFC] flex items-center justify-between gap-2 text-xs text-[#0F172A] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <FlaskConical className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
                    <span className="truncate font-medium">{lab.title}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {/* Matching DMAIC Capstone Projects */}
          {results.cases.length > 0 && (
            <div className="p-3 space-y-1">
              <div className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">黑带 DMAIC 工业沙盘</div>
              {results.cases.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveTab('cases');
                    setCommandOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[#F8FAFC] flex items-center justify-between gap-2 text-xs text-[#0F172A] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Briefcase className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[#64748B] shrink-0">{c.code}</span>
                    <span className="truncate font-medium">{c.title}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {/* Matching Topics */}
          {results.topics.length > 0 && (
            <div className="p-3 space-y-1">
              <div className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">大纲知识点</div>
              {results.topics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openTopic(t.id)}
                  className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[#F8FAFC] flex items-center justify-between gap-3 text-xs cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <BookOpen className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[#64748B] shrink-0">Ch.{t.chapterId}</span>
                    <span className="font-medium text-[#0F172A] truncate">{t.title}</span>
                  </span>
                  <span className="text-[11px] font-mono text-[#94A3B8] shrink-0">{t.bbSection}</span>
                </button>
              ))}
            </div>
          )}

          {/* Matching Exam Questions */}
          {results.questions.length > 0 && (
            <div className="p-3 space-y-1">
              <div className="px-2 py-1 text-[11px] font-semibold text-[#64748B]">匹配中质协考题</div>
              {results.questions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => launchExam('chapter_drill', item.chapterId)}
                  className="w-full text-left px-2.5 py-2 rounded-md hover:bg-[#F8FAFC] flex items-center justify-between gap-2 text-xs cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Target className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[#64748B] shrink-0">
                      {item.certification === 'black' ? '黑带' : '绿带'}·第{item.chapterId}章
                    </span>
                    <span className="truncate text-[#334155]">{item.stem}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.labs.length === 0 &&
            results.cases.length === 0 &&
            results.topics.length === 0 &&
            results.questions.length === 0 && (
              <div className="p-8 text-center text-xs text-[#64748B]">未找到匹配的考点、公式或实验室</div>
            )}
        </div>
      </div>
    </div>
  );
}
