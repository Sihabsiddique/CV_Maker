/**
 * Unit tests for the M2 text normalization layer.
 *
 * These assert the documented contract: broken lines merge, whitespace and
 * blank-line runs collapse, repeated headers/footers and page markers vanish,
 * while paragraphs, bullet lists, section ordering, dates, URLs, emails, and
 * phone numbers survive untouched.
 */
import { describe, it, expect } from 'vitest';
import { normalizeDocument } from '@/normalizer';

describe('normalizeDocument', () => {
  it('returns empty string for blank input', () => {
    expect(normalizeDocument('')).toBe('');
    expect(normalizeDocument('   \n\n  ')).toBe('');
  });

  it('collapses duplicate spaces and trims lines', () => {
    expect(normalizeDocument('Hello    world.  \n  Foo\tbar.')).toBe('Hello world.\nFoo bar.');
  });

  it('reduces runs of blank lines to a single paragraph boundary', () => {
    expect(normalizeDocument('Para one.\n\n\n\nPara two.')).toBe('Para one.\n\nPara two.');
  });

  it('merges lines broken mid-sentence into a paragraph', () => {
    const raw = 'Led a team that delivered a\nplatform migration across\nthree regions.';
    expect(normalizeDocument(raw)).toBe(
      'Led a team that delivered a platform migration across three regions.',
    );
  });

  it('de-hyphenates hard word breaks', () => {
    expect(normalizeDocument('We rebuilt the infra-\nstructure layer.')).toBe(
      'We rebuilt the infrastructure layer.',
    );
  });

  it('preserves bullet lists as separate lines', () => {
    const raw = '• First point\n• Second point\n- Third point';
    expect(normalizeDocument(raw)).toBe('• First point\n• Second point\n- Third point');
  });

  it('removes repeated running headers/footers', () => {
    const raw = [
      'ACME CORP',
      'Experience content line one that is long enough to be body.',
      'ACME CORP',
      'Experience content line two that is long enough to be body.',
      'ACME CORP',
    ].join('\n');
    expect(normalizeDocument(raw)).not.toContain('ACME CORP');
  });

  it('removes pure page-number markers', () => {
    const raw = 'Summary line here.\nPage 1 of 3\nAnother summary line here.\n- 2 -';
    const out = normalizeDocument(raw);
    expect(out).not.toMatch(/Page 1 of 3|- 2 -/);
    expect(out).toContain('Summary line here.');
  });

  it('preserves dates, urls, emails and phone numbers verbatim', () => {
    const raw =
      'Contact: jane.doe@example.com\n' +
      'https://portfolio.example.com/jane\n' +
      '+1 (555) 123-4567\n' +
      'Jan 2020 – Mar 2023';
    const out = normalizeDocument(raw);
    expect(out).toContain('jane.doe@example.com');
    expect(out).toContain('https://portfolio.example.com/jane');
    expect(out).toContain('+1 (555) 123-4567');
    expect(out).toContain('Jan 2020 – Mar 2023');
  });

  it('preserves section ordering', () => {
    const raw = 'EXPERIENCE\nDid things.\n\nEDUCATION\nStudied things.';
    const out = normalizeDocument(raw);
    expect(out.indexOf('EXPERIENCE')).toBeLessThan(out.indexOf('EDUCATION'));
  });
});
