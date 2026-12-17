import { useMemo } from 'react';
import katex from 'katex';
import { ArrowRight } from 'lucide-react';
import type { FormulaBlock } from '../types';
import { TOPIC_FORMULA_BLOCKS } from '../data/formulaBlocks';

interface FormulaBlockListProps {
  topicId: string;
  fallbackFormulas?: string[];
}

function KatexDisplay({ latex }: { latex: string }) {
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
      <div className="font-mono text-xs text-[#0F172A] py-2 overflow-x-auto">{latex}</div>
    );
  }

  return (
    <div
      className="formula-katex overflow-x-auto py-1"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function FormulaBlockList({ topicId, fallbackFormulas = [] }: FormulaBlockListProps) {
  const blocks: FormulaBlock[] | undefined = TOPIC_FORMULA_BLOCKS[topicId];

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
        <div key={idx} className="px-4 sm:px-5 py-4 space-y-2">
          <div className="flex items-baseline justify-between gap-3">
            <div className="text-xs font-semibold text-[#1E3A8A]">{block.label}</div>
            {blocks.length > 1 && (
              <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                ({idx + 1})
              </span>
            )}
          </div>

          {block.latex && <KatexDisplay latex={block.latex} />}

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
            <p className="text-xs text-[#64748B] leading-relaxed pt-1">{block.note}</p>
          )}
        </div>
      ))}
    </div>
  );
}
