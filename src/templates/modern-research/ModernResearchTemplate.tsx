import React from 'react';
import Image from 'next/image';
import { Phone, Mail, Link, MapPin } from 'lucide-react';
import type { ResumeTemplateProps } from '@/types/template.types';
import {
  MODERN_RESEARCH_MUTED,
  MODERN_RESEARCH_PHOTO_SIZE,
  getCoreSkills,
  getModernResearchStyles,
  getProfessionalHeadline,
  getTechnicalSkills,
  normalizeLinkedIn,
} from './styles';

interface ContactItem {
  icon: React.ReactNode;
  value: string;
}

function SectionTitle({ title, styles }: { title: string; styles: React.CSSProperties }) {
  return <h2 style={styles}>{title}</h2>;
}

function ContactRow({ items, textStyle }: { items: ContactItem[]; textStyle: React.CSSProperties }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2 mt-2 max-w-[520px]">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2 min-w-0">
          <span className="shrink-0 flex items-center justify-center" aria-hidden="true" style={{ color: textStyle.color }}>
            {item.icon}
          </span>
          <span className="truncate" style={textStyle}>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <ul className="list-disc pl-4">
      {items.map((item, index) => (
        <li key={`${item}-${index}`}>{item}</li>
      ))}
    </ul>
  );
}

export function ModernResearchTemplate({ data, appearanceSettings }: ResumeTemplateProps) {
  const styles = getModernResearchStyles(appearanceSettings);
  const headline = getProfessionalHeadline(data);
  const coreSkills = getCoreSkills(data);
  const technicalSkills = getTechnicalSkills(data);
  const contactItems: ContactItem[] = [
    { icon: <Phone size={16} strokeWidth={2.5} />, value: data.personalInfo.phone },
    { icon: <Mail size={16} strokeWidth={2.5} />, value: data.personalInfo.email },
    { icon: <Link size={16} strokeWidth={2.5} />, value: normalizeLinkedIn(data.personalInfo.linkedin) },
    { icon: <MapPin size={16} strokeWidth={2.5} />, value: data.personalInfo.address },
  ].filter((item) => item.value.length > 0);

  return (
    <article
      className="w-[210mm] min-h-[297mm] bg-white box-border shadow-lg mx-auto print:shadow-none print:w-auto print:min-h-auto relative"
      style={styles.page}
    >
      <header className="flex items-start justify-between gap-8">
        <div className="min-w-0 flex-1">
          <h1 style={styles.name}>{data.personalInfo.fullName || 'First Name Last Name'}</h1>
          <p className="mt-1" style={styles.headline}>{headline}</p>
          <ContactRow items={contactItems} textStyle={styles.contactText} />
        </div>
        {data.profilePhoto ? (
          <Image
            src={data.profilePhoto.cropped}
            alt="Profile"
            width={MODERN_RESEARCH_PHOTO_SIZE}
            height={MODERN_RESEARCH_PHOTO_SIZE}
            className="shrink-0 rounded-[5px] object-cover"
            style={{ width: MODERN_RESEARCH_PHOTO_SIZE, height: MODERN_RESEARCH_PHOTO_SIZE }}
            unoptimized
          />
        ) : null}
      </header>

      {data.summary && (
        <section className="mt-4">
          <p className="text-justify" style={styles.body}>{data.summary}</p>
        </section>
      )}

      {coreSkills.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Core Competencies" styles={styles.sectionTitle} />
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-1" style={styles.body}>
            {coreSkills.map((skill, index) => (
              <div key={`${skill}-${index}`} className="leading-tight flex gap-1.5">
                <span aria-hidden="true">•</span>
                <span>{skill}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {technicalSkills.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Technical Skills" styles={styles.sectionTitle} />
          <p className="mt-3 leading-snug" style={styles.body}>
            {technicalSkills.map((skill, index) => (
              <React.Fragment key={`${skill}-${index}`}>
                {index > 0 ? ' • ' : ''}{skill}
              </React.Fragment>
            ))}
          </p>
        </section>
      )}

      {data.experience.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Work Experience" styles={styles.sectionTitle} />
          <div className="mt-2 space-y-5">
            {data.experience.map((experience) => (
              <article key={experience.id} style={styles.body}>
                <div className="grid grid-cols-[1fr_auto] gap-8">
                  <div>
                    <h3 className="font-extrabold leading-tight">{experience.jobTitle}</h3>
                    {experience.company && <p className="font-extrabold leading-tight mt-1">{experience.company}</p>}
                  </div>
                  <div className="text-right leading-tight">
                    <p style={{ color: MODERN_RESEARCH_MUTED }}>{experience.startDate} - {experience.isCurrent ? 'Present' : experience.endDate}</p>
                    {experience.location && <p className="font-extrabold mt-1">{experience.location}</p>}
                  </div>
                </div>

                {experience.achievements.length > 0 && (
                  <div className="mt-2">
                    <p style={styles.label}>Achievements:</p>
                    <div style={styles.bracketBox}>
                      <BulletList items={experience.achievements} />
                    </div>
                  </div>
                )}

                {experience.responsibilities.length > 0 && (
                  <div className="mt-2">
                    <p style={styles.label}>Duties and Responsibilities:</p>
                    <div style={styles.bracketBox}>
                      <BulletList items={experience.responsibilities} />
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Educational Qualifications" styles={styles.sectionTitle} />
          <div className="mt-3 space-y-1" style={styles.body}>
            {data.education.map((education) => (
              <p key={education.id}>
                <strong>{education.degree}{education.endDate ? ` - ${education.endDate}` : ''}</strong>
                {education.institution ? ` | ${education.institution}` : ''}
                {education.gpa ? ` | ${education.gpa}` : ''}
              </p>
            ))}
          </div>
        </section>
      )}

      {(data.training.length > 0 || data.certifications.length > 0) && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Training and Certifications" styles={styles.sectionTitle} />
          <div className="mt-3 space-y-1" style={styles.body}>
            {data.training.map((training) => (
              <p key={training.id}>
                <strong>{training.name}{training.year ? ` - ${training.year}` : ''}</strong>
                {training.institution ? ` | ${training.institution}` : ''}
              </p>
            ))}
            {data.certifications.map((certification) => (
              <p key={certification.id}><strong>{certification.name}</strong></p>
            ))}
          </div>
        </section>
      )}

      {data.languages.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Languages" styles={styles.sectionTitle} />
          <p className="mt-3" style={styles.body}>
            {data.languages.map((language, index) => (
              <React.Fragment key={language.id}>
                {index > 0 ? ' • ' : ''}<strong>{language.name}</strong> ({language.fluency})
              </React.Fragment>
            ))}
          </p>
        </section>
      )}

      {data.publications.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Publications" styles={styles.sectionTitle} />
          <ol className="mt-3 list-decimal pl-5" style={styles.body}>
            {data.publications.map((publication) => (
              <li key={publication.id}>
                {publication.authors ? `${publication.authors} ` : ''}
                {publication.year ? `(${publication.year}). ` : ''}
                <strong>{publication.title}</strong>
                {publication.journal ? ` | ${publication.journal}` : ''}
              </li>
            ))}
          </ol>
        </section>
      )}

      {data.researchProjects.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="Projects" styles={styles.sectionTitle} />
          <div className="mt-3 space-y-2" style={styles.body}>
            {data.researchProjects.map((project) => (
              <article key={project.id}>
                <p><strong>{project.title}</strong>{project.year ? ` - ${project.year}` : ''}{project.institution ? ` | ${project.institution}` : ''}</p>
                {project.description && <p className="text-justify">{project.description}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {data.references.length > 0 && (
        <section style={styles.sectionWrap}>
          <SectionTitle title="References" styles={styles.sectionTitle} />
          <p className="mt-3" style={styles.body}>
            {data.references.map((reference, index) => (
              <React.Fragment key={reference.id}>
                {index > 0 ? ' | ' : ''}<strong>{reference.name}</strong>{reference.position ? `, ${reference.position}` : ''}{reference.company ? `, ${reference.company}` : ''}{reference.contact ? ` (${reference.contact})` : ''}
              </React.Fragment>
            ))}
          </p>
        </section>
      )}
    </article>
  );
}
