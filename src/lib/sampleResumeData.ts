import type { ResumeData } from '@/types/cv.types';
import { defaultResumeData } from './defaultResumeData';

export const sampleResumeData: ResumeData = {
  ...defaultResumeData,
  personalInfo: {
    ...defaultResumeData.personalInfo,
    fullName: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '+1 (555) 123-4567',
    address: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/janedoe',
  },
  summary: 'Award-winning product designer with 8+ years of experience in creating user-centered digital products for SaaS companies. Proven track record of improving user engagement and leading cross-functional design teams.',
  experience: [
    {
      id: 'exp1',
      jobTitle: 'Lead Product Designer',
      company: 'TechFlow Solutions',
      location: 'San Francisco, CA',
      startDate: '2020-03',
      endDate: 'Present',
      isCurrent: true,
      responsibilities: [
        'Led the redesign of the core enterprise SaaS platform',
        'Managed a team of 4 product designers',
        'Increased user engagement by 45%',
        'Established a comprehensive design system'
      ],
      achievements: []
    },
    {
      id: 'exp2',
      jobTitle: 'Senior UI/UX Designer',
      company: 'Creative Studio Co.',
      location: 'Austin, TX',
      startDate: '2016-06',
      endDate: '2020-02',
      isCurrent: false,
      responsibilities: [
        'Designed responsive web applications for various clients',
        'Spearheaded mobile-first design initiatives',
        'Conducted user research and usability testing'
      ],
      achievements: []
    },
  ],
  education: [
    {
      id: 'edu1',
      degree: 'Master of Human-Computer Interaction',
      institution: 'Carnegie Mellon University',
      startDate: '2014',
      endDate: '2016',
      gpa: '3.9'
    },
    {
      id: 'edu2',
      degree: 'Bachelor of Fine Arts in Graphic Design',
      institution: 'Rhode Island School of Design',
      startDate: '2010',
      endDate: '2014',
    }
  ],
  skills: [
    { id: 'sk1', category: 'Design', skills: 'UI/UX Design, Prototyping, Design Systems' },
    { id: 'sk2', category: 'Tools', skills: 'Figma, Sketch, Adobe Creative Suite' },
    { id: 'sk3', category: 'Development', skills: 'HTML, CSS, Basic JavaScript' },
  ],
  languages: [
    { id: 'lang1', name: 'English', fluency: 'Native' },
    { id: 'lang2', name: 'Spanish', fluency: 'Professional' },
  ],
  certifications: [
    { id: 'cert1', name: 'Google UX Design Professional Certificate' }
  ],
};
