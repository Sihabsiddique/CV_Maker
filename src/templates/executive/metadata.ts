import type { TemplateMetadata } from '@/types/template.types';
import { executiveThumbnailClassName } from './styles';

export const executiveMetadata: TemplateMetadata = {
  id: 'executive',
  name: 'Executive Professional',
  category: 'Executive',
  description: 'Classic leadership-focused layout with formal section hierarchy.',
  theme: 'classic',
  thumbnailClassName: executiveThumbnailClassName,
  supportedSections: [
    'profile',
    'summary',
    'skills',
    'experience',
    'education',
    'languages',
    'extracurricular',
    'certifications',
    'additional',
  ],
  badges: ['Executive', 'ATS Friendly', 'Classic'],
  atsScore: 5,
  atsRating: 'Excellent',
  photo: 'Optional',
  columns: 'Single',
};
