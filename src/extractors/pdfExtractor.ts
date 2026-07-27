/**
 * PDF text extraction via pdfjs (`pdfjs-dist`).
 *
 * pdfjs is loaded through a dynamic import so its worker bundle never enters the
 * server/SSR path and only ships to the client when a user actually imports a
 * PDF. We read the text layer page-by-page and join items into lines; scanned
 * PDFs with no text layer yield empty output, which the pipeline reports as an
 * empty document (the caller can then fall back to OCR).
 */

import type { ExtractOptions } from './types';
import { ExtractionError } from './types';
import { normalizeText } from './normalizeText';

/**
 * Point pdfjs at its worker entry. pdfjs ≥ 4 ships an ESM worker; the bundler
 * resolves this URL and Next serves it as a static asset. Done once, lazily,
 * to avoid touching `import.meta`/worker globals during SSR.
 */
async function configureWorker(): Promise<typeof import('pdfjs-dist')> {
  const pdfjs = await import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();
  }
  return pdfjs;
}

/**
 * Extract normalized plain text from a PDF file.
 *
 * @param file The uploaded PDF.
 * @param options Extraction options; only `signal` is honored here.
 * @returns Normalized text from every page, in reading order.
 * @throws {ExtractionError} `extraction-failed` when pdfjs cannot parse the file.
 */
export async function extractPdf(
  file: Blob,
  options: ExtractOptions,
): Promise<string> {
  try {
    const pdfjs = await configureWorker();
    const data = new Uint8Array(await file.arrayBuffer());

    const loadingTask = pdfjs.getDocument({ data });
    if (options.signal) {
      options.signal.addEventListener('abort', () => void loadingTask.destroy(), {
        once: true,
      });
    }

    const doc = await loadingTask.promise;
    const pages: string[] = [];

    try {
      for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
        const page = await doc.getPage(pageNumber);
        const content = await page.getTextContent();

        // A text-content item is either a TextItem (has `str`) or a marked-content
        // marker (no `str`); keep only the former and honor pdfjs line breaks.
        let pageText = '';
        for (const item of content.items) {
          if (!('str' in item)) {
            continue;
          }
          pageText += item.str;
          pageText += item.hasEOL ? '\n' : ' ';
        }

        page.cleanup();
        pages.push(pageText);
      }
    } finally {
      await doc.destroy();
    }

    return normalizeText(pages.join('\n\n'));
  } catch (error) {
    if (error instanceof ExtractionError) {
      throw error;
    }
    throw new ExtractionError(
      'extraction-failed',
      'PDF parsing failed. The file may be protected or corrupted.',
      error,
    );
  }
}
