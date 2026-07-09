import React from 'react';
import type { ResumeTemplateProps } from '@/types/template.types';
import Image from 'next/image';
import { getResumeTheme } from '@/styles/resumeTheme';

export function PolicyResearchTemplate({ data, appearanceSettings }: ResumeTemplateProps) {
  const theme = getResumeTheme(appearanceSettings, 'policy-research');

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
    borderBottomWidth: theme.borders.thickness,
    borderBottomStyle: 'solid',
    borderBottomColor: theme.colors.borderColor,
    paddingBottom: '4px',
    marginBottom: '8px',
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
      
      {/* Header section (Left-aligned or center based on preference, using left-aligned for research academic style) */}
      <div className="flex flex-col-reverse sm:flex-row justify-between items-start gap-6" style={{ marginBottom: theme.spacing.headerMarginBottom }}>
        <div>
          <h1 className="leading-tight" style={{...nameStyles, marginBottom: '4pt'}}>
            {data.personalInfo.fullName || 'First Name Last Name'}
          </h1>
          <div style={{...contactStyles, lineHeight: theme.typography.lineHeight}}>
            <div>{data.personalInfo.address}</div>
            <div>{data.personalInfo.email} | {data.personalInfo.phone}</div>
            {data.personalInfo.linkedin && <div>{data.personalInfo.linkedin}</div>}
          </div>
        </div>
        
        {/* Profile Photo */}
        <div className="shrink-0 relative">
          {data.profilePhoto ? (
            <Image 
              src={data.profilePhoto.cropped} 
              alt="Profile" 
              width={100}
              height={100}
              className="w-[100px] h-[100px] object-cover"
              style={{ width: '100px', height: '100px', objectFit: 'cover' }}
              unoptimized
            />
          ) : (
            <div 
              className="w-[100px] h-[100px] border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs bg-gray-50 print:hidden"
              style={{ width: '100px', height: '100px' }}
            >
              Photo
            </div>
          )}
        </div>
      </div>

      {/* Profile */}
      {data.summary && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Profile</h2>
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}} className="text-justify">
            <p>{data.summary}</p>
          </div>
        </div>
      )}

      {/* Education (Academic priority) */}
      {data.education.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Education</h2>
          {data.education.map((edu) => (
            <div key={edu.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between font-bold" style={{ color: theme.colors.headingColor }}>
                <span>{edu.degree}</span>
                <span>{edu.startDate} - {edu.endDate || 'Present'}</span>
              </div>
              <div className="italic" style={{ opacity: 0.9 }}>{edu.institution}</div>
              {edu.gpa && <div>{edu.gpa}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Research Projects */}
      {data.researchProjects && data.researchProjects.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Research Experience</h2>
          {data.researchProjects.map((proj) => (
            <div key={proj.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between font-bold" style={{ color: theme.colors.headingColor }}>
                <span>{proj.title}</span>
                <span>{proj.year}</span>
              </div>
              <div className="italic mb-[4pt]" style={{ opacity: 0.9 }}>{proj.role}{proj.institution ? `, ${proj.institution}` : ''}</div>
              <div className="text-justify">{proj.description}</div>
            </div>
          ))}
        </div>
      )}

      {/* Publications */}
      {data.publications && data.publications.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Selected Publications</h2>
          <ul style={{...bodyStyles, marginLeft: theme.spacing.bulletPaddingLeft, lineHeight: theme.typography.lineHeight}} className="list-decimal">
            {data.publications.map((pub) => (
              <li key={pub.id} style={{ paddingLeft: '4pt', marginBottom: '4pt' }}>
                {pub.authors ? `${pub.authors} ` : ''}
                {pub.year ? `(${pub.year}). ` : ''}
                <strong style={{ color: theme.colors.headingColor }}>&quot;{pub.title}&quot;</strong>
                {pub.journal ? ` In ${pub.journal}.` : ''}
                {pub.link ? ` ${pub.link}` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Professional Experience */}
      {data.experience.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Professional Experience</h2>
          {data.experience.map((exp) => (
            <div key={exp.id} style={{...bodyStyles, marginBottom: theme.spacing.itemBlockMarginBottom, lineHeight: theme.typography.lineHeight}}>
              <div className="flex justify-between font-bold" style={{ color: theme.colors.headingColor }}>
                <span>{exp.jobTitle}</span>
                <span>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
              </div>
              <div className="italic mb-[4pt]" style={{ opacity: 0.9 }}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</div>
              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <ul style={{...experienceStyles, marginLeft: theme.spacing.bulletPaddingLeft}} className="list-disc">
                  {exp.responsibilities.map((resp, idx) => (
                    <li key={`r-${idx}`} style={{ paddingLeft: '4pt', marginBottom: '2pt' }}>{resp}</li>
                  ))}
                  {exp.achievements.map((ach, idx) => (
                    <li key={`a-${idx}`} style={{ paddingLeft: '4pt', marginBottom: '2pt' }}>{ach}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Awards & Honors */}
      {data.awards && data.awards.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Awards & Honors</h2>
          <ul style={{...bodyStyles, marginLeft: theme.spacing.bulletPaddingLeft, lineHeight: theme.typography.lineHeight}} className="list-disc">
            {data.awards.map((award) => (
              <li key={award.id} style={{ paddingLeft: '4pt', marginBottom: '2pt' }}>
                <strong style={{ color: theme.colors.headingColor }}>{award.name}</strong>, {award.issuer} {award.year ? `(${award.year})` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Core Competencies & Skills */}
      {data.skills.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Core Competencies</h2>
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}} className="grid grid-cols-2 gap-x-4 gap-y-2">
            {data.skills.map((skill) => (
              <div key={skill.id}>
                <strong style={{ color: theme.colors.headingColor }}>{skill.category}:</strong> {skill.skills}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Languages */}
      {data.languages.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Languages</h2>
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}}>
            {data.languages.map((lang, idx) => (
              <span key={lang.id}>
                <strong style={{ color: theme.colors.headingColor }}>{lang.name}</strong> ({lang.fluency}){idx < data.languages.length - 1 ? ' • ' : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {data.certifications.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">Certifications</h2>
          <ul style={{...bodyStyles, marginLeft: theme.spacing.bulletPaddingLeft, lineHeight: theme.typography.lineHeight}} className="list-disc">
            {data.certifications.map((cert) => (
              <li key={cert.id} style={{ paddingLeft: '4pt', marginBottom: '2pt' }}>{cert.name}</li>
            ))}
          </ul>
        </div>
      )}

      {/* References */}
      {data.references && data.references.length > 0 && (
        <div style={{ marginBottom: theme.spacing.sectionMarginBottom }}>
          <h2 style={{...headingStyles, marginBottom: theme.spacing.dividerMarginBottom}} className="uppercase leading-none">References</h2>
          <div style={{...bodyStyles, lineHeight: theme.typography.lineHeight}} className="grid grid-cols-2 gap-4">
            {data.references.map((ref) => (
              <div key={ref.id}>
                <div className="font-bold" style={{ color: theme.colors.headingColor }}>{ref.name}</div>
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

