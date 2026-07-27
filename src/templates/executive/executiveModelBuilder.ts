/**
 * Executive Template → ResumeDocumentModel builder (M2.3 pilot).
 *
 * Produces the renderer-agnostic IR for the Executive template from
 * `ResumeData` + `AppearanceSettings`. Token values come exclusively from
 * `getResumeTheme(settings, 'executive')` — the single token source. This
 * module imports NOTHING renderer-specific (no React/@react-pdf/docx); it only
 * describes *what* the document contains and *in what order*.
 *
 * Node/section order mirrors ExecutiveTemplate.tsx exactly so the future
 * Preview/PDF/DOCX adapters reproduce the current output. No adapter is wired
 * here and no existing renderer is touched.
 */

import type { ResumeData, AppearanceSettings } from '@/types/cv.types';
import { getResumeTheme, type ResumeTheme } from '@/styles/resumeTheme';
import type {
  ResumeDocumentModel,
  SectionNode,
  HeaderNode,
  HeadingStyle,
  DividerNode,
  BlockNode,
  InlineLine,
  TextRun,
} from '@/ir';

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

/** A plain text run; body-styled unless a field is overridden. */
function text(value: string, overrides: Partial<Omit<TextRun, 'type' | 'text'>> = {}): TextRun {
  return { type: 'text', text: value, ...overrides };
}

/** The section-underline / header rule, resolved from theme borders. */
function themeDivider(theme: ResumeTheme): Omit<DividerNode, 'type'> {
  return {
    thickness: theme.borders.thickness,
    color: theme.colors.dividerColor ?? theme.colors.borderColor,
    opacity: theme.borders.opacity,
    widthPercent: theme.borders.widthPercent,
    align: 'center',
  };
}

/** Every Executive section shares one heading style: uppercase, underlined. */
function sectionHeading(theme: ResumeTheme): HeadingStyle {
  return {
    uppercase: true,
    bold: theme.typography.isSectionHeadingBold,
    color: theme.colors.headingColor,
    size: theme.typography.sectionHeadingSize,
    divider: themeDivider(theme),
  };
}

/** Build a section node, applying the shared Executive heading style. */
function section(
  key: SectionNode['key'],
  title: string,
  theme: ResumeTheme,
  blocks: BlockNode[],
): SectionNode {
  return { key, title, heading: sectionHeading(theme), blocks };
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function buildHeader(data: ResumeData, theme: ResumeTheme): HeaderNode {
  const pi = data.personalInfo;
  const contactLine1: InlineLine = [
    text(pi.address || 'Address'),
    { type: 'separator', glyph: '|' },
    text(pi.email || 'email@example.com'),
  ];
  const contactLine2: InlineLine = [
    text(pi.linkedin || 'LinkedIn'),
    { type: 'separator', glyph: '|' },
    text(`Contact: ${pi.phone || 'Phone'}`),
  ];

  const rule = themeDivider(theme);
  return {
    alignment: 'centered',
    name: text(pi.fullName || 'First Name Last Name', {
      weight: theme.typography.isCandidateNameBold ? 'bold' : 'normal',
      color: theme.colors.nameColor,
      size: theme.typography.candidateNameSize,
    }),
    contactLines: [contactLine1, contactLine2],
    photo: null,
    // Executive brackets the contact block with a rule above and below.
    rules: [
      { type: 'divider', ...rule },
      { type: 'divider', ...rule },
    ],
  };
}

// ---------------------------------------------------------------------------
// Section builders (each returns the blocks for one section)
// ---------------------------------------------------------------------------

function experienceBlocks(data: ResumeData, theme: ResumeTheme): BlockNode[] {
  const heading = theme.colors.headingColor;
  const blocks: BlockNode[] = [];

  for (const exp of data.experience) {
    const dates = `${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}`;
    const location = exp.location ? `${exp.location}. ` : '';

    blocks.push({
      type: 'entry',
      primary: [text(exp.jobTitle, { weight: 'bold', color: heading })],
      meta: [text(`${location}${dates}`)],
      secondary: exp.company ? [text(exp.company)] : undefined,
    });

    if (exp.responsibilities && exp.responsibilities.length > 0) {
      blocks.push({
        type: 'paragraph',
        runs: [text(exp.responsibilities.join(' '), { size: theme.typography.experienceDescriptionSize })],
        align: 'justify',
      });
    }

    if (exp.achievements.length > 0) {
      blocks.push({
        type: 'bulletList',
        items: exp.achievements.map((a) => [
          text(a, { size: theme.typography.experienceDescriptionSize }),
        ]),
      });
    }
  }

  return blocks;
}

function educationBlocks(data: ResumeData, theme: ResumeTheme): BlockNode[] {
  const heading = theme.colors.headingColor;
  return data.education.map((edu) => ({
    type: 'entry',
    primary: [text(edu.degree, { weight: 'bold', color: heading })],
    meta: [text(`${edu.startDate} - ${edu.endDate || 'Present'}`)],
    secondary: edu.gpa ? [text(edu.institution), text(`  ${edu.gpa}`)] : [text(edu.institution)],
  }));
}

function personalInfoRows(data: ResumeData): { label: string; value: string }[] {
  const pi = data.personalInfo;
  const candidates: [string, string | undefined][] = [
    ["Father's Name", pi.fatherName],
    ["Mother's Name", pi.motherName],
    ['Date of Birth', pi.dateOfBirth],
    ['Gender', pi.gender],
    ['Marital Status', pi.maritalStatus],
    ['Nationality', pi.nationality],
    ['Religion', pi.religion],
    ['Permanent Address', pi.permanentAddress],
  ];
  return candidates
    .filter((row): row is [string, string] => Boolean(row[1]))
    .map(([label, value]) => ({ label, value }));
}

// ---------------------------------------------------------------------------
// Document root
// ---------------------------------------------------------------------------

/**
 * Build the complete Executive `ResumeDocumentModel`. Section presence and
 * order mirror ExecutiveTemplate.tsx: Summary, Skills, Work Experience,
 * Education, Languages, Extra-Curricular, Personal Information, Certifications.
 * Personal Information is always emitted (matching the template's
 * unconditional block); its rows are filtered to populated fields.
 */
export function buildExecutiveModel(
  data: ResumeData,
  appearanceSettings: AppearanceSettings,
): ResumeDocumentModel {
  const theme = getResumeTheme(appearanceSettings, 'executive');
  const sections: SectionNode[] = [];

  if (data.summary) {
    sections.push(
      section('summary', 'Summary', theme, [
        { type: 'paragraph', runs: [text(data.summary)], align: 'justify' },
      ]),
    );
  }

  if (data.skills.length > 0) {
    sections.push(
      section('skills', 'Skills', theme, [
        {
          type: 'bulletList',
          items: data.skills.map((skill) => [
            text(`${skill.category}:`, { weight: 'bold' }),
            text(` ${skill.skills}`),
          ]),
        },
      ]),
    );
  }

  if (data.experience.length > 0) {
    sections.push(section('experience', 'Work Experience', theme, experienceBlocks(data, theme)));
  }

  if (data.education.length > 0) {
    sections.push(section('education', 'Education and Training', theme, educationBlocks(data, theme)));
  }

  if (data.languages.length > 0) {
    sections.push(
      section('languages', 'Language Proficiency', theme, [
        {
          type: 'inlineList',
          separator: '•',
          items: data.languages.map((lang) => [
            text(lang.name, { weight: 'bold' }),
            text(` (${lang.fluency})`),
          ]),
        },
      ]),
    );
  }

  if (data.extracurricular.length > 0) {
    sections.push(
      section('extracurricular', 'Extra-Curricular Activities', theme, [
        {
          type: 'bulletList',
          items: data.extracurricular.map((activity) => [
            text(activity.role, { weight: 'bold', color: theme.colors.headingColor }),
            text(` at ${activity.organization}`),
          ]),
        },
      ]),
    );
  }

  // Personal Information: always present, rows filtered to populated fields.
  sections.push(
    section('profile', 'Personal Information', theme, [
      {
        type: 'keyValueGrid',
        rows: personalInfoRows(data),
        labelColumnWidth: '140px',
      },
    ]),
  );

  if (data.certifications.length > 0) {
    sections.push(
      section('certifications', 'Additional Information', theme, [
        {
          type: 'bulletList',
          items: [
            [
              text('Certifications: ', { weight: 'bold' }),
              text(data.certifications.map((c) => c.name).join(', ')),
            ],
          ],
        },
      ]),
    );
  }

  return {
    page: {
      paddingTop: theme.page.paddingTop,
      paddingBottom: theme.page.paddingBottom,
      paddingLeft: theme.page.paddingLeft,
      paddingRight: theme.page.paddingRight,
      fontFamily: { family: theme.typography.fontFamily },
      bodyFontSize: theme.typography.bodyTextSize,
      bodyColor: theme.colors.bodyColor,
      lineHeight: theme.typography.lineHeight,
    },
    header: buildHeader(data, theme),
    sidebar: null,
    sections,
    footer: null,
  };
}
