import React from 'react';
import { CVData } from '@/types/cv.types';
import { useCVStore } from '@/store/cvStore';
import Image from 'next/image';

interface TemplateProps {
  data: CVData;
}

export const PolicyResearchTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { appearanceSettings } = useCVStore();

  const textColor = appearanceSettings.bodyColor || '#222222';
  const headingColor = appearanceSettings.headingColor || '#000000';
  const nameColor = appearanceSettings.nameColor || '#000000';

  const nameStyles: React.CSSProperties = {
    fontSize: `${appearanceSettings.candidateNameSize}px`,
    fontWeight: appearanceSettings.candidateNameWeight as React.CSSProperties['fontWeight'],
    color: nameColor,
    fontFamily: appearanceSettings.fontFamily,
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
    borderBottomWidth: `${appearanceSettings.borderThickness}px`,
    borderBottomColor: appearanceSettings.borderColor,
    paddingBottom: '4px',
    marginBottom: '8px',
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

  const containerStyles: React.CSSProperties = {
    fontFamily: appearanceSettings.fontFamily,
    paddingTop: `${appearanceSettings.marginTop || 25.4}mm`,
    paddingBottom: `${appearanceSettings.marginBottom || 25.4}mm`,
    paddingLeft: `${appearanceSettings.marginLeft || 25.4}mm`,
    paddingRight: `${appearanceSettings.marginRight || 25.4}mm`,
  };

  return (
    <div className="w-[210mm] min-h-[297mm] bg-white box-border shadow-lg mx-auto print:shadow-none print:w-auto print:min-h-auto print:p-0 relative" style={containerStyles}>
      
      {/* Header section (Left-aligned or center based on preference, using left-aligned for research academic style) */}
      <div className="mb-[20pt] flex flex-col-reverse sm:flex-row justify-between items-start gap-6">
        <div>
          <h1 style={nameStyles} className="mb-[4pt] leading-tight">
            {data.personalInfo.fullName || 'First Name Last Name'}
          </h1>
          <div style={contactStyles} className="leading-relaxed">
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
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Profile</h2>
          <div style={bodyStyles} className="text-justify leading-[1.5]">
            <p>{data.summary}</p>
          </div>
        </div>
      )}

      {/* Education (Academic priority) */}
      {data.education.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Education</h2>
          {data.education.map((edu) => (
            <div key={edu.id} style={bodyStyles} className="mb-[8pt] leading-[1.4]">
              <div className="flex justify-between font-bold">
                <span>{edu.degree}</span>
                <span>{edu.startDate} - {edu.endDate || 'Present'}</span>
              </div>
              <div className="italic">{edu.institution}</div>
              {edu.gpa && <div>{edu.gpa}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Research Projects */}
      {data.researchProjects && data.researchProjects.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Research Experience</h2>
          {data.researchProjects.map((proj) => (
            <div key={proj.id} style={bodyStyles} className="mb-[12pt] leading-[1.5]">
              <div className="flex justify-between font-bold">
                <span>{proj.title}</span>
                <span>{proj.year}</span>
              </div>
              <div className="italic mb-[4pt]">{proj.role}{proj.institution ? `, ${proj.institution}` : ''}</div>
              <div className="text-justify">{proj.description}</div>
            </div>
          ))}
        </div>
      )}

      {/* Publications */}
      {data.publications && data.publications.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Selected Publications</h2>
          <ul style={bodyStyles} className="list-decimal ml-[18pt] leading-[1.5]">
            {data.publications.map((pub) => (
              <li key={pub.id} className="pl-1 mb-[4pt]">
                {pub.authors ? `${pub.authors} ` : ''}
                {pub.year ? `(${pub.year}). ` : ''}
                <strong>&quot;{pub.title}&quot;</strong>
                {pub.journal ? ` In ${pub.journal}.` : ''}
                {pub.link ? ` ${pub.link}` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Professional Experience */}
      {data.experience.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Professional Experience</h2>
          {data.experience.map((exp) => (
            <div key={exp.id} style={bodyStyles} className="mb-[12pt] leading-[1.5]">
              <div className="flex justify-between font-bold">
                <span>{exp.jobTitle}</span>
                <span>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
              </div>
              <div className="italic mb-[4pt]">{exp.company}{exp.location ? `, ${exp.location}` : ''}</div>
              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <ul style={experienceStyles} className="list-disc ml-[18pt]">
                  {exp.responsibilities.map((resp, idx) => (
                    <li key={`r-${idx}`} className="pl-1 mb-[2pt]">{resp}</li>
                  ))}
                  {exp.achievements.map((ach, idx) => (
                    <li key={`a-${idx}`} className="pl-1 mb-[2pt]">{ach}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Awards & Honors */}
      {data.awards && data.awards.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Awards & Honors</h2>
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            {data.awards.map((award) => (
              <li key={award.id} className="pl-1 mb-[2pt]">
                <strong>{award.name}</strong>, {award.issuer} {award.year ? `(${award.year})` : ''}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Core Competencies & Skills */}
      {data.skills.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Core Competencies</h2>
          <div style={bodyStyles} className="grid grid-cols-2 gap-x-4 gap-y-2 leading-[1.4]">
            {data.skills.map((skill) => (
              <div key={skill.id}>
                <strong>{skill.category}:</strong> {skill.skills}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Languages */}
      {data.languages.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Languages</h2>
          <div style={bodyStyles} className="leading-[1.4]">
            {data.languages.map((lang, idx) => (
              <span key={lang.id}>
                <strong>{lang.name}</strong> ({lang.fluency}){idx < data.languages.length - 1 ? ' • ' : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {data.certifications.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">Certifications</h2>
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            {data.certifications.map((cert) => (
              <li key={cert.id} className="pl-1 mb-[2pt]">{cert.name}</li>
            ))}
          </ul>
        </div>
      )}

      {/* References */}
      {data.references && data.references.length > 0 && (
        <div className="mb-[16pt]">
          <h2 style={headingStyles} className="uppercase leading-none">References</h2>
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
