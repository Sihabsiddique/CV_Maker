/**
 * Minimal Gemini REST client for the resume parser.
 *
 * Uses the Generative Language `generateContent` endpoint via `fetch` so no
 * vendor SDK dependency is introduced. Scope is deliberately narrow: send one
 * request, return the model's raw text. Retry, rate limiting, and confidence
 * scoring are explicitly out of scope for this module.
 */

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

/** Parameters for a single Gemini text-generation call. */
export interface GeminiGenerateParams {
  apiKey: string;
  model: string;
  systemInstruction: string;
  prompt: string;
  signal?: AbortSignal;
}

interface GeminiResponsePart {
  text?: string;
}

interface GeminiResponseContent {
  parts?: GeminiResponsePart[];
}

interface GeminiResponseCandidate {
  content?: GeminiResponseContent;
}

interface GeminiResponseBody {
  candidates?: GeminiResponseCandidate[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Concatenates every text part of the first candidate into one string. */
function extractText(body: GeminiResponseBody): string {
  const parts = body.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("");
}

/**
 * Calls Gemini `generateContent` and returns the concatenated response text.
 *
 * `responseMimeType` is pinned to `application/json` so the model emits a raw
 * JSON body rather than fenced markdown. `temperature` is 0 to keep extraction
 * deterministic and discourage invented content.
 *
 * @param params Request configuration including API key, model, and prompt.
 * @returns The raw text of the model's first candidate.
 * @throws {Error} When the HTTP request fails or the response has no text.
 */
export async function generateContent(
  params: GeminiGenerateParams,
): Promise<string> {
  const { apiKey, model, systemInstruction, prompt, signal } = params;

  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(
    model,
  )}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    }),
    signal,
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Gemini request failed with status ${response.status}${
        detail ? `: ${detail}` : ""
      }`,
    );
  }

  const body: unknown = await response.json();
  if (!isRecord(body)) {
    throw new Error("Gemini response body was not an object");
  }

  const text = extractText(body as GeminiResponseBody);
  if (text.trim().length === 0) {
    throw new Error("Gemini response contained no text");
  }

  return text;
}
