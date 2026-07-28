/**
 * Public API for the Gemini resume parser.
 *
 * Input: normalized plain text. Output: a schema-valid ResumeData containing
 * only detected fields. No UI, no API route, no confidence scoring, no retry.
 * Import from `@/ai/parser` rather than the individual modules.
 */

export { parseResume } from "./parseResume";
export type { ParseResumeParams } from "./parseResume";
export { mapResumeData } from "./mapResumeData";
export { extractJson } from "./extractJson";
export {
  buildResumeParserPrompt,
  RESUME_PARSER_SYSTEM_INSTRUCTION,
} from "./prompt";
