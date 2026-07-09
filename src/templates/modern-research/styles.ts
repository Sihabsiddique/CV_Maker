import type { AppearanceSettings, ResumeData } from '@/types/cv.types';
import { getResumeTheme } from '@/styles/resumeTheme';

export const MODERN_RESEARCH_BLUE = '#2f76a8';
export const MODERN_RESEARCH_TEXT = '#111111';
export const MODERN_RESEARCH_MUTED = '#315f7d';
export const MODERN_RESEARCH_LINE = '#6fa0bd';
export const MODERN_RESEARCH_PHOTO_SIZE = 92;
export const MODERN_RESEARCH_PAGE_WIDTH_PX = 794;

export const modernResearchThumbnailClassName = 'bg-white border-[#2f76a8] text-[#111111]';

export interface ModernResearchStyles {
  page: React.CSSProperties;
  name: React.CSSProperties;
  headline: React.CSSProperties;
  contactText: React.CSSProperties;
  body: React.CSSProperties;
  sectionTitle: React.CSSProperties;
  sectionWrap: React.CSSProperties;
  label: React.CSSProperties;
  bracketBox: React.CSSProperties;
}

export function getModernResearchStyles(settings: AppearanceSettings): ModernResearchStyles {
  const theme = getResumeTheme(settings, 'modern-research');

  return {
    page: {
      fontFamily: theme.typography.fontFamily,
      paddingTop: theme.page.paddingTop,
      paddingBottom: theme.page.paddingBottom,
      paddingLeft: theme.page.paddingLeft,
      paddingRight: theme.page.paddingRight,
      color: theme.colors.bodyColor,
    },
    name: {
      color: theme.colors.nameColor,
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: theme.typography.candidateNameSize,
      letterSpacing: '0',
      lineHeight: 1,
    },
    headline: {
      color: theme.colors.bodyColor,
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: theme.typography.contactInfoSize,
      lineHeight: 1.2,
    },
    contactText: {
      color: MODERN_RESEARCH_MUTED,
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.contactInfoSize,
      lineHeight: 1.25,
    },
    body: {
      color: theme.colors.bodyColor,
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.bodyTextSize,
      lineHeight: theme.typography.lineHeight,
    },
    sectionTitle: {
      border: `${theme.borders.thickness} solid ${theme.colors.borderColor || MODERN_RESEARCH_LINE}`,
      borderRadius: '4px',
      color: theme.colors.headingColor,
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: theme.typography.sectionHeadingSize,
      lineHeight: 1,
      padding: '5px 8px 4px',
      textTransform: 'uppercase',
    },
    sectionWrap: {
      marginTop: theme.spacing.sectionMarginBottom,
    },
    label: {
      color: MODERN_RESEARCH_BLUE,
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: `${Math.max(settings.bodyTextSize - 1, 10)}pt`, // Keep slightly smaller than body
      lineHeight: 1.1,
    },
    bracketBox: {
      borderLeft: `2pt solid ${MODERN_RESEARCH_BLUE}`,
      borderRight: `2pt solid ${MODERN_RESEARCH_BLUE}`,
      paddingLeft: '9pt',
      paddingRight: '9pt',
      marginTop: '3pt',
    },
  };
}

export function getProfessionalHeadline(data: ResumeData): string {
  const latestRole = data.experience[0]?.jobTitle;
  const latestDegree = data.education[0]?.degree;
  const institution = data.education[0]?.institution;
  return [latestRole, latestDegree, institution].filter(Boolean).join(' | ') || 'Research Professional';
}

export function splitSkillKeywords(value: string): string[] {
  return value
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function getCoreSkills(data: ResumeData): string[] {
  const nonTechnicalSkills = data.skills
    .filter((skill) => !/language|framework|database|tool|platform|technical|software|programming/i.test(skill.category))
    .flatMap((skill) => splitSkillKeywords(skill.skills));

  if (nonTechnicalSkills.length > 0) {
    return nonTechnicalSkills;
  }

  return data.skills.flatMap((skill) => splitSkillKeywords(skill.skills));
}

export function getTechnicalSkills(data: ResumeData): string[] {
  return data.skills
    .filter((skill) => /language|framework|database|tool|platform|technical|software|programming/i.test(skill.category))
    .flatMap((skill) => splitSkillKeywords(skill.skills));
}

export function normalizeLinkedIn(value: string | undefined): string {
  if (!value) {
    return '';
  }

  return value.replace(/^https?:\/\/(www\.)?/i, '');
}
