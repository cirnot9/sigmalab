import { useMemo, useState } from 'react';
import katex from 'katex';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import type { FormulaBlock } from '../types';
import { TOPIC_FORMULA_BLOCKS } from '../data/formulaBlocks';
import { SYLLABUS_TOPICS } from '../data/syllabus';

interface FormulaBlockListProps {
  topicId?: string;
  blocks?: FormulaBlock[];
  fallbackFormulas?: string[];
  compact?: boolean;
}

export function KatexDisplay({ latex, compact = false }: { latex: string; compact?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex]);

  if (!html) {
    return (
      <div className="font-mono text-xs text-[#0F172A] py-1.5 overflow-x-auto">{latex}</div>
    );
  }

  return (
    <div
      className={`formula-katex overflow-x-auto ${compact ? 'py-0.5 text-[13px]' : 'py-1'}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function FormulaBlockList({
  topicId,
  blocks: explicitBlocks,
  fallbackFormulas = [],
  compact = false,
}: FormulaBlockListProps) {
  const blocks: FormulaBlock[] | undefined =
    explicitBlocks ?? (topicId ? TOPIC_FORMULA_BLOCKS[topicId] : undefined);

  if (!blocks || blocks.length === 0) {
    return (
      <div className="space-y-2.5">
        {fallbackFormulas.map((formula, idx) => (
          <div
            key={idx}
            className="px-4 py-3 bg-white border border-[#E2E8F0] rounded-md font-mono text-xs sm:text-[13px] text-[#0F172A] leading-relaxed overflow-x-auto"
          >
            {formula}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]"
      data-testid="formula-block-list"
    >
      {blocks.map((block, idx) => (
        <div key={idx} className={`${compact ? 'px-3.5 py-3 space-y-1.5' : 'px-4 sm:px-5 py-4 space-y-2'}`}>
          <div className="flex items-baseline justify-between gap-3">
            <div className="text-xs font-semibold text-[#1E3A8A]">{block.label}</div>
            {blocks.length > 1 && (
              <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                ({idx + 1})
              </span>
            )}
          </div>

          {block.latex && <KatexDisplay latex={block.latex} compact={compact} />}

          {block.steps && block.steps.length > 0 && (
            <div className="flex flex-wrap items-center gap-y-2 gap-x-1.5 pt-0.5">
              {block.steps.map((step, sIdx) => (
                <div key={sIdx} className="inline-flex items-center gap-1.5">
                  <span className="px-2.5 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs font-medium text-[#0F172A]">
                    {step}
                  </span>
                  {sIdx < block.steps!.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          )}

          {block.note && (
            <p className="text-xs text-[#64748B] leading-relaxed pt-0.5">{block.note}</p>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * On-demand Formula Reference Drawer across all 50 CAQ syllabus topics.
 * Disclosed only when requested — keeps primary workspaces uncluttered.
 */
interface FormulaSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  onJumpTopic: (topicId: string) => void;
}

const CHAPTER_FILTERS = [
  { id: 0, label: '全部章节' },
  { id: 1, label: '第1–2章 概论与绩效' },
  { id: 5, label: '第5章 测量与能力' },
  { id: 6, label: '第6章 分析与检验' },
  { id: 7, label: '第7章 改进与DOE' },
  { id: 8, label: '第8章 SPC控制' },
  { id: 9, label: '第9–10章 DFSS与精益' },
];

export function FormulaSheetDrawer({ open, onClose, onJumpTopic }: FormulaSheetDrawerProps) {
  const [query, setQuery] = useState('');
  const [chapterGroup, setChapterGroup] = useState(0);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYLLABUS_TOPICS.flatMap((topic) => {
      const blocks = (TOPIC_FORMULA_BLOCKS[topic.id] ?? []).filter((b) => Boolean(b.latex));
      if (blocks.length === 0) return [];
      if (chapterGroup === 1 && topic.chapterId > 4) return [];
      if (chapterGroup === 5 && topic.chapterId !== 5) return [];
      if (chapterGroup === 6 && topic.chapterId !== 6) return [];
      if (chapterGroup === 7 && topic.chapterId !== 7) return [];
      if (chapterGroup === 8 && topic.chapterId !== 8) return [];
      if (chapterGroup === 9 && topic.chapterId < 9) return [];

      return blocks
        .filter((b) => {
          if (!q) return true;
          return (
            b.label.toLowerCase().includes(q) ||
            (b.latex ?? '').toLowerCase().includes(q) ||
            (b.note ?? '').toLowerCase().includes(q) ||
            topic.title.toLowerCase().includes(q)
          );
        })
        .map((block, idx) => ({
          key: `${topic.id}_${idx}`,
          topicId: topic.id,
          chapterId: topic.chapterId,
          topicTitle: topic.title,
          block,
        }));
    });
  }, [query, chapterGroup]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="六西格玛标准公式速查手册"
      className="fixed inset-0 z-50 bg-[#0F172A]/40 backdrop-blur-[2px] flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-2xl h-full border-l border-[#E2E8F0] shadow-xl flex flex-col motion-drawer-right">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">六西格玛标准公式速查手册</h2>
            <p className="text-xs text-[#64748B] font-mono tabular-nums mt-0.5">
              共 {items.length} 条独立数理公式块 · 中质协绿带 / 黑带通用
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭公式速查手册"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="检索公式名称或符号（如 Cpk、Gage、Welch、ANOVA、UCL、OEE）"
              aria-label="搜索公式"
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CHAPTER_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setChapterGroup(f.id)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  chapterGroup === f.id
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] font-medium'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#94A3B8]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
          {items.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#64748B]">没有匹配的数理公式</div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="px-6 py-4 space-y-2 hover:bg-[#F8FAFC]/50">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="text-xs font-semibold text-[#1E3A8A]">{item.block.label}</div>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpTopic(item.topicId);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#1E3A8A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="font-mono">第{item.chapterId}章</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
                {item.block.latex && <KatexDisplay latex={item.block.latex} compact />}
                {item.block.note && (
                  <p className="text-xs text-[#64748B] leading-relaxed">{item.block.note}</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
