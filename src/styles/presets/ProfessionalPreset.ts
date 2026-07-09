import { ResumeAppearancePreset } from './types';

export const ProfessionalPreset: ResumeAppearancePreset = {
  id: 'professional',
  name: 'Professional Slate',
  
  // Font Sizes
  nameFontSize: 28,
  contactFontSize: 11,
  sectionHeadingSize: 14,
  bodyTextSize: 11,
  experienceDescriptionSize: 11,
  
  // Font Weights
  candidateNameWeight: '700',
  sectionHeadingWeight: '600',
  bodyTextWeight: '400',

  // Colors
  nameColor: '#1e3a8a',
  headingColor: '#1e3a8a',
  bodyColor: '#1f2937',
  dividerColor: '#3b82f6',
  borderColor: '#e5e7eb',

  // Margins (in mm)
  marginTop: 20,
  marginBottom: 20,
  marginLeft: 20,
  marginRight: 20,

  // Spacing & Gaps (in pt)
  sectionGap: 14,
  paragraphGap: 10,
  lineHeight: 1.4,
  iconSize: 11,

  // Layout
  headerLayout: 'standard',
};
