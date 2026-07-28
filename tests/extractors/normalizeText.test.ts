/**
 * Unit tests for text normalization — the pipeline's single output contract.
 */
import { describe, it, expect } from 'vitest';
import { normalizeText } from '@/extractors';

describe('normalizeText', () => {
  it('returns empty string for empty input', () => {
    expect(normalizeText('')).toBe('');
  });

  it('unifies CRLF and CR line endings to LF', () => {
    expect(normalizeText('a\r\nb\rc')).toBe('a\nb\nc');
  });

  it('collapses horizontal whitespace runs but preserves newlines', () => {
    expect(normalizeText('a \t  b\n  c   d')).toBe('a b\nc d');
  });

  it('reduces three or more blank lines to a single paragraph break', () => {
    expect(normalizeText('a\n\n\n\nb')).toBe('a\n\nb');
  });

  it('strips BOM and zero-width characters', () => {
    // ﻿ = BOM, ​ = zero-width space, ‍ = zero-width joiner.
    const input = '﻿he​llo‍';
    expect(normalizeText(input)).toBe('hello');
  });

  it('trims each line and the overall result', () => {
    expect(normalizeText('  \n  hello  \n  ')).toBe('hello');
  });

  it('normalizes non-breaking spaces to regular spaces', () => {
    expect(normalizeText('a  b')).toBe('a b');
  });
});
