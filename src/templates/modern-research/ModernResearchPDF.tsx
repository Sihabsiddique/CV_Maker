import { Document as PDFDocument, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import {
  Document,
  Paragraph,
  TextRun,
  BorderStyle,
  AlignmentType,
  WidthType,
  Table,
  TableRow,
  TableCell,
  ImageRun,
} from 'docx';
import type { AppearanceSettings, ResumeData } from '@/types/cv.types';
import type { ResumeTemplateProps } from '@/types/template.types';
import {
  MODERN_RESEARCH_BLUE,
  MODERN_RESEARCH_LINE,
  MODERN_RESEARCH_MUTED,
  MODERN_RESEARCH_PHOTO_SIZE,
  getCoreSkills,
  getProfessionalHeadline,
  getTechnicalSkills,
  normalizeLinkedIn,
} from './styles';
import { getResumeTheme } from '@/styles/resumeTheme';

interface ModernResearchContactItem {
  icon: string;
  value: string;
}

function getContactItems(data: ResumeData): ModernResearchContactItem[] {
  return [
    { icon: 'C', value: data.personalInfo.phone },
    { icon: 'M', value: data.personalInfo.email },
    { icon: 'in', value: normalizeLinkedIn(data.personalInfo.linkedin) },
    { icon: 'P', value: data.personalInfo.address },
  ].filter((item) => item.value.length > 0);
}

function ModernResearchSectionTitle({ title, styles }: { title: string; styles: ReturnType<typeof StyleSheet.create> }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

export function ModernResearchPDF({ data, appearanceSettings }: ResumeTemplateProps) {
  const theme = getResumeTheme(appearanceSettings, 'modern-research');
  const coreSkills = getCoreSkills(data);
  const technicalSkills = getTechnicalSkills(data);
  const contactItems = getContactItems(data);

  const styles = StyleSheet.create({
    page: {
      paddingTop: theme.page.paddingTop,
      paddingBottom: theme.page.paddingBottom,
      paddingLeft: theme.page.paddingLeft,
      paddingRight: theme.page.paddingRight,
      fontFamily: theme.typography.fontFamily,
      fontSize: theme.typography.bodyTextSize,
      color: theme.colors.bodyColor,
      lineHeight: theme.typography.lineHeight,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 28,
    },
    headerText: {
      flex: 1,
    },
    name: {
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: theme.typography.candidateNameSize,
      color: theme.colors.nameColor,
      lineHeight: 1,
    },
    headline: {
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: theme.typography.contactInfoSize,
      color: theme.colors.bodyColor,
      marginTop: 4,
    },
    contactGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 8,
      maxWidth: 430,
    },
    contactItem: {
      width: '50%',
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 5,
    },
    contactIcon: {
      width: 14,
      height: 14,
      backgroundColor: MODERN_RESEARCH_BLUE,
      color: '#ffffff',
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: 7,
      textAlign: 'center',
      marginRight: 6,
      paddingTop: 2,
    },
    contactValue: {
      color: MODERN_RESEARCH_MUTED,
      fontSize: theme.typography.contactInfoSize,
    },
    photo: {
      width: MODERN_RESEARCH_PHOTO_SIZE,
      height: MODERN_RESEARCH_PHOTO_SIZE,
      objectFit: 'cover',
      borderRadius: 5,
    },
    summary: {
      marginTop: 14,
      textAlign: 'justify',
    },
    section: {
      marginTop: theme.spacing.sectionMarginBottom,
    },
    sectionTitle: {
      borderWidth: theme.borders.thickness,
      borderColor: theme.colors.borderColor || MODERN_RESEARCH_LINE,
      borderRadius: 4,
      color: theme.colors.headingColor,
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: theme.typography.sectionHeadingSize,
      paddingTop: 5,
      paddingBottom: 4,
      paddingLeft: 8,
      textTransform: 'uppercase',
    },
    skillGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 8,
    },
    skillItem: {
      width: '33.333%',
      marginBottom: 2,
      paddingRight: 12,
      flexDirection: 'row',
    },
    skillBullet: {
      width: 8,
    },
    skillText: {
      flex: 1,
    },
    inlineText: {
      marginTop: 8,
    },
    experienceEntry: {
      marginTop: 10,
    },
    experienceHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 20,
    },
    bold: {
      fontFamily: theme.typography.fontFamilyBold,
    },
    rightMeta: {
      textAlign: 'right',
    },
    date: {
      color: MODERN_RESEARCH_MUTED,
    },
    label: {
      color: MODERN_RESEARCH_BLUE,
      fontFamily: theme.typography.fontFamilyBold,
      fontSize: `${Math.max(appearanceSettings.bodyTextSize - 1, 10)}pt`,
      marginTop: 6,
    },
    bracketBox: {
      borderLeftWidth: '2pt',
      borderLeftColor: MODERN_RESEARCH_BLUE,
      borderRightWidth: '2pt',
      borderRightColor: MODERN_RESEARCH_BLUE,
      paddingLeft: '9pt',
      paddingRight: '9pt',
      marginTop: '3pt',
    },
    bulletRow: {
      flexDirection: 'row',
      marginBottom: 1,
    },
    bullet: {
      width: 8,
    },
    bulletText: {
      flex: 1,
    },
    educationRow: {
      marginTop: 4,
    },
    listBlock: {
      marginTop: 8,
    },
  });

  return (
    <PDFDocument>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.name}>{data.personalInfo.fullName || 'First Name Last Name'}</Text>
            <Text style={styles.headline}>{getProfessionalHeadline(data)}</Text>
            <View style={styles.contactGrid}>
              {contactItems.map((item) => (
                <View key={`${item.icon}-${item.value}`} style={styles.contactItem}>
                  <Text style={styles.contactIcon}>{item.icon}</Text>
                  <Text style={styles.contactValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>
          {data.profilePhoto ? (
            /* eslint-disable-next-line jsx-a11y/alt-text */
            <Image src={data.profilePhoto.cropped} style={styles.photo} />
          ) : null}
        </View>

        {data.summary && <Text style={styles.summary}>{data.summary}</Text>}

        {coreSkills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Core Competencies" styles={styles} />
            <View style={styles.skillGrid}>
              {coreSkills.map((skill, index) => (
                <View key={`${skill}-${index}`} style={styles.skillItem}>
                  <Text style={styles.skillBullet}>-</Text>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {technicalSkills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Technical Skills" styles={styles} />
            <Text style={styles.inlineText}>{technicalSkills.join(' • ')}</Text>
          </View>
        )}

        {data.experience.length > 0 && (
          <View style={styles.section}>
            <ModernResearchSectionTitle title="Work Experience" styles={styles} />
            {data.experience.map((experience) => (
              <View key={experience.id} style={styles.experienceEntry} wrap={false}>
                <View style={styles.experienceHead}>
                  <View>
                    <Text style={styles.bold}>{experience.jobTitle}</Text>
                    {experience.company && <Text style={styles.bold}>{experience.company}</Text>}
                  </View>
                  <View style={styles.rightMeta}>
                    <Text style={styles.date}>{experience.startDate} - {experience.isCurrent ? 'Present' : experience.endDate}</Text>
                    {experience.location && <Text style={styles.bold}>{experience.location}</Text>}
                  </View>
                </View>

                {experience.achievements.length > 0 && (
                  <View>
                    <Text style={styles.label}>Achievements:</Text>
                    <View style={styles.bracketBox}>
                      {experience.achievements.map((achievement, index) => (
                        <View key={index} style={styles.bulletRow}>
                          <Text style={styles.bullet}>-</Text>
                          <Text style={styles.bulletText}>{achievement}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {experience.responsibilities.length > 0 && (
                  <View>
                    <Text style={styles.label}>Duties and Responsibilities:</Text>
                    <View style={styles.bracketBox}>
                      {experience.responsibilities.map((responsibility, index) => (
                        <View key={index} style={styles.bulletRow}>
                          <Text style={styles.bullet}>-</Text>
                          <Text style={styles.bulletText}>{responsibility}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {data.education.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Educational Qualifications" styles={styles} />
            <View style={styles.listBlock}>
              {data.education.map((education) => (
                <Text key={education.id} style={styles.educationRow}>
                  <Text style={styles.bold}>{education.degree}{education.endDate ? ` - ${education.endDate}` : ''}</Text>
                  {education.institution ? ` | ${education.institution}` : ''}
                  {education.gpa ? ` | ${education.gpa}` : ''}
                </Text>
              ))}
            </View>
          </View>
        )}

        {(data.training.length > 0 || data.certifications.length > 0) && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Training and Certifications" styles={styles} />
            <View style={styles.listBlock}>
              {data.training.map((training) => (
                <Text key={training.id}>
                  <Text style={styles.bold}>{training.name}{training.year ? ` - ${training.year}` : ''}</Text>
                  {training.institution ? ` | ${training.institution}` : ''}
                </Text>
              ))}
              {data.certifications.map((certification) => (
                <Text key={certification.id} style={styles.bold}>{certification.name}</Text>
              ))}
            </View>
          </View>
        )}

        {data.languages.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Languages" styles={styles} />
            <Text style={styles.inlineText}>
              {data.languages.map((language) => `${language.name} (${language.fluency})`).join(' • ')}
            </Text>
          </View>
        )}

        {data.publications.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Publications" styles={styles} />
            <View style={styles.listBlock}>
              {data.publications.map((publication, index) => (
                <Text key={publication.id}>
                  {index + 1}. {publication.authors ? `${publication.authors} ` : ''}{publication.year ? `(${publication.year}). ` : ''}{publication.title}{publication.journal ? ` | ${publication.journal}` : ''}
                </Text>
              ))}
            </View>
          </View>
        )}

        {data.researchProjects.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="Projects" styles={styles} />
            <View style={styles.listBlock}>
              {data.researchProjects.map((project) => (
                <View key={project.id} style={{ marginBottom: 4 }}>
                  <Text style={styles.bold}>{project.title}{project.year ? ` - ${project.year}` : ''}{project.institution ? ` | ${project.institution}` : ''}</Text>
                  {project.description && <Text>{project.description}</Text>}
                </View>
              ))}
            </View>
          </View>
        )}

        {data.references.length > 0 && (
          <View style={styles.section} wrap={false}>
            <ModernResearchSectionTitle title="References" styles={styles} />
            <Text style={styles.inlineText}>
              {data.references.map((reference) => `${reference.name}${reference.position ? `, ${reference.position}` : ''}${reference.company ? `, ${reference.company}` : ''}${reference.contact ? ` (${reference.contact})` : ''}`).join(' | ')}
            </Text>
          </View>
        )}
      </Page>
    </PDFDocument>
  );
}

function base64ToUint8Array(base64Value: string): Uint8Array {
  const binaryString = atob(base64Value);
  const bytes = new Uint8Array(binaryString.length);
  for (let index = 0; index < binaryString.length; index += 1) {
    bytes[index] = binaryString.charCodeAt(index);
  }
  return bytes;
}

function createNoBorderCell(children: Paragraph[], widthPercent?: number): TableCell {
  return new TableCell({
    width: widthPercent ? { size: widthPercent, type: WidthType.PERCENTAGE } : undefined,
    children,
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
    },
  });
}

function createModernResearchDocxSectionTitle(title: string, font: string, sizeHeading: number): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text: title.toUpperCase(), bold: true, font, size: sizeHeading, color: '111111' })],
    border: {
      top: { style: BorderStyle.SINGLE, size: 8, color: MODERN_RESEARCH_LINE.replace('#', '') },
      bottom: { style: BorderStyle.SINGLE, size: 8, color: MODERN_RESEARCH_LINE.replace('#', '') },
      left: { style: BorderStyle.SINGLE, size: 8, color: MODERN_RESEARCH_LINE.replace('#', '') },
      right: { style: BorderStyle.SINGLE, size: 8, color: MODERN_RESEARCH_LINE.replace('#', '') },
    },
    spacing: { before: 180, after: 110 },
    indent: { left: 80 },
  });
}

function createBulletParagraph(text: string, font: string, size: number): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    children: [new TextRun({ text, font, size })],
    spacing: { after: 20 },
  });
}

export function generateModernResearchDocx(data: ResumeData, settings: AppearanceSettings): Document {
  const font = settings.fontFamily.split(',')[0].replace(/['"]/g, '').trim() || 'Arial';
  const sizeName = Math.round(settings.candidateNameSize * 1.5);
  const sizeHeadline = Math.round(settings.contactInfoSize * 1.5);
  const sizeHeading = Math.round(settings.sectionHeadingSize * 1.5);
  const sizeBody = Math.round(settings.bodyTextSize * 1.5);
  const children: Array<Paragraph | Table> = [];
  const contactItems = getContactItems(data);
  const headerParagraphs: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: data.personalInfo.fullName || 'First Name Last Name', bold: true, font, size: sizeName, color: '111111' })],
      spacing: { after: 35 },
    }),
    new Paragraph({
      children: [new TextRun({ text: getProfessionalHeadline(data), bold: true, font, size: sizeHeadline, color: '111111' })],
      spacing: { after: 70 },
    }),
  ];

  for (let index = 0; index < contactItems.length; index += 2) {
    const first = contactItems[index];
    const second = contactItems[index + 1];
    headerParagraphs.push(new Paragraph({
      children: [
        new TextRun({ text: `${first.icon} ${first.value}`, font, size: sizeHeadline, color: MODERN_RESEARCH_MUTED.replace('#', '') }),
        new TextRun({ text: second ? `     ${second.icon} ${second.value}` : '', font, size: sizeHeadline, color: MODERN_RESEARCH_MUTED.replace('#', '') }),
      ],
      spacing: { after: 35 },
    }));
  }

  const headerCells = [createNoBorderCell(headerParagraphs, data.profilePhoto ? 82 : 100)];

  if (data.profilePhoto) {
    try {
      const [metadata, base64Data] = data.profilePhoto.cropped.split(',');
      const imageType: 'png' | 'jpg' = metadata.includes('png') ? 'png' : 'jpg';
      headerCells.push(createNoBorderCell([
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new ImageRun({
            data: base64ToUint8Array(base64Data),
            type: imageType,
            transformation: { width: MODERN_RESEARCH_PHOTO_SIZE, height: MODERN_RESEARCH_PHOTO_SIZE },
          })],
        }),
      ], 18));
    } catch {
      headerCells.push(createNoBorderCell([new Paragraph('')], 18));
    }
  }

  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.NONE },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [new TableRow({ children: headerCells })],
  }));

  if (data.summary) {
    children.push(new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      children: [new TextRun({ text: data.summary, font, size: sizeBody })],
      spacing: { before: 120, after: 80 },
    }));
  }

  const coreSkills = getCoreSkills(data);
  if (coreSkills.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Core Competencies', font, sizeHeading));
    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.NONE },
        bottom: { style: BorderStyle.NONE },
        left: { style: BorderStyle.NONE },
        right: { style: BorderStyle.NONE },
        insideHorizontal: { style: BorderStyle.NONE },
        insideVertical: { style: BorderStyle.NONE },
      },
      rows: [
        new TableRow({
          children: [0, 1, 2].map((columnIndex) => createNoBorderCell(
            coreSkills
              .filter((_, skillIndex) => skillIndex % 3 === columnIndex)
              .map((skill) => createBulletParagraph(skill, font, sizeBody)),
            33,
          )),
        }),
      ],
    }));
  }

  const technicalSkills = getTechnicalSkills(data);
  if (technicalSkills.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Technical Skills', font, sizeHeading));
    children.push(new Paragraph({ children: [new TextRun({ text: technicalSkills.join(' • '), font, size: sizeBody })], spacing: { after: 70 } }));
  }

  if (data.experience.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Work Experience', font, sizeHeading));
    data.experience.forEach((experience) => {
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE },
          bottom: { style: BorderStyle.NONE },
          left: { style: BorderStyle.NONE },
          right: { style: BorderStyle.NONE },
          insideHorizontal: { style: BorderStyle.NONE },
          insideVertical: { style: BorderStyle.NONE },
        },
        rows: [
          new TableRow({
            children: [
              createNoBorderCell([
                new Paragraph({ children: [new TextRun({ text: experience.jobTitle, bold: true, font, size: sizeBody })] }),
                new Paragraph({ children: [new TextRun({ text: experience.company, bold: true, font, size: sizeBody })] }),
              ], 70),
              createNoBorderCell([
                new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `${experience.startDate} - ${experience.isCurrent ? 'Present' : experience.endDate}`, font, size: sizeBody, color: MODERN_RESEARCH_MUTED.replace('#', '') })] }),
                new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: experience.location, bold: true, font, size: sizeBody })] }),
              ], 30),
            ],
          }),
        ],
      }));

      if (experience.achievements.length > 0) {
        children.push(new Paragraph({ children: [new TextRun({ text: 'Achievements:', bold: true, font, size: sizeBody, color: MODERN_RESEARCH_BLUE.replace('#', '') })], spacing: { before: 70, after: 35 } }));
        experience.achievements.forEach((achievement) => children.push(createBulletParagraph(achievement, font, sizeBody)));
      }

      if (experience.responsibilities.length > 0) {
        children.push(new Paragraph({ children: [new TextRun({ text: 'Duties and Responsibilities:', bold: true, font, size: sizeBody, color: MODERN_RESEARCH_BLUE.replace('#', '') })], spacing: { before: 70, after: 35 } }));
        experience.responsibilities.forEach((responsibility) => children.push(createBulletParagraph(responsibility, font, sizeBody)));
      }
    });
  }

  if (data.education.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Educational Qualifications', font, sizeHeading));
    data.education.forEach((education) => children.push(new Paragraph({
      children: [
        new TextRun({ text: `${education.degree}${education.endDate ? ` - ${education.endDate}` : ''}`, bold: true, font, size: sizeBody }),
        new TextRun({ text: `${education.institution ? ` | ${education.institution}` : ''}${education.gpa ? ` | ${education.gpa}` : ''}`, font, size: sizeBody }),
      ],
      spacing: { after: 40 },
    })));
  }

  if (data.training.length > 0 || data.certifications.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Training and Certifications', font, sizeHeading));
    data.training.forEach((training) => children.push(new Paragraph({
      children: [
        new TextRun({ text: `${training.name}${training.year ? ` - ${training.year}` : ''}`, bold: true, font, size: sizeBody }),
        new TextRun({ text: training.institution ? ` | ${training.institution}` : '', font, size: sizeBody }),
      ],
      spacing: { after: 35 },
    })));
    data.certifications.forEach((certification) => children.push(new Paragraph({ children: [new TextRun({ text: certification.name, bold: true, font, size: sizeBody })], spacing: { after: 35 } })));
  }

  if (data.languages.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Languages', font, sizeHeading));
    children.push(new Paragraph({ children: [new TextRun({ text: data.languages.map((language) => `${language.name} (${language.fluency})`).join(' • '), font, size: sizeBody })] }));
  }

  if (data.publications.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Publications', font, sizeHeading));
    data.publications.forEach((publication, index) => children.push(new Paragraph({
      children: [new TextRun({ text: `${index + 1}. ${publication.authors ? `${publication.authors} ` : ''}${publication.year ? `(${publication.year}). ` : ''}${publication.title}${publication.journal ? ` | ${publication.journal}` : ''}`, font, size: sizeBody })],
      spacing: { after: 35 },
    })));
  }

  if (data.researchProjects.length > 0) {
    children.push(createModernResearchDocxSectionTitle('Projects', font, sizeHeading));
    data.researchProjects.forEach((project) => children.push(new Paragraph({
      children: [
        new TextRun({ text: `${project.title}${project.year ? ` - ${project.year}` : ''}${project.institution ? ` | ${project.institution}` : ''}`, bold: true, font, size: sizeBody }),
        new TextRun({ text: project.description ? ` ${project.description}` : '', font, size: sizeBody }),
      ],
      spacing: { after: 50 },
    })));
  }

  if (data.references.length > 0) {
    children.push(createModernResearchDocxSectionTitle('References', font, sizeHeading));
    children.push(new Paragraph({
      children: [new TextRun({ text: data.references.map((reference) => `${reference.name}${reference.position ? `, ${reference.position}` : ''}${reference.company ? `, ${reference.company}` : ''}${reference.contact ? ` (${reference.contact})` : ''}`).join(' | '), font, size: sizeBody })],
    }));
  }

  return new Document({
    sections: [{
      properties: {
        page: {
          margin: { top: 1020, bottom: 1020, left: 960, right: 960 },
        },
      },
      children,
    }],
  });
}
