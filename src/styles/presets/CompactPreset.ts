import { ResumeAppearancePreset } from './types';

export const CompactPreset: ResumeAppearancePreset = {
  id: 'compact',
  name: 'Compact Density',
  
  // Font Sizes
  nameFontSize: 22,
  contactFontSize: 10,
  sectionHeadingSize: 12,
  bodyTextSize: 10,
  experienceDescriptionSize: 10,
  
  // Font Weights
  candidateNameWeight: '700',
  sectionHeadingWeight: '700',
  bodyTextWeight: '400',

  // Colors
  nameColor: '#0f172a',
  headingColor: '#1e293b',
  bodyColor: '#334155',
  dividerColor: '#e2e8f0',
  borderColor: '#cbd5e1',

  // Margins (in mm)
  marginTop: 15,
  marginBottom: 15,
  marginLeft: 15,
  marginRight: 15,

  // Spacing & Gaps (in pt)
  sectionGap: 10,
  paragraphGap: 6,
  lineHeight: 1.2,
  iconSize: 10,

  // Layout
  headerLayout: 'compact',
};
