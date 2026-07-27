/**
 * Shared, side-effect-free pattern matchers for the normalization layer.
 *
 * Every export here is a pure predicate or a frozen RegExp. Keeping them in one
 * module makes the heuristics auditable in isolation and keeps the main pass
 * (`normalizeDocument`) readable.
 */

/** BOM plus zero-width characters that survive copy/paste and OCR. */
export const INVISIBLE_CHARS = /[﻿​-‍⁠]/g;

/** Horizontal whitespace (spaces, tabs, NBSP) — never matches newlines. */
export const HORIZONTAL_WHITESPACE = /[^\S\r\n]+/g;

/**
 * Leading bullet markers we recognize: •, ·, ▪, ◦, ‣, ●, en/em dash, hyphen,
 * asterisk, and ordered markers like `1.` / `1)` / `a.` / `iv)`.
 */
const BULLET_MARKER = /^\s*(?:[•·▪◦‣●○*]|[-–—]|\d{1,3}[.)]|[a-zA-Z][.)])\s+/;

/**
 * Pure page-number / running-marker lines, e.g. `3`, `- 4 -`, `Page 2`,
 * `Page 2 of 10`, `2 / 10`. These are stripped regardless of repetition.
 */
const PAGE_MARKER =
  /^\s*(?:[-–—]\s*)?(?:page\s+)?\d{1,4}(?:\s*(?:of|\/)\s*\d{1,4})?\s*(?:[-–—])?\s*$/i;

/** True when the line is a bullet-list item that must stay on its own line. */
export function isBullet(line: string): boolean {
  return BULLET_MARKER.test(line);
}

/** True when the line is nothing but a page-number / running marker. */
export function isPageMarker(line: string): boolean {
  return PAGE_MARKER.test(line);
}

/** True when the trimmed line ends a sentence/paragraph (terminal punctuation). */
export function endsSentence(line: string): boolean {
  return /[.!?:;,)"'”’]$/.test(line.trimEnd());
}

/** True when the line ends with a hyphenated word break (`infra-`). */
export function isHyphenBreak(line: string): boolean {
  return /[A-Za-zÀ-ÿ]-$/.test(line.trimEnd());
}

/** True when the next line begins lowercase — a likely wrapped continuation. */
export function startsLowercase(line: string): boolean {
  return /^[a-zà-ÿ]/.test(line.trimStart());
}

/**
 * True when a line looks like a standalone heading (short, no terminal
 * punctuation, mostly uppercase). Such lines are never merged into neighbours,
 * protecting section ordering without *detecting* which section it is.
 */
export function looksLikeHeading(line: string): boolean {
  const t = line.trim();
  if (t.length === 0 || t.length > 60) return false;
  const letters = t.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (letters.length === 0) return false;
  const upper = t.replace(/[^A-ZÀ-Þ]/g, '').length;
  return upper / letters.length >= 0.8;
}
