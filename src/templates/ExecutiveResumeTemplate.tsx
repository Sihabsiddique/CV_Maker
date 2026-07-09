import React from 'react';
import type { ResumeTemplateProps } from '@/types/template.types';
import { getResumeTheme } from '@/styles/resumeTheme';

export function ExecutiveResumeTemplate({ data, appearanceSettings }: ResumeTemplateProps) {
  const theme = getResumeTheme(appearanceSettings, 'executive');

  const nameStyles: React.CSSProperties = {
    fontSize: theme.typography.candidateNameSize,
    fontWeight: theme.typography.isCandidateNameBold ? 'bold' : 'normal',
    color: theme.colors.nameColor,
    fontFamily: theme.typography.fontFamily,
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
    marginLeft: 'auto',
    marginRight: 'auto',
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
        <h1 className="leading-none" style={{...nameStyles, marginBottom: '4pt'}}>
          {data.personalInfo.fullName || 'First Name Last Name'}
        </h1>
        <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} />
        <div style={contactStyles} className="leading-tight">
          <p style={{ marginBottom: '2pt' }}>
            {data.personalInfo.address || 'Address'} | {data.personalInfo.email || 'email@example.com'}
          </p>
          <p>
            {data.personalInfo.linkedin || 'LinkedIn'} | Contact: {data.personalInfo.phone || 'Phone'}
          </p>
        </div>
        <hr style={{...dividerStyles, marginTop: theme.spacing.dividerMarginTop, marginBottom: theme.spacing.dividerMarginBottom}} />
      </div>

      {/* Summary */}
      {data.summary && (
        <div style={{...bodyStyles, marginBottom: theme.spacing.sectionMarginBottom, lineHeight: theme.typography.lineHeight}} className="text-justify">
          <p>{data.summary}</p>
        </div>
      )}

      {/* Skills */}
      {data.skills.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 className="uppercase leading-none" style={{...headingStyles, marginBottom: '2pt'}}>Skills</h2>
          <hr style={{...dividerStyles, marginBottom: theme.spacing.dividerMarginBottom}} />
          <ul style={{...bodyStyles, marginLeft: theme.spacing.bulletPaddingLeft, lineHeight: theme.typography.lineHeight}} className="list-disc">
            {data.skills.map((skill) => (
              <li key={skill.id} style={{ paddingLeft: '4pt', marginBottom: theme.spacing.bulletItemMarginBottom }}>
                <strong>{skill.category}:</strong> {skill.skills}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Work Experience */}
      {data.experience.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 className="uppercase leading-none" style={{...headingStyles, marginBottom: '2pt'}}>Work Experience</h2>
          <hr style={{...dividerStyles, marginBottom: theme.spacing.dividerMarginBottom}} />
          {data.experience.map((exp) => (
            <div key={exp.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between">
                <span className="font-bold" style={{ color: theme.colors.headingColor }}>{exp.jobTitle}</span>
                <span>{exp.location}{exp.location ? '. ' : ''}{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
              </div>
              {exp.company && <div style={{ marginBottom: '4pt' }}>{exp.company}</div>}
              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <div style={{...experienceStyles, marginBottom: '4pt'}} className="text-justify">{exp.responsibilities.join(' ')}</div>
              )}
              {exp.achievements.length > 0 && (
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

      {/* Education */}
      {data.education.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 className="uppercase leading-none" style={{...headingStyles, marginBottom: '2pt'}}>Education and Training</h2>
          <hr style={{...dividerStyles, marginBottom: theme.spacing.dividerMarginBottom}} />
          {data.education.map((edu) => (
            <div key={edu.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between">
                <span className="font-bold" style={{ color: theme.colors.headingColor }}>{edu.degree}</span>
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

      {/* Language */}
      {data.languages.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 className="uppercase leading-none" style={{...headingStyles, marginBottom: '2pt'}}>Language Proficiency</h2>
          <hr style={{...dividerStyles, marginBottom: theme.spacing.dividerMarginBottom}} />
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}}>
            {data.languages.map((lang, idx) => (
              <span key={lang.id}>
                <strong>{lang.name}</strong> ({lang.fluency}){idx < data.languages.length - 1 ? ', ' : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Extracurricular */}
      {data.extracurricular.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 className="uppercase leading-none" style={{...headingStyles, marginBottom: '2pt'}}>Extra-Curricular Activities</h2>
          <hr style={{...dividerStyles, marginBottom: theme.spacing.dividerMarginBottom}} />
          {data.extracurricular.map((activity) => (
            <div key={activity.id} style={{...bodyStyles, marginBottom: '4pt', lineHeight: theme.typography.lineHeight}}>
              <span className="font-bold" style={{ color: theme.colors.headingColor }}>{activity.role}</span> at {activity.organization}
            </div>
          ))}
        </div>
      )}

      {/* Personal Information */}
      <div className="mb-[12pt]">
        <h2 style={headingStyles} className="uppercase leading-none mb-1">Personal Information</h2>
        <hr style={dividerStyles} className="mb-[8pt] border-t" />
        <div style={bodyStyles} className="leading-[1.4] grid grid-cols-[140px_1fr] gap-x-2">
          {data.personalInfo.fatherName && (
             <><div>Father&apos;s Name</div><div>: {data.personalInfo.fatherName}</div></>
          )}
          {data.personalInfo.motherName && (
             <><div>Mother&apos;s Name</div><div>: {data.personalInfo.motherName}</div></>
          )}
          {data.personalInfo.dateOfBirth && (
             <><div>Date of Birth</div><div>: {data.personalInfo.dateOfBirth}</div></>
          )}
          {data.personalInfo.gender && (
             <><div>Gender</div><div>: {data.personalInfo.gender}</div></>
          )}
          {data.personalInfo.maritalStatus && (
             <><div>Marital Status</div><div>: {data.personalInfo.maritalStatus}</div></>
          )}
          {data.personalInfo.nationality && (
             <><div>Nationality</div><div>: {data.personalInfo.nationality}</div></>
          )}
          {data.personalInfo.religion && (
             <><div>Religion</div><div>: {data.personalInfo.religion}</div></>
          )}
          {data.personalInfo.permanentAddress && (
             <><div>Permanent Address</div><div>: {data.personalInfo.permanentAddress}</div></>
          )}
        </div>
      </div>

      {/* Certifications */}
      {data.certifications.length > 0 && (
        <div className="mb-[12pt]">
          <h2 style={headingStyles} className="uppercase leading-none mb-1">Additional Information</h2>
          <hr style={dividerStyles} className="mb-[8pt] border-t" />
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            <li className="pl-1">
              <strong>Certifications: </strong>
              {data.certifications.map(c => c.name).join(', ')}
            </li>
          </ul>
        </div>
      )}

    </div>
  );
};


