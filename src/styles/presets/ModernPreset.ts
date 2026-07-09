import { ResumeAppearancePreset } from './types';

export const ModernPreset: ResumeAppearancePreset = {
  id: 'modern',
  name: 'Modern Accent',
  
  // Font Sizes
  nameFontSize: 30,
  contactFontSize: 12,
  sectionHeadingSize: 15,
  bodyTextSize: 11,
  experienceDescriptionSize: 11,
  
  // Font Weights
  candidateNameWeight: '800',
  sectionHeadingWeight: '700',
  bodyTextWeight: '400',

  // Colors
  nameColor: '#0f766e',
  headingColor: '#0f766e',
  bodyColor: '#27272a',
  dividerColor: '#0d9488',
  borderColor: '#e4e4e7',

  // Margins (in mm)
  marginTop: 22,
  marginBottom: 22,
  marginLeft: 22,
  marginRight: 22,

  // Spacing & Gaps (in pt)
  sectionGap: 16,
  paragraphGap: 10,
  lineHeight: 1.35,
  iconSize: 11,

  // Layout
  headerLayout: 'two-column',
};
