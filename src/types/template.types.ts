import type React from 'react';
import type { Document } from 'docx';
import type { ResumeData, AppearanceSettings } from '@/types/cv.types';

export type TemplateId = 'executive' | 'modern' | 'corporate' | 'government' | 'modern-research';

export type TemplateCategory = 'Executive' | 'Modern' | 'Corporate' | 'Government' | 'Research';

export type TemplateTheme = 'classic' | 'contemporary' | 'formal' | 'public-sector' | 'research';

export type TemplateSection =
  | 'profile'
  | 'profilePhoto'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'education'
  | 'languages'
  | 'extracurricular'
  | 'certifications'
  | 'additional'
  | 'auditEngagements'
  | 'keyAchievements'
  | 'training'
  | 'references'
  | 'publications'
  | 'researchProjects'
  | 'awards';

export interface ResumeTemplateProps {
  data: ResumeData;
  appearanceSettings: AppearanceSettings;
  theme: TemplateTheme;
  previewMode?: boolean;
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  category: TemplateCategory;
  description: string;
  theme: TemplateTheme;
  thumbnailClassName: string;
  supportedSections: TemplateSection[];
  badges?: string[];
  atsScore?: number;
  atsRating?: 'Excellent' | 'Good' | 'Standard';
  photo?: 'Optional' | 'Required' | 'None';
  columns?: 'Single' | 'Two';
}

export interface TemplateDefinition {
  metadata: TemplateMetadata;
  Template: React.ComponentType<ResumeTemplateProps>;
  PDFTemplate: React.ComponentType<ResumeTemplateProps>;
  generateDocx: (data: ResumeData, appearanceSettings: AppearanceSettings) => Document;
}
