import { ResumeAppearancePreset } from './types';

export const GovernmentPreset: ResumeAppearancePreset = {
  id: 'government',
  name: 'Government & Public Sector',
  
  // Font Sizes
  nameFontSize: 24,
  contactFontSize: 12,
  sectionHeadingSize: 14,
  bodyTextSize: 12,
  experienceDescriptionSize: 12,
  
  // Font Weights
  candidateNameWeight: '700',
  sectionHeadingWeight: '700',
  bodyTextWeight: '400',

  // Colors
  nameColor: '#0f172a',
  headingColor: '#0f172a',
  bodyColor: '#0f172a',
  dividerColor: '#000000',
  borderColor: '#000000',

  // Margins (in mm)
  marginTop: 25.4,
  marginBottom: 25.4,
  marginLeft: 25.4,
  marginRight: 25.4,

  // Spacing & Gaps (in pt)
  sectionGap: 18,
  paragraphGap: 12,
  lineHeight: 1.5,
  iconSize: 12,

  // Layout
  headerLayout: 'centered',
};
