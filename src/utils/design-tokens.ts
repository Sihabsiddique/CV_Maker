/**
 * Shared Design Tokens for CV Preview and PDF Export
 *
 * This module is the Single Source of Truth for all visual styling values
 * consumed by both the HTML Live Preview templates and @react-pdf/renderer
 * PDF export components.
 *
 * RULE: Never hardcode font sizes, colors, margins, or spacing values
 * directly in template or PDF exporter files. Always derive them from
 * these token functions.
 */

import { AppearanceSettings } from '@/types/cv.types';

// ---------------------------------------------------------------------------
// Font Family Mapping
// ---------------------------------------------------------------------------

/**
 * Maps CSS font-family strings to @react-pdf/renderer built-in font families.
 *
 * @react-pdf/renderer only supports: Courier, Helvetica, Times-Roman
 * (plus their Bold/Oblique variants) out of the box. Any user-selected
 * web font must be mapped to the closest built-in equivalent.
 */
const PDF_FONT_FAMILY_MAP: Record<string, string> = {
  'Helvetica':          'Helvetica',
  'Arial':              'Helvetica',
  'Calibri':            'Helvetica',
  'Calibri, sans-serif':'Helvetica',
  'Inter':              'Helvetica',
  'Roboto':             'Helvetica',
  'Open Sans':          'Helvetica',
  'Segoe UI':           'Helvetica',
  'sans-serif':         'Helvetica',

  'Times New Roman':    'Times-Roman',
  'Georgia':            'Times-Roman',
  'Merriweather':       'Times-Roman',
  'serif':              'Times-Roman',

  'Courier New':        'Courier',
  'Fira Code':          'Courier',
  'monospace':          'Courier',
};

/**
 * Resolves a CSS font-family string to the closest @react-pdf/renderer
 * built-in font. Falls back to 'Helvetica' for unknown families.
 */
export const getPDFFontFamily = (cssFontFamily: string): string => {
  // Direct match
  if (PDF_FONT_FAMILY_MAP[cssFontFamily]) {
    return PDF_FONT_FAMILY_MAP[cssFontFamily];
  }

  // Try matching the first token of a comma-separated list
  const primary = cssFontFamily.split(',')[0].trim().replace(/['"]/g, '');
  if (PDF_FONT_FAMILY_MAP[primary]) {
    return PDF_FONT_FAMILY_MAP[primary];
  }

  return 'Helvetica';
};

/**
 * Returns the Bold variant of a @react-pdf/renderer built-in font.
 */
export const getPDFFontBold = (baseFamily: string): string => {
  switch (baseFamily) {
    case 'Helvetica':   return 'Helvetica-Bold';
    case 'Times-Roman': return 'Times-Bold';
    case 'Courier':     return 'Courier-Bold';
    default:            return 'Helvetica-Bold';
  }
};

/**
 * Returns the Oblique/Italic variant of a @react-pdf/renderer built-in font.
 */
export const getPDFFontItalic = (baseFamily: string): string => {
  switch (baseFamily) {
    case 'Helvetica':   return 'Helvetica-Oblique';
    case 'Times-Roman': return 'Times-Italic';
    case 'Courier':     return 'Courier-Oblique';
    default:            return 'Helvetica-Oblique';
  }
};

/**
 * Returns the Bold-Italic variant of a @react-pdf/renderer built-in font.
 */
export const getPDFFontBoldItalic = (baseFamily: string): string => {
  switch (baseFamily) {
    case 'Helvetica':   return 'Helvetica-BoldOblique';
    case 'Times-Roman': return 'Times-BoldItalic';
    case 'Courier':     return 'Courier-BoldOblique';
    default:            return 'Helvetica-BoldOblique';
  }
};

// ---------------------------------------------------------------------------
// Typography Tokens
// ---------------------------------------------------------------------------

export interface TypographyTokens {
  /** @react-pdf/renderer base font family */
  fontFamily: string;
  /** Bold variant of the base font */
  fontFamilyBold: string;
  /** Italic variant of the base font */
  fontFamilyItalic: string;

  /** Font sizes in pt (same numeric values the Preview uses in px at 96 DPI) */
  candidateNameSize: number;
  contactInfoSize: number;
  sectionHeadingSize: number;
  bodyTextSize: number;
  experienceDescriptionSize: number;

  /** Whether heading/name should use the Bold font variant */
  isCandidateNameBold: boolean;
  isSectionHeadingBold: boolean;
}

export const getTypographyTokens = (settings: AppearanceSettings): TypographyTokens => {
  const base = getPDFFontFamily(settings.fontFamily);

  return {
    fontFamily: base,
    fontFamilyBold: getPDFFontBold(base),
    fontFamilyItalic: getPDFFontItalic(base),

    candidateNameSize: settings.candidateNameSize,
    contactInfoSize: settings.contactInfoSize,
    sectionHeadingSize: settings.sectionHeadingSize,
    bodyTextSize: settings.bodyTextSize,
    experienceDescriptionSize: settings.experienceDescriptionSize,

    isCandidateNameBold: parseInt(settings.candidateNameWeight) >= 600,
    isSectionHeadingBold: parseInt(settings.sectionHeadingWeight) >= 600,
  };
};

// ---------------------------------------------------------------------------
// Color Tokens
// ---------------------------------------------------------------------------

export interface ColorTokens {
  /** Candidate name color */
  nameColor: string;
  /** Section heading color */
  headingColor: string;
  /** Body text color */
  bodyColor: string;
  /** Border/divider color */
  borderColor: string;
  /** Border opacity 0–100 */
  borderOpacity: number;
}

export const getColorTokens = (settings: AppearanceSettings): ColorTokens => ({
  nameColor: settings.nameColor || '#000000',
  headingColor: settings.headingColor || '#000000',
  bodyColor: settings.bodyColor || '#000000',
  borderColor: settings.borderColor || '#000000',
  borderOpacity: settings.borderOpacity,
});

// ---------------------------------------------------------------------------
// Spacing Tokens (in pt — @react-pdf/renderer default unit)
// ---------------------------------------------------------------------------

export interface SpacingTokens {
  /** Header section bottom margin */
  headerMarginBottom: number;
  /** Section bottom margin */
  sectionMarginBottom: number;
  /** Item block bottom margin (e.g., per experience entry) */
  itemBlockMarginBottom: number;
  /** Divider top margin */
  dividerMarginTop: number;
  /** Divider bottom margin */
  dividerMarginBottom: number;
  /** Bullet item left padding */
  bulletPaddingLeft: number;
  /** Bullet point character width */
  bulletPointWidth: number;
  /** Bullet item bottom margin */
  bulletItemMarginBottom: number;
  /** Line height for body text */
  lineHeight: number;
}

/**
 * Executive template spacing — tighter, professional
 */
export const getExecutiveSpacingTokens = (): SpacingTokens => ({
  headerMarginBottom: 18,
  sectionMarginBottom: 12,
  itemBlockMarginBottom: 12,
  dividerMarginTop: 8,
  dividerMarginBottom: 8,
  bulletPaddingLeft: 18,
  bulletPointWidth: 10,
  bulletItemMarginBottom: 2,
  lineHeight: 1.4,
});

/**
 * Prestige (Finance) / Horizon (Research) template spacing — slightly more open
 */
export const getCorporateSpacingTokens = (): SpacingTokens => ({
  headerMarginBottom: 20,
  sectionMarginBottom: 16,
  itemBlockMarginBottom: 12,
  dividerMarginTop: 4,
  dividerMarginBottom: 8,
  bulletPaddingLeft: 18,
  bulletPointWidth: 10,
  bulletItemMarginBottom: 2,
  lineHeight: 1.5,
});

// ---------------------------------------------------------------------------
// Page / Margin Tokens
// ---------------------------------------------------------------------------

export interface PageTokens {
  /** Page padding values in mm (string format for @react-pdf) */
  paddingTop: string;
  paddingBottom: string;
  paddingLeft: string;
  paddingRight: string;
}

export const getPageTokens = (settings: AppearanceSettings): PageTokens => ({
  paddingTop: `${settings.marginTop || 25.4}mm`,
  paddingBottom: `${settings.marginBottom || 25.4}mm`,
  paddingLeft: `${settings.marginLeft || 25.4}mm`,
  paddingRight: `${settings.marginRight || 25.4}mm`,
});

// ---------------------------------------------------------------------------
// Border / Divider Tokens
// ---------------------------------------------------------------------------

export interface BorderTokens {
  thickness: number;
  color: string;
  opacity: number;
  widthPercent: string;
}

export const getBorderTokens = (settings: AppearanceSettings): BorderTokens => ({
  thickness: settings.borderThickness,
  color: settings.borderColor,
  opacity: settings.borderOpacity / 100,
  widthPercent: `${settings.borderWidthPercent}%`,
});
