import React from 'react';
import type { ResumeTemplateProps } from '@/types/template.types';
import { governmentLabelColumnWidth } from './styles';
import { getResumeTheme } from '@/styles/resumeTheme';

export function GovernmentTemplate({ data, appearanceSettings }: ResumeTemplateProps) {
  const theme = getResumeTheme(appearanceSettings, 'government');

  const baseStyle: React.CSSProperties = {
    fontFamily: theme.typography.fontFamily,
    color: theme.colors.bodyColor,
    fontSize: theme.typography.bodyTextSize,
    lineHeight: theme.typography.lineHeight,
  };

  const headingStyle: React.CSSProperties = {
    fontFamily: theme.typography.fontFamilyBold,
    color: theme.colors.headingColor,
    fontSize: theme.typography.sectionHeadingSize,
    borderBottom: `${theme.borders.thickness} solid ${theme.colors.borderColor}`,
    paddingBottom: '4px',
    marginBottom: '8px',
    textTransform: 'uppercase',
  };

  const containerStyle: React.CSSProperties = {
    fontFamily: theme.typography.fontFamily,
    paddingTop: theme.page.paddingTop,
    paddingBottom: theme.page.paddingBottom,
    paddingLeft: theme.page.paddingLeft,
    paddingRight: theme.page.paddingRight,
    width: theme.page.width,
    minHeight: theme.page.height,
  };

  const personalRows: Array<[string, string | undefined]> = [
    ['Father\'s Name', data.personalInfo.fatherName],
    ['Mother\'s Name', data.personalInfo.motherName],
    ['Date of Birth', data.personalInfo.dateOfBirth],
    ['Gender', data.personalInfo.gender],
    ['Marital Status', data.personalInfo.maritalStatus],
    ['Nationality', data.personalInfo.nationality],
    ['Religion', data.personalInfo.religion],
    ['Permanent Address', data.personalInfo.permanentAddress],
  ];

  return (
    <div className="bg-white box-border shadow-lg mx-auto print:shadow-none print:w-auto print:min-h-auto relative" style={containerStyle}>
      <header className="text-center" style={{ marginBottom: theme.spacing.headerMarginBottom }}>
        <h1
          className="leading-tight uppercase tracking-normal"
          style={{ fontFamily: theme.typography.fontFamilyBold, color: theme.colors.nameColor, fontSize: theme.typography.candidateNameSize, marginBottom: '6pt' }}
        >
          {data.personalInfo.fullName || 'First Name Last Name'}
        </h1>
        <div style={{ height: theme.borders.thickness, backgroundColor: theme.colors.borderColor, marginBottom: '8pt' }} />
        <address className="not-italic leading-relaxed" style={{ ...baseStyle, fontSize: theme.typography.contactInfoSize }}>
          <div>{data.personalInfo.address || 'Address'}</div>
          <div>{data.personalInfo.email || 'email@example.com'} | {data.personalInfo.phone || 'Phone'}</div>
          {data.personalInfo.linkedin && <div>{data.personalInfo.linkedin}</div>}
        </address>
      </header>

      {data.summary && (
        <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyle}>Career Objective</h2>
          <p className="text-justify" style={baseStyle}>{data.summary}</p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyle}>Employment History</h2>
          {data.experience.map((experience) => (
            <article key={experience.id} style={{...baseStyle, marginBottom: theme.spacing.itemBlockMarginBottom}}>
              <div className="flex justify-between gap-4 font-bold" style={{ color: theme.colors.headingColor }}>
                <span>{experience.jobTitle}</span>
                <span>{experience.startDate} - {experience.isCurrent ? 'Present' : experience.endDate}</span>
              </div>
              <div className="flex justify-between gap-4 italic mb-[4pt]">
                <span>{experience.company}</span>
                <span>{experience.location}</span>
              </div>
              {experience.responsibilities.length > 0 && <p className="text-justify mb-[4pt]">{experience.responsibilities.join(' ')}</p>}
              {experience.achievements.length > 0 && (
                <ul className="list-disc" style={{ marginLeft: theme.spacing.bulletPaddingLeft }}>
                  {experience.achievements.map((achievement, index) => <li key={index} style={{ paddingLeft: '4pt', marginBottom: theme.spacing.bulletItemMarginBottom }}>{achievement}</li>)}
                </ul>
              )}
            </article>
          ))}
        </section>
      )}

      {data.education.length > 0 && (
        <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyle}>Academic Qualification</h2>
          {data.education.map((education) => (
            <div key={education.id} style={{...baseStyle, marginBottom: theme.spacing.itemBlockMarginBottom}}>
              <div className="flex justify-between gap-4 font-bold"><span>{education.degree}</span><span>{education.startDate} - {education.endDate || 'Present'}</span></div>
              <div className="flex justify-between gap-4"><span>{education.institution}</span>{education.gpa && <span>{education.gpa}</span>}</div>
            </div>
          ))}
        </section>
      )}

      {data.skills.length > 0 && (
        <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyle}>Skills</h2>
          <ul className="list-disc" style={{ ...baseStyle, marginLeft: theme.spacing.bulletPaddingLeft }}>
            {data.skills.map((skill) => <li key={skill.id} style={{ paddingLeft: '4pt', marginBottom: theme.spacing.bulletItemMarginBottom }}><strong>{skill.category}:</strong> {skill.skills}</li>)}
          </ul>
        </section>
      )}

      <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
        <h2 style={headingStyle}>Personal Information</h2>
        <div className="grid gap-y-1" style={{ ...baseStyle, gridTemplateColumns: `${governmentLabelColumnWidth} 1fr` }}>
          {personalRows.map(([label, value]) => value ? <React.Fragment key={label}><span>{label}</span><span>: {value}</span></React.Fragment> : null)}
        </div>
      </section>

      {data.certifications.length > 0 && (
        <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyle}>Certifications and Additional Information</h2>
          <p style={baseStyle}>{data.certifications.map((certification) => certification.name).join(', ')}</p>
        </section>
      )}

      {data.references.length > 0 && (
        <section style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={headingStyle}>References</h2>
          <div className="grid grid-cols-2 gap-4" style={baseStyle}>
            {data.references.map((reference) => (
              <div key={reference.id}>
                <div className="font-bold">{reference.name}</div>
                <div>{reference.position}{reference.company ? `, ${reference.company}` : ''}</div>
                <div>{reference.contact}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
