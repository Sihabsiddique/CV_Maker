/**
 * Text normalization layer (M2).
 *
 * Turns the raw plain text emitted by any extractor into a clean, consistent
 * plain-text form for the downstream AI provider. The pass is deterministic and
 * purely textual — it does not classify resume sections, call any AI, or touch
 * ResumeData.
 *
 * Pipeline of the single pass (order matters):
 *   1. Sanitize invisible characters and unify line endings.
 *   2. Collapse duplicate horizontal whitespace and trim each line.
 *   3. Remove repeated running headers/footers and pure page-number lines.
 *   4. Merge lines broken mid-sentence back into paragraphs.
 *   5. Collapse runs of blank lines to a single paragraph boundary.
 *
 * Preserved verbatim throughout: paragraph boundaries, bullet lists, the
 * relative ordering of sections, and any dates, URLs, emails, or phone numbers
 * (these are never rewritten — only surrounding whitespace/line-joins change).
 */

import type { NormalizeOptions, ResolvedNormalizeOptions } from './types';
import {
  INVISIBLE_CHARS,
  HORIZONTAL_WHITESPACE,
  isBullet,
  isPageMarker,
  endsSentence,
  isHyphenBreak,
  startsLowercase,
  looksLikeHeading,
} from './patterns';

const DEFAULTS: ResolvedNormalizeOptions = {
  repeatedLineThreshold: 2,
};

/**
 * Normalize raw extracted text.
 *
 * @param raw Raw text from an extractor (any format).
 * @param options Optional tuning; see {@link NormalizeOptions}.
 * @returns Normalized plain text, or `''` for blank/empty input.
 */
export function normalizeDocument(raw: string, options: NormalizeOptions = {}): string {
  if (!raw) return '';
  const opts: ResolvedNormalizeOptions = { ...DEFAULTS, ...options };

  const cleaned = sanitize(raw);
  const trimmedLines = collapseWhitespace(cleaned);
  const withoutRunning = removeRunningLines(trimmedLines, opts);
  const merged = mergeBrokenLines(withoutRunning);
  return joinParagraphs(merged);
}

/** Strip invisible characters and normalize CR/CRLF to LF. */
function sanitize(raw: string): string {
  return raw.replace(INVISIBLE_CHARS, '').replace(/\r\n?/g, '\n');
}

/** Collapse horizontal whitespace runs and trim each line. */
function collapseWhitespace(text: string): string[] {
  return text.split('\n').map((line) => line.replace(HORIZONTAL_WHITESPACE, ' ').trim());
}

/**
 * Remove pure page-number lines and identical short lines that recur at or
 * above the threshold (running headers/footers). Blank lines and bullet items
 * are never treated as running lines. Section ordering is untouched because we
 * only delete lines, never reorder them.
 */
function removeRunningLines(lines: string[], opts: ResolvedNormalizeOptions): string[] {
  const counts = new Map<string, number>();
  for (const line of lines) {
    if (isRunningCandidate(line)) {
      counts.set(line, (counts.get(line) ?? 0) + 1);
    }
  }

  return lines.filter((line) => {
    if (isPageMarker(line) && line.length > 0) return false;
    if (!isRunningCandidate(line)) return true;
    return (counts.get(line) ?? 0) < opts.repeatedLineThreshold;
  });
}

/**
 * A running-header/footer candidate: a short, non-blank, non-bullet line. The
 * shortness bound avoids deleting a genuine repeated sentence of body text.
 */
function isRunningCandidate(line: string): boolean {
  return line.length > 0 && line.length <= 80 && !isBullet(line);
}

/**
 * Merge lines that were split mid-sentence by the extractor back together,
 * while keeping real paragraph and list boundaries intact.
 *
 * A line joins onto the previous one when the previous line did not end a
 * sentence, neither line is a bullet or heading, and the break looks like a
 * soft wrap (hyphenated word break, or the next line continues lowercase / the
 * previous line lacked terminal punctuation). Hyphenated breaks are de-hyphenated.
 */
function mergeBrokenLines(lines: string[]): string[] {
  const out: string[] = [];

  for (const current of lines) {
    const prev = out[out.length - 1];

    if (prev === undefined || !shouldMerge(prev, current)) {
      out.push(current);
      continue;
    }

    if (isHyphenBreak(prev)) {
      out[out.length - 1] = prev.replace(/-$/, '') + current.trimStart();
    } else {
      out[out.length - 1] = `${prev} ${current.trimStart()}`.replace(HORIZONTAL_WHITESPACE, ' ');
    }
  }

  return out;
}

/** Decide whether `current` is a soft-wrapped continuation of `prev`. */
function shouldMerge(prev: string, current: string): boolean {
  if (prev.length === 0 || current.length === 0) return false;
  if (isBullet(prev) || isBullet(current)) return false;
  if (looksLikeHeading(prev) || looksLikeHeading(current)) return false;

  if (isHyphenBreak(prev)) return true;
  if (endsSentence(prev)) return false;
  // Conservative: only merge on a strong continuation signal (next line begins
  // lowercase). This avoids swallowing distinct short lines such as address or
  // contact fields that simply lack terminal punctuation.
  return startsLowercase(current);
}

/**
 * Re-join the merged lines, reducing runs of blank lines to a single blank
 * line (one paragraph boundary) and trimming the overall result.
 */
function joinParagraphs(lines: string[]): string {
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
