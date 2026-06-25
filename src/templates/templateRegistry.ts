export interface TemplateDefinition {
  id: string;
  name: string;
  supportedSections: string[];
}

export const TEMPLATES: Record<string, TemplateDefinition> = {
  executive: {
    id: 'executive',
    name: 'Executive',
    supportedSections: [
      'profile',
      'summary',
      'skills',
      'experience',
      'education',
      'languages',
      'extracurricular',
      'certifications',
      'additional'
    ]
  },
  finance: {
    id: 'finance',
    name: 'Prestige',
    supportedSections: [
      'profile',
      'summary',
      'experience',
      'auditEngagements',
      'education',
      'skills', // Using existing skills for Core Competencies
      'keyAchievements',
      'training',
      'references'
    ]
  },
  research: {
    id: 'research',
    name: 'Horizon',
    supportedSections: [
      'profilePhoto',
      'profile',
      'summary', // Profile
      'skills', // Core Competencies
      'experience', // Professional Experience
      'education',
      'publications',
      'researchProjects',
      'awards',
      'certifications',
      'languages',
      'references'
    ]
  }
};
