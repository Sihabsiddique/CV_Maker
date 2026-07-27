/**
 * Public API for the document extraction pipeline.
 *
 * Turns an uploaded PDF, DOCX, or image into normalized plain text and nothing
 * else — no structure analysis, no field mapping, no AI. Import from
 * `@/extractors` rather than the individual modules.
 */

export { extractText, detectFormat } from './extractionPipeline';
export { extractPdf } from './pdfExtractor';
export { extractDocx } from './docxExtractor';
export { extractImage } from './imageExtractor';
export { normalizeText } from './normalizeText';

export type {
  ExtractableFormat,
  ExtractOptions,
  OcrEngine,
  OcrResult,
  ExtractionErrorCode,
} from './types';

export { ExtractionError } from './types';
