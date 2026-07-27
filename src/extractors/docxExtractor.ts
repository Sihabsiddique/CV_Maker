/**
 * DOCX text extraction via mammoth.
 *
 * mammoth converts a .docx into semantic HTML; we derive plain text from that
 * HTML so block boundaries (paragraphs, headings, list items, table rows)
 * become line breaks the downstream structure analyzer can read. When the HTML
 * conversion yields nothing, we fall back to mammoth's raw-text extraction.
 */

import * as mammoth from "mammoth";

import type { ExtractOptions } from "./types";
import { ExtractionError } from "./types";
import { normalizeText } from "./normalizeText";

/** HTML entities mammoth may emit, mapped to their literal characters. */
const HTML_ENTITIES: ReadonlyArray<readonly [RegExp, string]> = [
  [/&amp;/g, "&"],
  [/&lt;/g, "<"],
  [/&gt;/g, ">"],
  [/&quot;/g, '"'],
  [/&#39;/g, "'"],
  [/&nbsp;/g, " "],
];

/**
 * Convert mammoth's HTML output to line-structured plain text. Block-level tags
 * become newlines; list items are bulleted; remaining tags are stripped.
 */
function htmlToText(html: string): string {
  let text = html;

  text = text.replace(/<\/h[1-6]>/gi, "\n\n");
  text = text.replace(/<h[1-6][^>]*>/gi, "");
  text = text.replace(/<\/p>/gi, "\n");
  text = text.replace(/<p[^>]*>/gi, "");
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<li[^>]*>/gi, "• ");
  text = text.replace(/<\/li>/gi, "\n");
  text = text.replace(/<\/(?:ul|ol)>/gi, "\n");
  text = text.replace(/<(?:ul|ol)[^>]*>/gi, "");
  text = text.replace(/<\/tr>/gi, "\n");
  text = text.replace(/<td[^>]*>/gi, " | ");
  text = text.replace(/<[^>]+>/g, "");

  for (const [pattern, replacement] of HTML_ENTITIES) {
    text = text.replace(pattern, replacement);
  }

  return text;
}

/**
 * Extract normalized plain text from a DOCX file.
 *
 * @param file The uploaded DOCX.
 * @param options Extraction options; only `signal` is honored (mammoth has no
 *   cancellation hook, so the signal is checked cooperatively).
 * @returns Normalized, line-structured text.
 * @throws {ExtractionError} `extraction-failed` when the file is not a valid
 *   DOCX or when extraction is aborted via `options.signal`.
 */
export async function extractDocx(
  file: Blob,
  options: ExtractOptions,
): Promise<string> {
  try {
    if (options.signal?.aborted) {
      throw new Error("DOCX extraction aborted before it started.");
    }

    const arrayBuffer = await file.arrayBuffer();

    const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
    const html = htmlResult.value ?? "";

    if (html.trim()) {
      return normalizeText(htmlToText(html));
    }

    const rawResult = await mammoth.extractRawText({ arrayBuffer });
    return normalizeText(rawResult.value ?? "");
  } catch (error) {
    throw new ExtractionError(
      "extraction-failed",
      "DOCX parsing failed. Ensure the file is a valid Word document.",
      error,
    );
  }
}
