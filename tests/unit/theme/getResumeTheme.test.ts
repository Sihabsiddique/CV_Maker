/**
 * Demonstration unit test for getResumeTheme (Tier 1 foundation).
 *
 * Scope: prove the token SSOT behaves as designed — unit-bearing string output
 * and the executive-vs-default spacing branch. This is the pure-logic layer the
 * M2.1 token unification depends on; expand (not replace) these cases in M2.2.
 */
import { describe, it, expect } from 'vitest';
import { getResumeTheme } from '@/styles/resumeTheme';
import { makeAppearance } from '../../utilities/builders';

describe('getResumeTheme', () => {
  it('emits measurements as unit-bearing strings', () => {
    const theme = getResumeTheme(makeAppearance(), 'executive');

    expect(theme.page.width).toBe('210mm');
    expect(theme.typography.candidateNameSize).toMatch(/pt$/);
    expect(theme.spacing.sectionMarginBottom).toMatch(/pt$/);
  });

  it('applies the tighter spacing profile only for the executive template', () => {
    const settings = makeAppearance({
      // Clear preset overrides so the template-branch fallbacks are exercised.
      sectionGap: undefined,
      lineHeight: undefined,
    });

    const executive = getResumeTheme(settings, 'executive');
    const corporate = getResumeTheme(settings, 'corporate');

    expect(executive.spacing.sectionMarginBottom).toBe('12pt');
    expect(corporate.spacing.sectionMarginBottom).toBe('16pt');
    expect(executive.typography.lineHeight).toBe(1.4);
    expect(corporate.typography.lineHeight).toBe(1.5);
  });

  it('honors preset override values over the template default', () => {
    const theme = getResumeTheme(makeAppearance({ sectionGap: 24 }), 'executive');
    expect(theme.spacing.sectionMarginBottom).toBe('24pt');
  });

  it('derives font weights from the numeric weight threshold', () => {
    const bold = getResumeTheme(makeAppearance({ candidateNameWeight: '700' }), 'modern');
    const light = getResumeTheme(makeAppearance({ candidateNameWeight: '400' }), 'modern');

    expect(bold.typography.isCandidateNameBold).toBe(true);
    expect(light.typography.isCandidateNameBold).toBe(false);
  });
});
