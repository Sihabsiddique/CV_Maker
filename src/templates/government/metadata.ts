import type { TemplateMetadata } from '@/types/template.types';
import { governmentThumbnailClassName } from './styles';

export const governmentMetadata: TemplateMetadata = {
  id: 'government',
  name: 'Government Formal',
  category: 'Government',
  description: 'Structured public-sector format with formal personal information blocks.',
  theme: 'public-sector',
  thumbnailClassName: governmentThumbnailClassName,
  supportedSections: [
    'profile',
    'summary',
    'skills',
    'experience',
    'education',
    'languages',
    'certifications',
    'additional',
    'training',
    'references',
  ],
  badges: ['Government', 'ATS Friendly'],
  atsScore: 5,
  atsRating: 'Excellent',
  photo: 'None',
  columns: 'Single',
};
