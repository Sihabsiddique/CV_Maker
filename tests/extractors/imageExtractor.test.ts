/**
 * Unit tests for the image extractor. Drives the OCR interface with fake
 * engines — the module owns no OCR implementation of its own.
 */
import { describe, it, expect } from 'vitest';
import { extractImage } from '@/extractors';
import type { ExtractOptions, OcrEngine } from '@/extractors';

function makeImage(): Blob {
  return new Blob([new Uint8Array([0, 1, 2])], { type: 'image/png' });
}

function options(ocr: OcrEngine | null): ExtractOptions {
  return { ocr, signal: null };
}

describe('extractImage', () => {
  it('delegates to the injected engine and normalizes its output', async () => {
    const engine: OcrEngine = {
      id: 'fake',
      recognize: async () => ({ text: '  Jane\r\n\r\n\r\nDoe  ', confidence: 0.8 }),
    };
    await expect(extractImage(makeImage(), options(engine))).resolves.toBe(
      'Jane\n\nDoe',
    );
  });

  it('forwards the abort signal to the engine', async () => {
    const controller = new AbortController();
    let received: AbortSignal | undefined;
    const engine: OcrEngine = {
      id: 'fake',
      recognize: async (_img, signal) => {
        received = signal;
        return { text: 'ok', confidence: null };
      },
    };
    await extractImage(makeImage(), { ocr: engine, signal: controller.signal });
    expect(received).toBe(controller.signal);
  });

  it('throws ocr-unavailable when no engine is provided', async () => {
    await expect(extractImage(makeImage(), options(null))).rejects.toMatchObject({
      code: 'ocr-unavailable',
    });
  });

  it('wraps engine failures as extraction-failed', async () => {
    const engine: OcrEngine = {
      id: 'fake',
      recognize: async () => {
        throw new Error('engine crashed');
      },
    };
    await expect(extractImage(makeImage(), options(engine))).rejects.toMatchObject({
      code: 'extraction-failed',
    });
  });
});
