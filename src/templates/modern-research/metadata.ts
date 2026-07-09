import type { TemplateMetadata } from '@/types/template.types';
import { modernResearchThumbnailClassName } from './styles';

export const modernResearchMetadata: TemplateMetadata = {
  id: 'modern-research',
  name: 'Modern Research',
  category: 'Research',
  description: 'Dense single-column research layout based on the supplied professional CV reference.',
  theme: 'research',
  thumbnailClassName: modernResearchThumbnailClassName,
  atsRating: 'Excellent',
  atsScore: 5,
  badges: ['Research', 'ATS Friendly', 'New'],
  photo: 'Optional',
  columns: 'Single',
  supportedSections: [
    'profilePhoto',
    'profile',
    'summary',
    'skills',
    'experience',
    'education',
    'training',
    'certifications',
    'languages',
    'publications',
    'researchProjects',
    'references',
  ],
};
