import React, { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles, FolderOpen } from 'lucide-react';
import { useCVStore } from '@/store/cvStore';
import { cvSchema } from '@/utils/cvSchema';
import { ProfileSection } from './ProfileSection';
import { ExecutiveSummarySection } from './ExecutiveSummarySection';
import { SkillsSection } from './SkillsSection';
import { ExperienceSection } from './ExperienceSection';
import { EducationSection } from './EducationSection';
import { LanguagesSection } from './LanguagesSection';
import { AdditionalInformationSection } from './AdditionalInformationSection';
import { ExtracurricularActivitiesSection } from './ExtracurricularActivitiesSection';
import { AuditEngagementsSection } from './AuditEngagementsSection';
import { KeyAchievementsSection } from './KeyAchievementsSection';
import { TrainingSection } from './TrainingSection';
import { ReferencesSection } from './ReferencesSection';
import { PublicationsSection } from './PublicationsSection';
import { ResearchProjectsSection } from './ResearchProjectsSection';
import { AwardsSection } from './AwardsSection';
import { TemplateAppearanceControls } from '../cv-settings/TemplateAppearanceControls';
import { ImportCVModal } from './ImportCVModal';
import { AccordionWrapper } from './AccordionWrapper';
import { TEMPLATES } from '@/templates/templateRegistry';
import { ProfilePhotoUpload } from '../profile-photo/ProfilePhotoUpload';

export const ProfessionalCVEditor: React.FC = () => {
  const { cvData, updateCVData, appearanceSettings, activeTemplateId, setTemplate } = useCVStore();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<string>('profile');

  const supportedSections = TEMPLATES[activeTemplateId]?.supportedSections || [];

  const toggleAccordion = (id: string) => {
    setActiveAccordion(prev => prev === id ? '' : id);
  };

  // Initialize react-hook-form with Zod resolver
  const methods = useForm<import('@/utils/cvSchema').CVFormValues>({
    resolver: zodResolver(cvSchema) as unknown as import('react-hook-form').Resolver<import('@/utils/cvSchema').CVFormValues>,
    defaultValues: cvData as unknown as import('@/utils/cvSchema').CVFormValues,
    mode: 'onChange',
  });

  const { watch, reset } = methods;

  const { getValues } = methods;

  // Sync form inputs when Zustand store changes externally (e.g. Generate Demo or CV Import)
  useEffect(() => {
    const currentValues = getValues();
    if (JSON.stringify(currentValues) !== JSON.stringify(cvData)) {
      reset(cvData);
    }
  }, [cvData, reset, getValues]);

  // Real-time synchronization to Zustand store for instant Live HTML Preview updating
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    /* eslint-disable-next-line react-hooks/incompatible-library */
    const subscription = watch((value) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        updateCVData(value as Partial<import('@/types/cv.types').CVData>);
      }, 500);
    });
    return () => {
      clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [watch, updateCVData]);

  const handleGenerateDemoCV = () => {
    const demoData = {
      personalInfo: {
        fullName: 'Michael Anderson',
        address: '221B Baker Street, London, UK',
        email: 'michael.anderson@email.com',
        phone: '+44 7700 900123',
        linkedin: 'linkedin.com/in/michael-anderson',
        fatherName: 'Arthur Anderson',
        motherName: 'Helen Anderson',
        dateOfBirth: '24 May 1985',
        gender: 'Male',
        maritalStatus: 'Married',
        nationality: 'British',
        religion: 'Christianity',
        permanentAddress: '221B Baker Street, London, UK'
      },
      summary: 'Results-driven technology and digital transformation professional with experience leading enterprise-scale projects, stakeholder engagement, process optimization, and innovation initiatives across public and private sectors.',
      skills: [
        { id: 'sk1', category: 'Languages & Frameworks', skills: 'C#, ASP.NET Core, JavaScript, TypeScript, React' },
        { id: 'sk2', category: 'Database', skills: 'MySQL, PostgreSQL' },
        { id: 'sk3', category: 'Tools', skills: 'Git, GitHub, Azure DevOps' },
        { id: 'sk4', category: 'Executive Skills', skills: 'Leadership, Strategic Planning, Project Management' },
        { id: 'sk5', category: 'Soft Skills', skills: 'Communication, Teamwork, Problem Solving' }
      ],
      experience: [
        {
          id: 'exp1',
          jobTitle: 'Director of Digital Innovation & Transformation',
          company: 'London Metropolitan Authority',
          location: 'London, UK',
          startDate: 'Jan 2023',
          endDate: '',
          isCurrent: true,
          responsibilities: [
            'Formulated and executed the metropolitan digital innovation roadmap, aligning technology initiatives with public service delivery goals across a multi-million pound budget.',
            'Championed cloud migration and data modernization efforts, moving legacy on-premise infrastructure to Microsoft Azure to improve system reliability, data security, and service speed.',
            'Facilitated cross-functional collaboration between executive stakeholders, engineering teams, and policy developers to build public-facing portals and civic platforms.'
          ],
          achievements: [
            'Spearheaded a digital workflow automation project that reduced public service processing times by 45% and improved citizen satisfaction scores by 30%.',
            'Established an agile center of excellence, mentoring 40+ project managers and software engineers in modern product management methodologies.'
          ]
        },
        {
          id: 'exp2',
          jobTitle: 'Senior Enterprise Program Manager',
          company: 'Global Tech Solutions Corp',
          location: 'London, UK',
          startDate: 'Mar 2020',
          endDate: 'Dec 2022',
          isCurrent: false,
          responsibilities: [
            'Directed the end-to-end delivery of enterprise-scale software solutions for Fortune 500 clients in the financial and retail sectors, managing budgets exceeding £5 million.',
            'Led stakeholder engagement sessions to translate business needs into technical specifications, utilizing ASP.NET Core microservices and React dashboards.',
            'Oversaw risk management, resource allocation, and quality assurance processes across multiple distributed development teams.'
          ],
          achievements: [
            'Delivered a multi-tenant cloud-native platform 2 weeks ahead of schedule, saving the client approximately £150,000 in operational deployment costs.',
            'Improved vendor and client relationship metrics by introducing transparent progress dashboards using Azure DevOps and automated reporting.'
          ]
        },
        {
          id: 'exp3',
          jobTitle: 'IT Projects & Systems Lead',
          company: 'Department for Digital & Public Services',
          location: 'London, UK',
          startDate: 'Sep 2017',
          endDate: 'Feb 2020',
          isCurrent: false,
          responsibilities: [
            'Managed IT project portfolios focusing on civic technology, digital inclusion, and public sector database optimization projects.',
            'Collaborated with security teams to ensure GDPR compliance and robust cybersecurity policies across all database systems, including PostgreSQL and MySQL installations.',
            'Conducted vendor evaluations and negotiated service level agreements (SLAs) for hardware and software procurement.'
          ],
          achievements: [
            'Coordinated the modernization of the municipal housing registry system, integrating web technologies with secure database backends for 500,000+ residents.',
            'Managed project portfolios worth £2.5 million, keeping projects within budget and meeting 95% of target milestones.'
          ]
        },
        {
          id: 'exp4',
          jobTitle: 'Senior Software Engineer & Team Lead',
          company: 'Innovate Software Ltd',
          location: 'Reading, UK',
          startDate: 'Jul 2014',
          endDate: 'Aug 2017',
          isCurrent: false,
          responsibilities: [
            'Designed and developed robust, scalable web applications using C#, ASP.NET MVC, JavaScript, and TypeScript in an agile scrum environment.',
            'Led code reviews, established testing frameworks, and mentored junior developers to maintain high standards of code quality and performance.',
            'Managed database schema migrations and query optimizations for high-traffic transaction processing systems.'
          ],
          achievements: [
            'Engineered a backend search API using ASP.NET and PostgreSQL that reduced query latency by 50% for 1.2 million daily active users.',
            'Introduced continuous integration and deployment (CI/CD) pipelines using Git and Jenkins, reducing release cycles from bi-weekly to daily.'
          ]
        },
        {
          id: 'exp5',
          jobTitle: 'Software Engineer',
          company: 'CoreTech Systems',
          location: 'London, UK',
          startDate: 'Oct 2011',
          endDate: 'Jun 2014',
          isCurrent: false,
          responsibilities: [
            'Developed and maintained client-server applications, web services, and user interfaces using C#, SQL Server, and vanilla JavaScript.',
            'Wrote unit tests, debugged application bottlenecks, and provided tier-3 technical support for critical production systems.',
            'Contributed to technical documentation, architecture blueprints, and API design specifications.'
          ],
          achievements: [
            'Successfully migrated a legacy desktop application to a modern web portal, saving client licensing fees and boosting accessibility.',
            'Optimized database stored procedures, reducing database CPU utilization by 25% during peak usage hours.'
          ]
        }
      ],
      education: [
        { id: 'edu1', degree: 'MSc in Software Engineering & Information Systems', institution: 'University of Oxford', startDate: '2010', endDate: '2011', gpa: 'Distinction (CGPA 3.90)' },
        { id: 'edu2', degree: 'BSc (Hons) in Computer Science', institution: 'Imperial College London', startDate: '2007', endDate: '2010', gpa: 'First Class Honours (CGPA 3.85)' },
        { id: 'edu3', degree: 'Advanced Level (A-Levels)', institution: 'Westminster School', startDate: '2005', endDate: '2007', gpa: 'A* in Mathematics, Physics, and Computer Science' }
      ],
      certifications: [
        { id: 'cert1', name: 'Project Management Professional (PMP)' },
        { id: 'cert2', name: 'Certified ScrumMaster (CSM)' },
        { id: 'cert3', name: 'AWS Certified Solutions Architect' },
        { id: 'cert4', name: 'Microsoft Certified: Azure Solutions Architect Expert' },
        { id: 'cert5', name: 'Google Cloud Certified Professional Cloud Architect' },
        { id: 'cert6', name: 'ITIL 4 Foundation Certification' },
        { id: 'cert7', name: 'Certified Information Systems Security Professional (CISSP)' },
        { id: 'cert8', name: 'Salesforce Certified Administrator' },
        { id: 'cert9', name: 'Security Clearance: Active Secret Clearance (UK Developed Vetting equivalent)' },
        { id: 'cert10', name: 'Professional Affiliations: Fellow of the British Computer Society (FBCS)' },
        { id: 'cert11', name: 'Publications: "Digital Transformation in Public Sector Ecosystems" (Tech Policy Review, 2024)' },
        { id: 'cert12', name: 'Interests: Quantum Computing, Public Policy, Digital Rights, Sailing, Chess' },
        { id: 'cert13', name: 'Availability: Immediate / 4 Weeks Notice' }
      ],
      languages: [
        { id: 'lang1', name: 'English', fluency: 'Native / Bilingual' },
        { id: 'lang2', name: 'German', fluency: 'Professional Working Proficiency' },
        { id: 'lang3', name: 'Spanish', fluency: 'Conversational' }
      ],
      extracurricular: [
        { id: 'ext1', role: 'Technical Mentor & Volunteer', organization: 'CodeYourFuture UK' },
        { id: 'ext2', role: 'Youth Leadership Coordinator', organization: 'The Prince\'s Trust' },
        { id: 'ext3', role: 'Active Committee Member', organization: 'London Sailing Association' }
      ]
    };
    updateCVData(demoData);
  };

  return (
    <FormProvider {...methods}>
      <div className={`w-full h-full flex flex-col relative z-10 transition-colors duration-300 ${appearanceSettings.editorMode === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-white'}`}>
        <div className={`p-4 md:p-4 lg:p-6 border-b shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-3 sticky top-0 z-20 ${appearanceSettings.editorMode === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="w-full md:w-auto">
            <h1 className={`text-xl lg:text-2xl font-bold tracking-tight ${appearanceSettings.editorMode === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>CV Architect</h1>
            <p className="text-xs text-gray-500 font-medium text-blue-600">ATS Structured Resume Design</p>
          </div>
          <div className="w-full md:w-auto grid grid-cols-2 md:flex md:flex-row gap-3 md:gap-2">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="w-full md:w-auto h-[48px] md:h-auto px-4 md:px-3.5 py-3 md:py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm md:text-xs font-bold rounded-[12px] md:rounded-lg shadow-sm border border-gray-300 hover:border-gray-400 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
            >
              <FolderOpen className="w-4 h-4 text-gray-500 shrink-0" /> 
              <span>Import Existing CV</span>
            </button>
            <button
              onClick={handleGenerateDemoCV}
              className="w-full md:w-auto h-[48px] md:h-auto px-4 md:px-3.5 py-3 md:py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm md:text-xs font-bold rounded-[12px] md:rounded-lg shadow-sm hover:shadow-md transition-all duration-300 transform active:scale-95 cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-white animate-pulse shrink-0" /> 
              <span>Generate Demo CV</span>
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32 custom-scrollbar">
          {/* Template Selector */}
          <div className={`mb-6 p-4 border rounded-lg ${appearanceSettings.editorMode === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'}`}>
            <label className="block text-xs font-bold mb-2 opacity-80">Select Template Design</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {Object.values(TEMPLATES).map((template) => (
                <button
                  key={template.id}
                  onClick={() => setTemplate(template.id)}
                  className={`p-3 rounded-lg border transition-all text-center flex items-center justify-center ${
                    activeTemplateId === template.id
                      ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600 shadow-sm'
                      : appearanceSettings.editorMode === 'dark'
                        ? 'bg-gray-900 border-gray-700 hover:border-gray-500'
                        : 'bg-white border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                  }`}
                >
                  <span className={`text-sm font-bold ${activeTemplateId === template.id ? 'text-blue-700' : appearanceSettings.editorMode === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                    {template.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {supportedSections.includes('profile') && (
            <AccordionWrapper id="profile" title="1. Personal Information" isOpen={activeAccordion === 'profile'} onToggle={toggleAccordion}>
              <ProfileSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('profilePhoto') && (
            <AccordionWrapper id="profilePhoto" title="Profile Photo" isOpen={activeAccordion === 'profilePhoto'} onToggle={toggleAccordion}>
              <ProfilePhotoUpload />
            </AccordionWrapper>
          )}
          {supportedSections.includes('summary') && (
            <AccordionWrapper id="summary" title="2. Professional Summary" isOpen={activeAccordion === 'summary'} onToggle={toggleAccordion}>
              <ExecutiveSummarySection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('skills') && (
            <AccordionWrapper id="skills" title="3. Skills / Competencies" isOpen={activeAccordion === 'skills'} onToggle={toggleAccordion}>
              <SkillsSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('experience') && (
            <AccordionWrapper id="experience" title="4. Work Experience" isOpen={activeAccordion === 'experience'} onToggle={toggleAccordion}>
              <ExperienceSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('auditEngagements') && (
            <AccordionWrapper id="audit" title="Key Audit Engagements" isOpen={activeAccordion === 'audit'} onToggle={toggleAccordion}>
              <AuditEngagementsSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('keyAchievements') && (
            <AccordionWrapper id="achievements" title="Key Achievements" isOpen={activeAccordion === 'achievements'} onToggle={toggleAccordion}>
              <KeyAchievementsSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('education') && (
            <AccordionWrapper id="education" title="5. Education & Training" isOpen={activeAccordion === 'education'} onToggle={toggleAccordion}>
              <EducationSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('training') && (
            <AccordionWrapper id="training" title="Professional Training" isOpen={activeAccordion === 'training'} onToggle={toggleAccordion}>
              <TrainingSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('publications') && (
            <AccordionWrapper id="publications" title="Publications" isOpen={activeAccordion === 'publications'} onToggle={toggleAccordion}>
              <PublicationsSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('researchProjects') && (
            <AccordionWrapper id="research" title="Research Projects" isOpen={activeAccordion === 'research'} onToggle={toggleAccordion}>
              <ResearchProjectsSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('awards') && (
            <AccordionWrapper id="awards" title="Awards & Honors" isOpen={activeAccordion === 'awards'} onToggle={toggleAccordion}>
              <AwardsSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('languages') && (
            <AccordionWrapper id="languages" title="6. Language Proficiency" isOpen={activeAccordion === 'languages'} onToggle={toggleAccordion}>
              <LanguagesSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('certifications') && (
            <AccordionWrapper id="additional" title="7. Certifications & Personal Details" isOpen={activeAccordion === 'additional'} onToggle={toggleAccordion}>
              <AdditionalInformationSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('extracurricular') && (
            <AccordionWrapper id="extracurricular" title="8. Extracurricular Activities" isOpen={activeAccordion === 'extracurricular'} onToggle={toggleAccordion}>
              <ExtracurricularActivitiesSection />
            </AccordionWrapper>
          )}
          {supportedSections.includes('references') && (
            <AccordionWrapper id="references" title="References" isOpen={activeAccordion === 'references'} onToggle={toggleAccordion}>
              <ReferencesSection />
            </AccordionWrapper>
          )}
          
          {/* Style Settings Section */}
          <AccordionWrapper id="settings" title="🎨 Document Style Settings" isOpen={activeAccordion === 'settings'} onToggle={toggleAccordion}>
            <TemplateAppearanceControls />
          </AccordionWrapper>
        </div>
        <ImportCVModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
      </div>
    </FormProvider>
  );
};
