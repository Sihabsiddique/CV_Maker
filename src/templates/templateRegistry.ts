export interface TemplateDefinition {
  id: string;
  name: string;
  description: string;
  supportedSections: string[];
}

export const TEMPLATES: Record<string, TemplateDefinition> = {
  executive: {
    id: 'executive',
    name: '🏛️ Public Sector Executive',
    description: 'Designed for Government Officials, Project Managers, ICT Professionals, Development Sector Professionals, and Public Sector Leaders.',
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
    name: '💼 Finance & Advisory Professional',
    description: 'Designed for Chartered Accountants, Finance Managers, Auditors, Tax Professionals, Advisory Consultants, and Corporate Finance Professionals.',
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
    name: '🌐 Policy, Research & Innovation',
    description: 'Designed for Policy Analysts, Researchers, Consultants, Academics, Think Tank Professionals, UN Experts, and Digital Transformation Specialists.',
    supportedSections: [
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
