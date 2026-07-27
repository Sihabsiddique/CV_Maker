/**
 * Text normalization shared by every extractor.
 *
 * "Normalized text" is the pipeline's single output contract: extractors
 * produce wildly different raw output (pdfjs joins text items, mammoth emits
 * HTML-derived lines, OCR returns noisy scans), so we funnel all of them
 * through one deterministic pass. Downstream structure analysis can then rely
 * on consistent line and paragraph boundaries regardless of the source format.
 */

/** Characters we treat as horizontal whitespace collapsible to a single space. */
const HORIZONTAL_WHITESPACE = /[^\S\r\n]+/g;

/**
 * Collapse raw extracted text into a normalized form.
 *
 * Guarantees: Unix line endings, no zero-width or BOM characters, trimmed
 * lines, runs of blank lines reduced to a single blank line (paragraph
 * boundary), and no leading/trailing whitespace overall.
 *
 * @param raw Raw text from an extractor.
 * @returns Normalized plain text, or an empty string for blank input.
 */
export function normalizeText(raw: string): string {
  if (!raw) {
    return '';
  }

  let text = raw;

  // Strip BOM and zero-width characters that survive copy/paste and OCR.
  text = text.replace(/[﻿​-‍]/g, '');

  // Unify line endings before any line-based processing.
  text = text.replace(/\r\n?/g, '\n');

  // Collapse horizontal whitespace runs (spaces, tabs, non-breaking spaces)
  // without touching newlines, then trim each line.
  text = text
    .replace(/ /g, ' ')
    .split('\n')
    .map((line) => line.replace(HORIZONTAL_WHITESPACE, ' ').trim())
    .join('\n');

  // Reduce three-or-more newlines to a single paragraph break.
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}
