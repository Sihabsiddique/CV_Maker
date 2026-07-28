/**
 * Unit tests for the extraction pipeline's format detection and dispatch,
 * plus its error contract. PDF and DOCX extractors are mocked so these tests
 * stay fast and free of binary fixtures — the real parsers are exercised in
 * their own suites.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { detectFormat, extractText, ExtractionError } from '@/extractors';
import type { OcrEngine } from '@/extractors';

vi.mock('@/extractors/pdfExtractor', () => ({
  extractPdf: vi.fn(async () => 'pdf text'),
}));
vi.mock('@/extractors/docxExtractor', () => ({
  extractDocx: vi.fn(async () => 'docx text'),
}));

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type });
}

const echoOcr: OcrEngine = {
  id: 'fake',
  recognize: async () => ({ text: 'image text', confidence: 0.9 }),
};

describe('detectFormat', () => {
  it('detects format from MIME type', () => {
    expect(detectFormat(makeFile('x', 'application/pdf'))).toBe('pdf');
    expect(
      detectFormat(
        makeFile(
          'x',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ),
      ),
    ).toBe('docx');
    expect(detectFormat(makeFile('x', 'image/png'))).toBe('image');
  });

  it('falls back to filename extension when MIME type is absent', () => {
    expect(detectFormat(makeFile('resume.pdf', ''))).toBe('pdf');
    expect(detectFormat(makeFile('resume.docx', ''))).toBe('docx');
    expect(detectFormat(makeFile('scan.JPEG', ''))).toBe('image');
  });

  it('returns null for unsupported types', () => {
    expect(detectFormat(makeFile('notes.txt', 'text/plain'))).toBeNull();
  });
});

describe('extractText', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('dispatches PDF files to the pdf extractor', async () => {
    await expect(extractText(makeFile('cv.pdf', 'application/pdf'))).resolves.toBe(
      'pdf text',
    );
  });

  it('dispatches DOCX files to the docx extractor', async () => {
    const file = makeFile(
      'cv.docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    await expect(extractText(file)).resolves.toBe('docx text');
  });

  it('dispatches image files to the injected OCR engine', async () => {
    const file = makeFile('scan.png', 'image/png');
    await expect(extractText(file, { ocr: echoOcr })).resolves.toBe('image text');
  });

  it('throws unsupported-format for unknown types', async () => {
    await expect(extractText(makeFile('a.txt', 'text/plain'))).rejects.toMatchObject({
      code: 'unsupported-format',
    });
  });

  it('throws ocr-unavailable for images without an engine', async () => {
    await expect(extractText(makeFile('scan.png', 'image/png'))).rejects.toMatchObject(
      { code: 'ocr-unavailable' },
    );
  });

  it('throws empty-document when extraction yields blank text', async () => {
    const { extractDocx } = await import('@/extractors/docxExtractor');
    vi.mocked(extractDocx).mockResolvedValueOnce('   \n  ');
    const file = makeFile(
      'blank.docx',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    await expect(extractText(file)).rejects.toMatchObject({ code: 'empty-document' });
  });

  it('surfaces ExtractionError as an Error subclass with a code', async () => {
    const err = new ExtractionError('extraction-failed', 'boom');
    expect(err).toBeInstanceOf(Error);
    expect(err.code).toBe('extraction-failed');
    expect(err.name).toBe('ExtractionError');
  });
});
