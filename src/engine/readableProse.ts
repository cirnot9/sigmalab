/**
 * Pure editorial prose & worked-calculation structuring utilities.
 * Transforms dense textbook strings into breathable paragraphs,
 * structured numbered items (①②③), and cleanly separated calculation lines
 * without mutating source syllabus content.
 */

export type ProseBlock =
  | { type: 'paragraph'; text: string }
  | {
      type: 'numbered_list';
      items: {
        ordinal: string;
        title?: string;
        body: string;
      }[];
    };

export interface StepDetailLine {
  kind: 'equation' | 'prose';
  /** Main expression or prose sentence */
  text: string;
  /** Optional left-hand expression before the final numeric result (for visual emphasis) */
  exprPrefix?: string;
  /** Optional final result token after the last '=' or '≈' */
  exprResult?: string;
  /** Optional trailing parenthetical explanation detached cleanly */
  note?: string;
}

const CIRCLED_NUMERALS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'] as const;

/**
 * Split Chinese prose into complete sentences without breaking inside
 * quotation marks (“...”, 「...」) or parentheses ((...), （...）).
 */
export function splitSentencesSafe(raw: string): string[] {
  const text = raw.trim();
  if (!text) return [];

  const sentences: string[] = [];
  let buf = '';
  let quoteDepth = 0;
  let parenDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    buf += ch;

    if (ch === '“' || ch === '「' || ch === '『') quoteDepth += 1;
    else if (ch === '”' || ch === '」' || ch === '』') {
      quoteDepth = Math.max(0, quoteDepth - 1);
      const prev = i > 0 ? text[i - 1] : '';
      if (
        quoteDepth === 0 &&
        parenDepth === 0 &&
        (prev === '。' || prev === '！' || prev === '？')
      ) {
        const trimmed = buf.trim();
        if (trimmed) sentences.push(trimmed);
        buf = '';
        continue;
      }
    } else if (ch === '（' || ch === '(') parenDepth += 1;
    else if (ch === '）' || ch === ')') parenDepth = Math.max(0, parenDepth - 1);

    const isEndPunct = ch === '。' || ch === '！' || ch === '？';
    if (isEndPunct && quoteDepth === 0 && parenDepth === 0) {
      const trimmed = buf.trim();
      if (trimmed) sentences.push(trimmed);
      buf = '';
    }
  }

  const tail = buf.trim();
  if (tail) sentences.push(tail);
  return sentences;
}

/**
 * Group sentences into comfortable short paragraphs (ideal for 375–430px phones:
 * 2–4 lines per paragraph, ~65–105 Chinese chars max).
 */
export function chunkIntoParagraphs(text: string, maxChars = 98): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxChars + 18) return [trimmed];

  const sentences = splitSentencesSafe(trimmed);
  if (sentences.length <= 1) return [trimmed];

  const paragraphs: string[] = [];
  let current = '';

  for (const s of sentences) {
    if (!current) {
      current = s;
    } else if (current.length + s.length <= maxChars) {
      current += s;
    } else {
      paragraphs.push(current);
      current = s;
    }
  }
  if (current) paragraphs.push(current);

  // Avoid leaving a tiny orphan trailing sentence (<28 chars) if merging stays reasonable
  if (
    paragraphs.length >= 2 &&
    paragraphs[paragraphs.length - 1].length < 28 &&
    paragraphs[paragraphs.length - 2].length + paragraphs[paragraphs.length - 1].length <=
      maxChars + 36
  ) {
    const last = paragraphs.pop()!;
    paragraphs[paragraphs.length - 1] += last;
  }

  return paragraphs;
}

/**
 * Parse a raw textbook explanation into structured blocks:
 * - Extracts inline enumerated clauses (`① ... ；② ... ；③ ...`) into clean numbered lists
 *   with separated bold lead-in titles when `Title：Body` pattern is present.
 * - Splits long plain prose into short, airy paragraphs.
 */
export function parseReadableBlocks(raw: string, maxParagraphChars = 98): ProseBlock[] {
  const text = raw.trim();
  if (!text) return [];

  // Check for inline circled-numeral enumerations (at least ① and ②)
  const idx1 = text.indexOf('①');
  const idx2 = text.indexOf('②');

  if (idx1 !== -1 && idx2 > idx1) {
    const blocks: ProseBlock[] = [];
    const intro = text.slice(0, idx1).trim();
    if (intro) {
      for (const p of chunkIntoParagraphs(intro, maxParagraphChars)) {
        blocks.push({ type: 'paragraph', text: p });
      }
    }

    const enumPart = text.slice(idx1);
    const regex = /([①②③④⑤⑥⑦⑧⑨⑩])\s*([^①②③④⑤⑥⑦⑧⑨⑩]+)/g;
    const items: { ordinal: string; title?: string; body: string }[] = [];
    let match: RegExpExecArray | null;

    while ((match = regex.exec(enumPart)) !== null) {
      const symbol = match[1];
      const ordIdx = CIRCLED_NUMERALS.indexOf(symbol as (typeof CIRCLED_NUMERALS)[number]);
      const ordinal = ordIdx >= 0 ? String(ordIdx + 1).padStart(2, '0') : symbol;
      let content = match[2].trim().replace(/[；;]+$/, '').trim();
      if (!content) continue;

      // Detect leading "Title：Body" or "Title: Body" (keep title short <= 32 chars)
      let title: string | undefined;
      let body = content;
      const colonIdx = content.indexOf('：');
      if (colonIdx > 0 && colonIdx <= 34) {
        const candidateTitle = content.slice(0, colonIdx).trim();
        const candidateBody = content.slice(colonIdx + 1).trim();
        // Make sure candidate title doesn't span across a period
        if (candidateBody && !candidateTitle.includes('。')) {
          title = candidateTitle;
          body = candidateBody;
        }
      }

      items.push({ ordinal, title, body });
    }

    if (items.length >= 2) {
      // If the last item contains an extra concluding sentence unrelated to the list item,
      // keep it attached cleanly unless there's an explicit double break.
      blocks.push({ type: 'numbered_list', items });
      return blocks;
    }
  }

  return chunkIntoParagraphs(text, maxParagraphChars).map((p) => ({
    type: 'paragraph',
    text: p,
  }));
}

/**
 * Split a worked-example step string by `;` / `；` / `。` outside parentheses/quotes,
 * and further split paired equations joined by `，` when both sides carry `=` or `≈`.
 */
function splitStepClauses(raw: string): string[] {
  const text = raw.trim();
  if (!text) return [];

  const primaryClauses: string[] = [];
  let buf = '';
  let parenDepth = 0;
  let quoteDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    buf += ch;

    if (ch === '（' || ch === '(') parenDepth += 1;
    else if (ch === '）' || ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === '“' || ch === '「') quoteDepth += 1;
    else if (ch === '”' || ch === '」') quoteDepth = Math.max(0, quoteDepth - 1);

    if ((ch === '；' || ch === ';' || ch === '。' || ch === '！') && parenDepth === 0 && quoteDepth === 0) {
      const cleaned = buf.trim().replace(/[；;]+$/, '').trim();
      if (cleaned) primaryClauses.push(cleaned);
      buf = '';
    }
  }
  const rest = buf.trim().replace(/[；;]+$/, '').trim();
  if (rest) primaryClauses.push(rest);

  // Second pass: if a single clause has two parallel equations joined by `，`
  // e.g. "σ_GRR = √0.0042 = 0.06481，σ_Total = √0.0683 = 0.26134。"
  const result: string[] = [];
  for (const clause of primaryClauses) {
    const subParts: string[] = [];
    let subBuf = '';
    let pDepth = 0;
    let qDepth = 0;

    for (let i = 0; i < clause.length; i += 1) {
      const ch = clause[i];
      if (ch === '（' || ch === '(') pDepth += 1;
      else if (ch === '）' || ch === ')') pDepth = Math.max(0, pDepth - 1);
      else if (ch === '“' || ch === '「') qDepth += 1;
      else if (ch === '”' || ch === '」') qDepth = Math.max(0, qDepth - 1);

      if (ch === '，' && pDepth === 0 && qDepth === 0) {
        subParts.push(subBuf.trim());
        subBuf = '';
      } else {
        subBuf += ch;
      }
    }
    if (subBuf.trim()) subParts.push(subBuf.trim());

    // Only split on `，` when multiple sub-clauses look like independent equations
    const eqCount = subParts.filter((p) => /[=≈≤≥<>]/.test(p) && /\d/.test(p)).length;
    if (subParts.length >= 2 && eqCount >= 2) {
      for (const sp of subParts) {
        if (sp) result.push(sp.replace(/[。]+$/, ''));
      }
    } else {
      result.push(clause);
    }
  }

  return result;
}

/**
 * Determine whether a step clause is a mathematical calculation/formula line
 * and detach any trailing parenthetical annotation for high-scannability rendering.
 */
export function parseWorkedStepDetail(raw: string): StepDetailLine[] {
  const clauses = splitStepClauses(raw);

  return clauses.map((clause) => {
    const stripped = clause.replace(/[。；;]+$/, '').trim();
    // Detach trailing Chinese parenthetical note if present, e.g. "… = 24.80%（处于 10%–30% 临界区）"
    let core = stripped;
    let note: string | undefined;
    const trailingNoteMatch = stripped.match(/^(.*?)（([^（）]{4,80})）$/);
    if (trailingNoteMatch && /[=≈≤≥]/.test(trailingNoteMatch[1])) {
      core = trailingNoteMatch[1].trim();
      note = trailingNoteMatch[2].trim();
    }

    // Check if core is an equation/calculation line (contains '=' or '≈' plus numeric/symbol expression, and isn't a long narrative sentence)
    const hasEquals = /[=≈]/.test(core);
    const hasDigit = /\d/.test(core);
    const chineseCharCount = (core.match(/[\u4e00-\u9fa5]/g) ?? []).length;

    const isEquation = hasEquals && hasDigit && chineseCharCount <= 18;

    if (!isEquation) {
      return {
        kind: 'prose',
        text: clause,
      };
    }

    // Highlight the final result after the last '=' or '≈'
    const lastEqIdx = Math.max(core.lastIndexOf('='), core.lastIndexOf('≈'));
    if (lastEqIdx > 0 && lastEqIdx < core.length - 1) {
      const exprPrefix = core.slice(0, lastEqIdx + 1).trim();
      const exprResult = core.slice(lastEqIdx + 1).trim();
      return {
        kind: 'equation',
        text: core,
        exprPrefix,
        exprResult,
        note,
      };
    }

    return {
      kind: 'equation',
      text: core,
      note,
    };
  });
}

/** Generate a clean, single-sentence teaser preview for collapsed mobile sections */
export function buildSectionPreview(raw: string, maxChars = 68): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  const firstSentence = splitSentencesSafe(cleaned)[0];
  if (firstSentence && firstSentence.length <= maxChars + 14) {
    return firstSentence;
  }
  return `${cleaned.slice(0, maxChars).trim()}…`;
}
