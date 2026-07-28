import type {
  AIImportInput,
  AIImportResult,
  AIProvider,
  AIProviderConfig,
} from "../provider";
import { parseResume } from "../parser";

const DEFAULT_MODEL = "gemini-2.5-flash";

/**
 * Gemini implementation of AIProvider.
 *
 * Converts already-normalized document text into structured ResumeData by
 * delegating to the resume parser (`@/ai/parser`). Extraction, normalization,
 * UI, and API routing all live outside this provider.
 */
export class GeminiProvider implements AIProvider {
  readonly id = "gemini" as const;
  readonly model: string;

  constructor(private readonly config: AIProviderConfig) {
    this.model = config.model ?? DEFAULT_MODEL;
  }

  async import(
    input: AIImportInput,
    signal?: AbortSignal,
  ): Promise<AIImportResult> {
    const data = await parseResume({
      apiKey: this.config.apiKey,
      model: this.model,
      text: input.text,
      locale: input.locale,
      signal,
    });

    return { provider: this.id, model: this.model, data };
  }
}

export function createGeminiProvider(config: AIProviderConfig): AIProvider {
  return new GeminiProvider(config);
}
