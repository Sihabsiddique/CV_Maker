import { ResumeAppearancePreset } from './types';

export const DefaultPreset: ResumeAppearancePreset = {
  id: 'default',
  name: 'Default Standard',
  
  // Font Sizes
  nameFontSize: 32,
  contactFontSize: 13,
  sectionHeadingSize: 16,
  bodyTextSize: 13,
  experienceDescriptionSize: 13,
  
  // Font Weights
  candidateNameWeight: '700',
  sectionHeadingWeight: '700',
  bodyTextWeight: '400',

  // Colors
  nameColor: '#000000',
  headingColor: '#000000',
  bodyColor: '#000000',
  dividerColor: '#e2e8f0',
  borderColor: '#e2e8f0',

  // Margins (in mm)
  marginTop: 25.4,
  marginBottom: 25.4,
  marginLeft: 25.4,
  marginRight: 25.4,

  // Spacing & Gaps (in pt)
  sectionGap: 16,
  paragraphGap: 12,
  lineHeight: 1.5,
  iconSize: 12,

  // Layout
  headerLayout: 'centered',
};
