/**
 * Extraction pipeline: file → normalized plain text.
 *
 * The single public entry point for turning an uploaded document into text.
 * It resolves the file's format (by MIME type, then filename extension) and
 * dispatches to the matching extractor. Its output contract is deliberately
 * narrow — *normalized text only*. It performs no structure analysis, field
 * mapping, or AI calls; those belong to layers downstream of this one.
 */

import type { ExtractableFormat, ExtractOptions, OcrEngine } from './types';
import { ExtractionError } from './types';
import { extractPdf } from './pdfExtractor';
import { extractDocx } from './docxExtractor';
import { extractImage } from './imageExtractor';

/** MIME types recognized per format. */
const MIME_FORMATS: Readonly<Record<string, ExtractableFormat>> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'image/png': 'image',
  'image/jpeg': 'image',
  'image/webp': 'image',
  'image/tiff': 'image',
  'image/bmp': 'image',
};

/** Filename extensions recognized per format, used when MIME type is absent. */
const EXTENSION_FORMATS: Readonly<Record<string, ExtractableFormat>> = {
  pdf: 'pdf',
  docx: 'docx',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  webp: 'image',
  tiff: 'image',
  tif: 'image',
  bmp: 'image',
};

/**
 * Resolve the extractable format of a file from its MIME type, falling back to
 * its filename extension.
 *
 * @param file The uploaded file.
 * @returns The detected format, or `null` when unsupported.
 */
export function detectFormat(file: File): ExtractableFormat | null {
  const byMime = MIME_FORMATS[file.type];
  if (byMime) {
    return byMime;
  }

  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_FORMATS[extension] ?? null;
}

/** Default options: no OCR engine, no cancellation. */
const DEFAULT_OPTIONS: ExtractOptions = { ocr: null, signal: null };

/**
 * Extract normalized plain text from a supported document.
 *
 * @param file The uploaded file (PDF, DOCX, or image).
 * @param options Optional OCR engine and abort signal. An OCR engine is
 *   required only for image inputs.
 * @returns The document's normalized plain text.
 * @throws {ExtractionError} `unsupported-format` when the file type is unknown,
 *   `empty-document` when no readable text is found, `ocr-unavailable` when an
 *   image is supplied without an engine, or `extraction-failed` on parser errors.
 */
export async function extractText(
  file: File,
  options: Partial<ExtractOptions> = {},
): Promise<string> {
  const resolved: ExtractOptions = { ...DEFAULT_OPTIONS, ...options };

  const format = detectFormat(file);
  if (!format) {
    throw new ExtractionError(
      'unsupported-format',
      `Unsupported file type: ${file.type || file.name}. Upload a PDF, DOCX, or image.`,
    );
  }

  const text = await runExtractor(format, file, resolved);

  if (!text.trim()) {
    throw new ExtractionError(
      'empty-document',
      'No readable text was found. The document may be scanned, empty, or protected.',
    );
  }

  return text;
}

/** Dispatch to the extractor for a resolved format. */
function runExtractor(
  format: ExtractableFormat,
  file: File,
  options: ExtractOptions,
): Promise<string> {
  switch (format) {
    case 'pdf':
      return extractPdf(file, options);
    case 'docx':
      return extractDocx(file, options);
    case 'image':
      return extractImage(file, options);
    default:
      return assertNeverFormat(format);
  }
}

/** Compile-time exhaustiveness guard over ExtractableFormat. */
function assertNeverFormat(format: never): never {
  throw new ExtractionError(
    'unsupported-format',
    `Unhandled extraction format: ${JSON.stringify(format)}`,
  );
}

export type { OcrEngine, ExtractableFormat };
