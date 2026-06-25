import React from 'react';
import { CVData } from '@/types/cv.types';
import { useCVStore } from '@/store/cvStore';

interface TemplateProps {
  data: CVData;
}

export const ExecutiveResumeTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { appearanceSettings } = useCVStore();

  const textColor = appearanceSettings.bodyColor || '#000000';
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
    marginLeft: 'auto',
    marginRight: 'auto',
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
      <div className="text-center mb-[18pt]">
        <h1 style={nameStyles} className="mb-[4pt] leading-none">
          {data.personalInfo.fullName || 'First Name Last Name'}
        </h1>
        <hr style={dividerStyles} className="mt-[8pt] mb-[8pt] border-t" />
        <div style={contactStyles} className="leading-tight">
          <p className="mb-[2pt]">
            {data.personalInfo.address || 'Address'} | {data.personalInfo.email || 'email@example.com'}
          </p>
          <p>
            {data.personalInfo.linkedin || 'LinkedIn'} | Contact: {data.personalInfo.phone || 'Phone'}
          </p>
        </div>
        <hr style={dividerStyles} className="mt-[8pt] border-t" />
      </div>

      {/* Summary */}
      {data.summary && (
        <div style={bodyStyles} className="mb-[12pt] text-justify leading-[1.4]">
          <p>{data.summary}</p>
        </div>
      )}

      {/* Skills */}
      {data.skills.length > 0 && (
        <div className="mb-[12pt]">
          <h2 style={headingStyles} className="uppercase leading-none mb-1">Skills</h2>
          <hr style={dividerStyles} className="mb-[8pt] border-t" />
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            {data.skills.map((skill) => (
              <li key={skill.id} className="pl-1">
                <strong>{skill.category}:</strong> {skill.skills}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Work Experience */}
      {data.experience.length > 0 && (
        <div className="mb-[12pt]">
          <h2 style={headingStyles} className="uppercase leading-none mb-1">Work Experience</h2>
          <hr style={dividerStyles} className="mb-[8pt] border-t" />
          {data.experience.map((exp) => (
            <div key={exp.id} style={bodyStyles} className="mb-[12pt] leading-[1.4]">
              <div className="flex justify-between">
                <span className="font-bold" style={{ color: headingColor }}>{exp.jobTitle}</span>
                <span>{exp.location}{exp.location ? '. ' : ''}{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</span>
              </div>
              {exp.company && <div className="mb-[4pt]">{exp.company}</div>}
              {exp.responsibilities && exp.responsibilities.length > 0 && (
                <div style={experienceStyles} className="mb-[4pt] text-justify">{exp.responsibilities.join(' ')}</div>
              )}
              {exp.achievements.length > 0 && (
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

      {/* Education */}
      {data.education.length > 0 && (
        <div className="mb-[12pt]">
          <h2 style={headingStyles} className="uppercase leading-none mb-1">Education and Training</h2>
          <hr style={dividerStyles} className="mb-[8pt] border-t" />
          {data.education.map((edu) => (
            <div key={edu.id} style={bodyStyles} className="mb-[8pt] leading-[1.4]">
              <div className="flex justify-between">
                <span className="font-bold" style={{ color: headingColor }}>{edu.degree}</span>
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
        <div className="mb-[12pt]">
          <h2 style={headingStyles} className="uppercase leading-none mb-1">Language Proficiency</h2>
          <hr style={dividerStyles} className="mb-[8pt] border-t" />
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            {data.languages.map((lang) => (
              <li key={lang.id} className="pl-1">
                <strong>{lang.name}:</strong> {lang.fluency}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Extracurricular */}
      {data.extracurricular.length > 0 && (
        <div className="mb-[12pt]">
          <h2 style={headingStyles} className="uppercase leading-none mb-1">Extracurricular Activities:</h2>
          <hr style={dividerStyles} className="mb-[8pt] border-t" />
          <ul style={bodyStyles} className="list-disc ml-[18pt] leading-[1.4]">
            {data.extracurricular.map((item) => (
              <li key={item.id} className="pl-1">
                <strong>{item.role},</strong> {item.organization}
              </li>
            ))}
          </ul>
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
