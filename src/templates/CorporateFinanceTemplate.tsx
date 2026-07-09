import React from 'react';
import type { ResumeTemplateProps } from '@/types/template.types';
import { getResumeTheme } from '@/styles/resumeTheme';

export function CorporateFinanceTemplate({ data, appearanceSettings }: ResumeTemplateProps) {
  const theme = getResumeTheme(appearanceSettings, 'corporate-finance');

  const nameStyles: React.CSSProperties = {
    fontSize: theme.typography.candidateNameSize,
    fontWeight: theme.typography.isCandidateNameBold ? 'bold' : 'normal',
    color: theme.colors.nameColor,
    fontFamily: theme.typography.fontFamily,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };

  const contactStyles: React.CSSProperties = {
    fontSize: theme.typography.contactInfoSize,
    color: theme.colors.bodyColor,
    fontFamily: theme.typography.fontFamily,
  };

  const headingStyles: React.CSSProperties = {
    fontSize: theme.typography.sectionHeadingSize,
    fontWeight: theme.typography.isSectionHeadingBold ? 'bold' : 'normal',
    color: theme.colors.headingColor,
    fontFamily: theme.typography.fontFamily,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  };

  const bodyStyles: React.CSSProperties = {
    fontSize: theme.typography.bodyTextSize,
    color: theme.colors.bodyColor,
    fontFamily: theme.typography.fontFamily,
  };

  const experienceStyles: React.CSSProperties = {
    fontSize: theme.typography.experienceDescriptionSize,
    color: theme.colors.bodyColor,
    fontFamily: theme.typography.fontFamily,
  };

  const dividerStyles: React.CSSProperties = {
    borderColor: theme.colors.borderColor,
    borderTopWidth: theme.borders.thickness,
    borderTopStyle: 'solid',
    opacity: theme.borders.opacity,
    width: theme.borders.widthPercent,
    marginTop: '4px',
    marginBottom: '8px',
  };

  const containerStyles: React.CSSProperties = {
    fontFamily: theme.typography.fontFamily,
    paddingTop: theme.page.paddingTop,
    paddingBottom: theme.page.paddingBottom,
    paddingLeft: theme.page.paddingLeft,
    paddingRight: theme.page.paddingRight,
    width: theme.page.width,
    minHeight: theme.page.height,
  };

  return (
    <div className="bg-white box-border shadow-lg mx-auto print:shadow-none print:w-auto print:min-h-auto print:p-0 relative" style={containerStyles}>
      
      {/* Header section */}
      <div className="text-center" style={{ marginBottom: theme.spacing.headerMarginBottom }}>
        <h1 className="leading-tight" style={{...nameStyles, marginBottom: '6pt'}}>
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
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Professional Profile</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}} className="text-justify">
            <p>{data.summary}</p>
          </div>
        </div>
      )}

      {/* Core Competencies (Skills) */}
      {data.skills.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Core Competencies</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}} className="grid grid-cols-2 gap-x-4 gap-y-2">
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
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Key Professional Achievements</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          <ul style={{...bodyStyles, marginLeft: theme.spacing.bulletPaddingLeft, lineHeight: theme.typography.lineHeight}} className="list-disc">
            {data.keyAchievements.map((ach) => (
              <li key={ach.id} style={{ paddingLeft: '4pt', marginBottom: theme.spacing.bulletItemMarginBottom }}>{ach.description}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Work Experience */}
      {data.experience.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Professional Experience</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          {data.experience.map((exp) => (
            <div key={exp.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between font-bold" style={{ color: theme.colors.headingColor }}>
                <span>{exp.jobTitle}</span>
                <span>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
              </div>
              <div className="flex justify-between font-medium italic mb-[4pt]">
                <span>{exp.company}</span>
                <span>{exp.location}</span>
              </div>
              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <div style={{...experienceStyles, marginBottom: '4pt'}} className="text-justify">{exp.responsibilities.join(' ')}</div>
              )}
              {exp.achievements && exp.achievements.length > 0 && (
                <ul style={{...experienceStyles, marginLeft: theme.spacing.bulletPaddingLeft}} className="list-disc">
                  {exp.achievements.map((achievement, idx) => (
                    <li key={idx} style={{ paddingLeft: '4pt', marginBottom: theme.spacing.bulletItemMarginBottom }}>{achievement}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Key Audit Engagements */}
      {data.auditEngagements && data.auditEngagements.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Key Audit & Financial Engagements</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          {data.auditEngagements.map((audit) => (
            <div key={audit.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="font-bold">{audit.client} {audit.industry ? `(${audit.industry})` : ''}</div>
              {audit.role && <div className="italic" style={{ color: theme.colors.bodyColor, opacity: 0.8 }}>{audit.role}</div>}
              {audit.description && <div style={{ marginTop: '2pt' }}>{audit.description}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Education</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          {data.education.map((edu) => (
            <div key={edu.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between font-bold" style={{ color: theme.colors.headingColor }}>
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
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">Professional Training & Certifications</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          <ul style={{...bodyStyles, marginLeft: theme.spacing.bulletPaddingLeft, lineHeight: theme.typography.lineHeight}} className="list-disc">
            {data.training.map((train) => (
              <li key={train.id} style={{ paddingLeft: '4pt', marginBottom: theme.spacing.bulletItemMarginBottom }}>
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
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyles} className="leading-none mb-1">References</h2>
          <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} className="border-t" />
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}} className="grid grid-cols-2 gap-4">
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
}

