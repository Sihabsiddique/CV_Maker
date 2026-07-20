/**
 * PDF Font-Family Mapping
 *
 * The single remaining responsibility of this module: map CSS font-family
 * strings to the @react-pdf/renderer built-in fonts (Courier, Helvetica,
 * Times-Roman and their Bold/Oblique variants). All measurement, spacing,
 * colour and typography tokens now live in `@/styles/resumeTheme` — the
 * single source of truth consumed by HTML preview, PDF and DOCX.
 *
 * These helpers are consumed by `resumeTheme.ts` (and, after the IR
 * migration, by the PDF adapter).
 */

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
