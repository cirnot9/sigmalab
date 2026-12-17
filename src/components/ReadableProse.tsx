import { useMemo } from 'react';
import { parseReadableBlocks, parseWorkedStepDetail } from '../engine/readableProse';

interface ReadableProseProps {
  text: string;
  /** Compact variant for callouts, case contexts, and explanations */
  compact?: boolean;
  /** Max characters per paragraph chunk before inserting natural breathing break */
  maxParagraphChars?: number;
  className?: string;
}

/**
 * Editorial readable prose renderer optimized for both mobile (390px) and desktop (1440px).
 * Automatically chunks long textbook walls into breathable 2–4 line paragraphs
 * and elevates inline `① ② ③` enumerations into structured Swiss editorial items.
 */
export function ReadableProse({
  text,
  compact = false,
  maxParagraphChars = 94,
  className = '',
}: ReadableProseProps) {
  const blocks = useMemo(
    () => parseReadableBlocks(text, maxParagraphChars),
    [text, maxParagraphChars],
  );

  const textCls = compact
    ? 'text-[13.5px] sm:text-sm leading-[1.72] sm:leading-[1.78] text-[#334155]'
    : 'text-[14.5px] sm:text-[15px] leading-[1.76] sm:leading-[1.82] text-[#1E293B]';

  return (
    <div className={`space-y-3 max-w-[70ch] ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'paragraph') {
          return (
            <p key={bIdx} className={textCls}>
              {block.text}
            </p>
          );
        }

        return (
          <ol
            key={bIdx}
            className="space-y-2.5 pt-0.5 divide-y divide-[#F1F5F9]"
            data-testid="readable-enum-list"
          >
            {block.items.map((item, iIdx) => (
              <li
                key={iIdx}
                className={`flex items-start gap-2.5 ${iIdx > 0 ? 'pt-2.5' : ''}`}
              >
                <span className="font-mono text-[11px] font-bold text-[#0284C7] tabular-nums shrink-0 mt-[4px] select-none">
                  {item.ordinal}
                </span>
                <div className="min-w-0 space-y-0.5">
                  {item.title && (
                    <div className="text-[13.5px] sm:text-[14.5px] font-semibold text-[#0F172A] leading-snug">
                      {item.title}
                    </div>
                  )}
                  <p className={textCls}>{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        );
      })}
    </div>
  );
}

/**
 * Structured calculation-step renderer for worked walkthroughs.
 * Separates chained equations (`VarComp(GRR) = ...`, `σ_GRR = ...`) into clean,
 * scannable tabular-mono lines with highlighted numeric outcomes and quiet notes.
 */
export function WorkedStepDetail({ text }: { text: string }) {
  const lines = useMemo(() => parseWorkedStepDetail(text), [text]);

  return (
    <div className="space-y-2" data-testid="worked-step-lines">
      {lines.map((line, idx) => {
        if (line.kind === 'equation') {
          return (
            <div
              key={idx}
              className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md"
            >
              <div className="font-mono tabular-nums text-[12.5px] sm:text-[13px] leading-relaxed text-[#334155] break-words">
                {line.exprPrefix && line.exprResult ? (
                  <>
                    <span>{line.exprPrefix} </span>
                    <strong className="font-semibold text-[#1E3A8A]">{line.exprResult}</strong>
                  </>
                ) : (
                  <span className="text-[#0F172A]">{line.text}</span>
                )}
              </div>
              {line.note && (
                <div className="text-[12px] text-[#64748B] leading-snug mt-1">
                  {line.note}
                </div>
              )}
            </div>
          );
        }

        return (
          <p
            key={idx}
            className="text-[13.5px] sm:text-sm text-[#334155] leading-[1.72] sm:leading-[1.78]"
          >
            {line.text}
          </p>
        );
      })}
    </div>
  );
}
