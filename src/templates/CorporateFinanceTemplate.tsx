import React from 'react';
import { CVData } from '@/types/cv.types';
import { useCVStore } from '@/store/cvStore';

interface TemplateProps {
  data: CVData;
}

export const CorporateFinanceTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { appearanceSettings } = useCVStore();

  const textColor = appearanceSettings.bodyColor || '#333333';
  const headingColor = appearanceSettings.headingColor || '#111827';
  const nameColor = appearanceSettings.nameColor || '#111827';

  const nameStyles: React.CSSProperties = {
    fontSize: `${appearanceSettings.candidateNameSize}px`,
    fontWeight: appearanceSettings.candidateNameWeight as React.CSSProperties['fontWeight'],
    color: nameColor,
    fontFamily: appearanceSettings.fontFamily,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };

  const contactStyles: React.CSSProperties = {
    fontSize: `${appearanceSettings.contactInfoSize}px`,
    color: textColor,
    fontFamily: appearanceSettings.fontFamily,
  };

  const headingStyles: React.CSSProperties = {
    fontSize: `${appearanceSettings.sectionHeadingSize}px`,
    fontWeight: appearanceSettings.sectionHeadingWeight as React.CSSProperties['fontWeight'],
    color: headingColor,
    fontFamily: appearanceSettings.fontFamily,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };

  const bodyStyles: React.CSSProperties = {
    fontSize: `${appearanceSettings.bodyTextSize}px`,
    color: textColor,
    fontFamily: appearanceSettings.fontFamily,
  };

  const experienceStyles: React.CSSProperties = {
    fontSize: `${appearanceSettings.experienceDescriptionSize}px`,
    color: textColor,
    fontFamily: appearanceSettings.fontFamily,
  };

  const dividerStyles: React.CSSProperties = {
    borderColor: appearanceSettings.borderColor,
    borderTopWidth: `${appearanceSettings.borderThickness}px`,
    opacity: appearanceSettings.borderOpacity / 100,
    width: `${appearanceSettings.borderWidthPercent}%`,
    marginTop: '4px',
    marginBottom: '8px',
  };

  const containerStyles: React.CSSProperties = {
    fontFamily: appearanceSettings.fontFamily,
    paddingTop: `${appearanceSettings.marginTop || 25.4}mm`,
    paddingBottom: `${appearanceSettings.marginBottom || 25.4}mm`,
    paddingLeft: `${appearanceSettings.marginLeft || 25.4}mm`,
    paddingRight: `${appearanceSettings.marginRight || 25.4}mm`,
  };

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white box-border shadow-lg mx-auto print:shadow-none print:w-auto print:min-h-auto print:p-0 relative" style={containerStyles}>
      
      {/* Header section */}
      <div className="text-center mb-[20pt]">
        <h1 style={nameStyles} className="mb-[6pt] leading-tight">
          {data.personalInfo.fullName || 'First Name Last Name'}
        </h1>
        <div style={contactStyles} className="leading-relaxed flex justify-center flex-wrap gap-x-2">
          {data.personalInfo.address && <span>{data.personalInfo.address} •</span>}
          {data.personalInfo.email && <span>{data.personalInfo.email} •</span>}
          {data.personalInfo.phone && <span>{data.personalInfo.phone} •</span>}
          {data.personalInfo.linkedin && <span>{data.personalInfo.linkedin}</span>}
        </div>
      </div>

      {/* Professional Summary */}
      {data.summary && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Professional Profile</h2>
          <hr style={dividerStyles} className="border-t" />
          <div style={bodyStyles} className="text-justify leading-[1.5]">
            <p>{data.summary}</p>
          </div>
        </div>
      )}

      {/* Core Competencies (Skills) */}
      {data.skills.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Core Competencies</h2>
          <hr style={dividerStyles} className="border-t" />
          <div style={bodyStyles} className="grid grid-cols-2 gap-x-4 gap-y-2 leading-[1.4]">
            {data.skills.map((skill) => (
              <div key={skill.id}>
                <strong>{skill.category}:</strong> {skill.skills}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Achievements */}
      {data.keyAchievements && data.keyAchievements.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Key Professional Achievements</h2>
          <hr style={dividerStyles} className="border-t" />
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.5]">
            {data.keyAchievements.map((ach) => (
              <li key={ach.id} className="pl-1 mb-[2pt]">{ach.description}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Work Experience */}
      {data.experience.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Professional Experience</h2>
          <hr style={dividerStyles} className="border-t" />
          {data.experience.map((exp) => (
            <div key={exp.id} style={bodyStyles} className="mb-[12pt] leading-[1.5]">
              <div className="flex justify-between font-bold" style={{ color: headingColor }}>
                <span>{exp.jobTitle}</span>
                <span>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
              </div>
              <div className="flex justify-between font-medium italic mb-[4pt]">
                <span>{exp.company}</span>
                <span>{exp.location}</span>
              </div>
              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <div style={experienceStyles} className="mb-[4pt] text-justify">{exp.responsibilities.join(' ')}</div>
              )}
              {exp.achievements && exp.achievements.length > 0 && (
                <ul style={experienceStyles} className="list-disc ml-[18pt]">
                  {exp.achievements.map((achievement, idx) => (
                    <li key={idx} className="pl-1 mb-[2pt]">{achievement}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Key Audit Engagements */}
      {data.auditEngagements && data.auditEngagements.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Key Audit & Financial Engagements</h2>
          <hr style={dividerStyles} className="border-t" />
          {data.auditEngagements.map((audit) => (
            <div key={audit.id} style={bodyStyles} className="mb-[8pt] leading-[1.4]">
              <div className="font-bold">{audit.client} {audit.industry ? `(${audit.industry})` : ''}</div>
              {audit.role && <div className="italic text-gray-700">{audit.role}</div>}
              {audit.description && <div className="mt-[2pt]">{audit.description}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Education</h2>
          <hr style={dividerStyles} className="border-t" />
          {data.education.map((edu) => (
            <div key={edu.id} style={bodyStyles} className="mb-[8pt] leading-[1.4]">
              <div className="flex justify-between font-bold" style={{ color: headingColor }}>
                <span>{edu.degree}</span>
                <span>{edu.startDate} - {edu.endDate || 'Present'}</span>
              </div>
              <div className="flex justify-between">
                <span>{edu.institution}</span>
                {edu.gpa && <span>{edu.gpa}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Professional Training */}
      {data.training && data.training.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">Professional Training & Certifications</h2>
          <hr style={dividerStyles} className="border-t" />
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            {data.training.map((train) => (
              <li key={train.id} className="pl-1 mb-[2pt]">
                <strong>{train.name}</strong>
                {train.institution && `, ${train.institution}`}
                {train.year && ` (${train.year})`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* References */}
      {data.references && data.references.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="leading-none mb-1">References</h2>
          <hr style={dividerStyles} className="border-t" />
          <div style={bodyStyles} className="grid grid-cols-2 gap-4 leading-[1.4]">
            {data.references.map((ref) => (
              <div key={ref.id}>
                <div className="font-bold">{ref.name}</div>
                <div>{ref.position}{ref.company ? `, ${ref.company}` : ''}</div>
                <div>{ref.contact}</div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
