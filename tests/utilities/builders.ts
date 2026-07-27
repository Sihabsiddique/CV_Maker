/**
 * Test data builders.
 *
 * Primary tool for producing typed inputs in tests. Builders derive from the
 * production types (`ResumeData`, `AppearanceSettings`) so a schema change
 * breaks the builder at compile time rather than silently producing stale
 * fixtures. Every builder deep-merges caller overrides over a minimal-but-valid
 * baseline, so a test states only the fields it cares about.
 */
import type { ResumeData, AppearanceSettings } from '@/types/cv.types';
import { initialAppearanceSettings } from '@/types/cv.types';

/**
 * A minimal, schema-valid ResumeData: required scalar/array fields present,
 * all optional section arrays empty. Use `makeResumeData` to layer overrides.
 */
export function makeResumeData(overrides: Partial<ResumeData> = {}): ResumeData {
  const base: ResumeData = {
    personalInfo: {
      fullName: 'Test Candidate',
      address: 'Test Address',
      email: 'test@example.com',
      phone: '+10000000000',
    },
    summary: '',
    skills: [],
    experience: [],
    education: [],
    languages: [],
    extracurricular: [],
    certifications: [],
    auditEngagements: [],
    keyAchievements: [],
    training: [],
    references: [],
    publications: [],
    researchProjects: [],
    awards: [],
    profilePhoto: null,
  };

  return {
    ...base,
    ...overrides,
    personalInfo: { ...base.personalInfo, ...overrides.personalInfo },
  };
}

/**
 * AppearanceSettings baseline = the production defaults, with shallow overrides.
 * Reusing `initialAppearanceSettings` keeps fixtures aligned with real defaults.
 */
export function makeAppearance(
  overrides: Partial<AppearanceSettings> = {},
): AppearanceSettings {
  return { ...initialAppearanceSettings, ...overrides };
}
