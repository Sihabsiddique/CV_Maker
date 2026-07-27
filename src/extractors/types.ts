/**
 * Shared contracts for the document extraction pipeline.
 *
 * The extractors turn an uploaded file (PDF / DOCX / image) into *normalized
 * plain text* and nothing more. Structure analysis, field mapping, and AI
 * interpretation live downstream (see `@/services/import` and `@/ai`) and must
 * never be reached from this layer — extraction stays vendor- and
 * renderer-agnostic, mirroring the boundary drawn in `@/ai/provider`.
 */

/** File kinds the pipeline knows how to extract text from. */
export type ExtractableFormat = 'pdf' | 'docx' | 'image';

/**
 * Result of an OCR recognition pass over a single raster image.
 */
export interface OcrResult {
  /** Raw recognized text, before pipeline normalization. */
  text: string;
  /** Optional engine confidence in the range 0..1, when the engine reports it. */
  confidence: number | null;
}

/**
 * Vendor-agnostic OCR contract. The image extractor depends only on this
 * interface; concrete engines (Tesseract.js in-browser, Cloud Vision on the
 * server) are injected by the caller and implemented outside this module. This
 * keeps the pipeline free of any heavyweight OCR dependency and testable with a
 * fake engine.
 */
export interface OcrEngine {
  /** Stable identifier for diagnostics and telemetry (e.g. `'tesseract'`). */
  readonly id: string;
  /**
   * Recognize text in a raster image.
   * @param image Raw image bytes as a Blob (e.g. an uploaded PNG/JPEG file).
   * @param signal Optional abort signal to cancel long-running recognition.
   * @returns The recognized text plus optional confidence.
   */
  recognize(image: Blob, signal?: AbortSignal): Promise<OcrResult>;
}

/**
 * Options accepted by the pipeline entry point.
 */
export interface ExtractOptions {
  /**
   * OCR engine used for image inputs. Required only when extracting images;
   * PDF and DOCX extraction ignore it.
   */
  ocr: OcrEngine | null;
  /** Optional abort signal propagated to the underlying extractor. */
  signal: AbortSignal | null;
}

/** Discriminated failure reasons surfaced by the pipeline. */
export type ExtractionErrorCode =
  | 'unsupported-format'
  | 'empty-document'
  | 'ocr-unavailable'
  | 'extraction-failed';

/**
 * Typed error for every extraction failure. Carries a machine-readable `code`
 * so callers (e.g. the import wizard) can branch on the reason without parsing
 * message strings, and preserves the underlying `cause` for logging.
 */
export class ExtractionError extends Error {
  readonly code: ExtractionErrorCode;
  readonly cause: unknown;

  constructor(code: ExtractionErrorCode, message: string, cause: unknown = null) {
    super(message);
    this.name = 'ExtractionError';
    this.code = code;
    this.cause = cause;
  }
}
