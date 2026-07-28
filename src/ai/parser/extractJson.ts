/**
 * Tolerant JSON extraction for model responses.
 *
 * Even when instructed to return raw JSON, LLMs occasionally wrap the object in
 * markdown code fences or emit leading/trailing prose. This helper isolates the
 * first balanced JSON object and parses it. It performs NO field interpretation
 * — shaping into ResumeData is the mapper's job.
 */

/** Strips a surrounding ```json ... ``` (or bare ``` ... ```) fence if present. */
function stripCodeFence(text: string): string {
  const fence = /^\s*```(?:json)?\s*([\s\S]*?)\s*```\s*$/i.exec(text);
  return fence ? fence[1] : text;
}

/**
 * Returns the substring spanning the first top-level `{ ... }` object, honoring
 * braces that appear inside string literals so they don't unbalance the scan.
 */
function sliceFirstObject(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const char = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }

  return null;
}

/**
 * Extracts and parses the JSON object embedded in a model response.
 *
 * @param raw The model's raw text output.
 * @returns The parsed value as `unknown`; narrowing happens in the mapper.
 * @throws {Error} When no balanced JSON object can be located or parsed.
 */
export function extractJson(raw: string): unknown {
  const candidate = sliceFirstObject(stripCodeFence(raw));
  if (candidate === null) {
    throw new Error("Model response did not contain a JSON object");
  }

  try {
    return JSON.parse(candidate);
  } catch (cause) {
    throw new Error("Model response contained malformed JSON", { cause });
  }
}
