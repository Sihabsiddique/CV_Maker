import type { ResumeData } from "@/types/cv.types";
import { extractJson } from "./extractJson";
import { generateContent } from "./geminiClient";
import { mapResumeData } from "./mapResumeData";
import {
  buildResumeParserPrompt,
  RESUME_PARSER_SYSTEM_INSTRUCTION,
} from "./prompt";

/** Configuration for a single resume-parsing pass. */
export interface ParseResumeParams {
  /** Google Generative Language API key. */
  apiKey: string;
  /** Gemini model id, e.g. `gemini-2.5-flash`. */
  model: string;
  /** Normalized plain text extracted from the source document. */
  text: string;
  /** Optional BCP-47 locale hint to steer field interpretation. */
  locale?: string;
  /** Optional abort signal to cancel the in-flight request. */
  signal?: AbortSignal;
}

/**
 * Parses normalized resume text into structured ResumeData using Gemini.
 *
 * Flow: build prompt → call Gemini → extract JSON → map to ResumeData. The
 * mapper guarantees the result contains only detected fields (empty defaults
 * otherwise), so this function never fabricates missing data. There is no retry
 * and no confidence scoring by design.
 *
 * @param params Parsing configuration including API key, model, and text.
 * @returns The structured ResumeData reflecting only detected fields.
 * @throws {Error} When the text is empty, the request fails, or the response
 *   cannot be parsed as JSON.
 */
export async function parseResume(
  params: ParseResumeParams,
): Promise<ResumeData> {
  const { apiKey, model, text, locale, signal } = params;

  if (text.trim().length === 0) {
    throw new Error("Cannot parse resume from empty text");
  }

  const raw = await generateContent({
    apiKey,
    model,
    systemInstruction: RESUME_PARSER_SYSTEM_INSTRUCTION,
    prompt: buildResumeParserPrompt(text, locale),
    signal,
  });

  return mapResumeData(extractJson(raw));
}
