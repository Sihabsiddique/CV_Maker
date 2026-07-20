import { AppearanceSettings } from '@/types/cv.types';
import type { TemplateId } from '@/types/template.types';
import { getPDFFontFamily, getPDFFontBold, getPDFFontItalic, getPDFFontBoldItalic } from '@/utils/design-tokens';

/**
 * Single Source of Truth for Resume Design Tokens
 * 
 * This theme engine generates exact string values with explicit units (`pt`, `mm`) 
 * to ensure that HTML Live Preview, PDF Export, and DOCX Export are 100% 
 * visually identical without any manual scaling required.
 */

export interface ResumeTheme {
  page: {
    width: string;  // e.g. '210mm'
    height: string; // e.g. '297mm'
    paddingTop: string;
    paddingBottom: string;
    paddingLeft: string;
    paddingRight: string;
  };
  typography: {
    fontFamily: string;
    fontFamilyBold: string;
    fontFamilyItalic: string;
    fontFamilyBoldItalic: string;
    candidateNameSize: string;      // e.g. '24pt'
    contactInfoSize: string;
    sectionHeadingSize: string;
    bodyTextSize: string;
    experienceDescriptionSize: string;
    isCandidateNameBold: boolean;
    isSectionHeadingBold: boolean;
    lineHeight: number;
    iconSize?: string;
  };
  colors: {
    nameColor: string;
    headingColor: string;
    bodyColor: string;
    borderColor: string;
    dividerColor?: string;
  };
  borders: {
    thickness: string;     // e.g. '1pt'
    rawThickness: number;
    opacity: number;       // 0 to 1
    widthPercent: string;  // e.g. '100%'
  };
  spacing: {
    headerMarginBottom: string;
    sectionMarginBottom: string;
    itemBlockMarginBottom: string;
    dividerMarginTop: string;
    dividerMarginBottom: string;
    bulletPaddingLeft: string;
    bulletPointWidth: string;
    bulletItemMarginBottom: string;
  };
}

export const getResumeTheme = (settings: AppearanceSettings, templateId: TemplateId): ResumeTheme => {
  const baseFont = getPDFFontFamily(settings.fontFamily);

  // Executive uses a tighter vertical rhythm than the other templates.
  const isExecutive = templateId === 'executive';
  
  return {
    page: {
      width: '210mm',
      height: '297mm',
      paddingTop: `${settings.marginTop || 25.4}mm`,
      paddingBottom: `${settings.marginBottom || 25.4}mm`,
      paddingLeft: `${settings.marginLeft || 25.4}mm`,
      paddingRight: `${settings.marginRight || 25.4}mm`,
    },
    typography: {
      fontFamily: baseFont,
      fontFamilyBold: getPDFFontBold(baseFont),
      fontFamilyItalic: getPDFFontItalic(baseFont),
      fontFamilyBoldItalic: getPDFFontBoldItalic(baseFont),
      candidateNameSize: `${settings.candidateNameSize}pt`,
      contactInfoSize: `${settings.contactInfoSize}pt`,
      sectionHeadingSize: `${settings.sectionHeadingSize}pt`,
      bodyTextSize: `${settings.bodyTextSize}pt`,
      experienceDescriptionSize: `${settings.experienceDescriptionSize}pt`,
      isCandidateNameBold: parseInt(settings.candidateNameWeight) >= 600,
      isSectionHeadingBold: parseInt(settings.sectionHeadingWeight) >= 600,
      lineHeight: settings.lineHeight !== undefined ? settings.lineHeight : (isExecutive ? 1.4 : 1.5),
      iconSize: settings.iconSize !== undefined ? `${settings.iconSize}pt` : '12pt',
    },
    colors: {
      nameColor: settings.nameColor || '#000000',
      headingColor: settings.headingColor || '#000000',
      bodyColor: settings.bodyColor || '#000000',
      borderColor: settings.borderColor || '#000000',
      dividerColor: settings.dividerColor || settings.borderColor || '#000000',
    },
    borders: {
      rawThickness: settings.borderThickness,
      thickness: `${settings.borderThickness}pt`,
      opacity: settings.borderOpacity / 100,
      widthPercent: `${settings.borderWidthPercent}%`,
    },
    spacing: {
      headerMarginBottom: isExecutive ? '18pt' : '20pt',
      sectionMarginBottom: settings.sectionGap !== undefined ? `${settings.sectionGap}pt` : (isExecutive ? '12pt' : '16pt'),
      itemBlockMarginBottom: settings.paragraphGap !== undefined ? `${settings.paragraphGap}pt` : '12pt',
      dividerMarginTop: isExecutive ? '8pt' : '4pt',
      dividerMarginBottom: '8pt',
      bulletPaddingLeft: '18pt',
      bulletPointWidth: '10pt',
      bulletItemMarginBottom: '2pt',
    },
  };
};
