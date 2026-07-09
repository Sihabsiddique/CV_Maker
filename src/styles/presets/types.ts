export type HeaderLayoutType = 'standard' | 'centered' | 'two-column' | 'compact';

export interface ResumeAppearancePreset {
  id: string;
  name: string;
  
  // Font Sizes
  nameFontSize: number;
  contactFontSize: number;
  sectionHeadingSize: number;
  bodyTextSize: number;
  experienceDescriptionSize: number;
  
  // Font Weights
  candidateNameWeight: '400' | '500' | '600' | '700' | '800';
  sectionHeadingWeight: '400' | '500' | '600' | '700';
  bodyTextWeight: '300' | '400' | '500';

  // Colors
  nameColor: string;
  headingColor: string;
  bodyColor: string;
  dividerColor: string;
  borderColor: string;

  // Margins (in mm)
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;

  // Spacing & Gaps (in pt or mm)
  sectionGap: number;
  paragraphGap: number;
  lineHeight: number;
  iconSize: number;

  // Layout
  headerLayout: HeaderLayoutType;
}
