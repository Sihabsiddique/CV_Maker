import type { ResumeData } from '@/types/cv.types';

/**
 * Renderer- and vendor-agnostic contract for an AI import provider.
 *
 * A provider takes an already-extracted plain-text document and returns a
 * structured ResumeData. Text extraction (PDF/DOCX), prompt orchestration,
 * validation, and UI live outside this abstraction.
 */
export type AIProviderId = 'gemini';

export interface AIImportInput {
  /** Plain text already extracted from the source document. */
  text: string;
  /** Optional locale hint (BCP-47) to steer field interpretation. */
  locale?: string;
}

export interface AIImportResult {
  provider: AIProviderId;
  model: string;
  data: ResumeData;
}

export interface AIProvider {
  readonly id: AIProviderId;
  readonly model: string;
  /** Convert extracted document text into structured resume data. */
  import(input: AIImportInput, signal?: AbortSignal): Promise<AIImportResult>;
}

export interface AIProviderConfig {
  apiKey: string;
  model?: string;
}
