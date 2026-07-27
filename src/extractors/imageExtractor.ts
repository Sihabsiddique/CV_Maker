/**
 * Image text extraction via an injected OCR engine.
 *
 * This module owns no OCR implementation: it delegates to the caller-supplied
 * `OcrEngine`, mirroring how the AI import layer depends only on the
 * `AIProvider` abstraction. That keeps the pipeline free of any bundled OCR
 * dependency and lets tests drive it with a fake engine.
 */

import type { ExtractOptions, OcrEngine } from './types';
import { ExtractionError } from './types';
import { normalizeText } from './normalizeText';

/**
 * Extract normalized plain text from a raster image using OCR.
 *
 * @param file The uploaded image (PNG, JPEG, WebP, …).
 * @param options Extraction options; `ocr` is required, `signal` is forwarded.
 * @returns Normalized text recognized by the engine.
 * @throws {ExtractionError} `ocr-unavailable` when no engine is provided,
 *   `extraction-failed` when recognition throws.
 */
export async function extractImage(
  file: Blob,
  options: ExtractOptions,
): Promise<string> {
  const ocr: OcrEngine | null = options.ocr;
  if (!ocr) {
    throw new ExtractionError(
      'ocr-unavailable',
      'Image extraction requires an OCR engine, but none was provided.',
    );
  }

  try {
    const result = await ocr.recognize(file, options.signal ?? undefined);
    return normalizeText(result.text);
  } catch (error) {
    if (error instanceof ExtractionError) {
      throw error;
    }
    throw new ExtractionError(
      'extraction-failed',
      `OCR extraction failed using engine "${ocr.id}".`,
      error,
    );
  }
}
