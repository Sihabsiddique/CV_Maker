import type { TemplateMetadata } from '@/types/template.types';
import { modernThumbnailClassName } from './styles';

export const modernMetadata: TemplateMetadata = {
  id: 'modern',
  name: 'Modern Research',
  category: 'Modern',
  description: 'Contemporary academic layout with photo support and compact sections.',
  theme: 'contemporary',
  thumbnailClassName: modernThumbnailClassName,
  supportedSections: [
    'profilePhoto',
    'profile',
    'summary',
    'skills',
    'experience',
    'education',
    'publications',
    'researchProjects',
    'awards',
    'certifications',
    'languages',
    'references',
  ],
  badges: ['Modern', 'Creative'],
  atsScore: 4,
  atsRating: 'Good',
  photo: 'Optional',
  columns: 'Two',
};
