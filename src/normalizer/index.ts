/**
 * Public API for the text normalization layer (M2).
 *
 * Sits between the extractors and the AI provider: it consumes the raw plain
 * text an extractor produced and returns cleaner plain text. It performs no
 * resume-section detection, no AI calls, and never touches ResumeData. Import
 * from `@/normalizer` rather than the individual modules.
 */

export { normalizeDocument } from './normalizeDocument';
export type { NormalizeOptions } from './types';
