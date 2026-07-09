import type { TemplateMetadata } from '@/types/template.types';
import { corporateThumbnailClassName } from './styles';

export const corporateMetadata: TemplateMetadata = {
  id: 'corporate',
  name: 'Corporate Finance',
  category: 'Corporate',
  description: 'Boardroom-ready layout for finance, audit, and consulting profiles.',
  theme: 'formal',
  thumbnailClassName: corporateThumbnailClassName,
  supportedSections: [
    'profile',
    'summary',
    'experience',
    'auditEngagements',
    'education',
    'skills',
    'keyAchievements',
    'training',
    'references',
  ],
  badges: ['Corporate', 'ATS Friendly', 'Popular'],
  atsScore: 5,
  atsRating: 'Excellent',
  photo: 'None',
  columns: 'Single',
};
