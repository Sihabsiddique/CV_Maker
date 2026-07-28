import type { AIProvider } from '@/ai';

/**
 * Import-side contract for AI-assisted document import.
 *
 * The import layer depends only on the AIProvider abstraction; it never
 * references a concrete vendor. Parsing, extraction, API routing, and UI are
 * out of scope for this module.
 */
export interface AIImportService {
  readonly provider: AIProvider;
}
