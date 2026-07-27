/**
 * Contracts for the text normalization layer (M2).
 *
 * The normalizer sits between the extractors and the AI provider in the import
 * pipeline (Extractors → Normalizer → AI Provider). It receives the raw plain
 * text an extractor produced and returns a cleaner plain-text form: broken
 * lines merged, whitespace collapsed, repeated page headers/footers stripped,
 * while paragraphs, bullet lists, section ordering, dates, URLs, emails, and
 * phone numbers are preserved verbatim.
 *
 * It performs NO resume-section detection, NO AI calls, and never touches
 * ResumeData — those concerns live strictly downstream of this boundary.
 */

/** Tunable knobs for a single normalization pass. All fields are optional. */
export interface NormalizeOptions {
  /**
   * Minimum number of occurrences at which an identical short line is treated
   * as a repeated running header/footer and removed. Defaults to 2.
   */
  repeatedLineThreshold?: number;
}

/** Fully-resolved options with defaults applied. */
export type ResolvedNormalizeOptions = Required<NormalizeOptions>;
