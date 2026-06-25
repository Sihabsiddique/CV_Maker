import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { CVData, AppearanceSettings } from '@/types/cv.types';

interface PDFProps {
  data: CVData;
  settings: AppearanceSettings;
}

export const PolicyResearchPDF: React.FC<PDFProps> = ({ data, settings }) => {
  const textVal = Math.round(180 * (1 - settings.textDarkness / 100));
  const textColor = `rgb(${textVal},${textVal},${textVal})`;
  const headingColor = settings.textDarkness === 100 ? '#000000' : textColor;

  const styles = StyleSheet.create({
    page: {
      padding: '25.4mm',
      fontFamily: 'Helvetica',
      fontSize: settings.bodyTextSize,
      color: textColor,
      lineHeight: 1.5,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 20,
    },
    headerText: {
      flex: 1,
    },
    name: {
      fontSize: settings.candidateNameSize,
      fontFamily: 'Helvetica-Bold',
      color: headingColor,
      marginBottom: 4,
    },
    contact: {
      fontSize: settings.contactInfoSize,
      color: textColor,
    },
    photo: {
      width: 100,
      height: 100,
      objectFit: 'cover',
      marginLeft: 20,
    },
    // ... rest of existing styles
    section: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: settings.sectionHeadingSize,
      fontFamily: 'Helvetica-Bold',
      textTransform: 'uppercase',
      color: headingColor,
      borderBottomWidth: settings.borderThickness,
      borderBottomColor: settings.borderColor,
      paddingBottom: 4,
      marginBottom: 8,
    },
    summary: {
      fontSize: settings.bodyTextSize,
      textAlign: 'justify',
      color: textColor,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    bold: {
      fontFamily: 'Helvetica-Bold',
    },
    italic: {
      fontFamily: 'Helvetica-Oblique',
    },
    bulletItem: {
      flexDirection: 'row',
      marginBottom: 2,
      paddingLeft: 18,
    },
    bulletPoint: {
      width: 10,
    },
    experienceBulletText: {
      flex: 1,
      fontSize: settings.experienceDescriptionSize,
      color: textColor,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    gridCol: {
      width: '50%',
      marginBottom: 2,
    }
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={[styles.name, { fontWeight: parseInt(settings.candidateNameWeight) }]}>
              {data.personalInfo.fullName || 'First Name Last Name'}
            </Text>
            <View style={styles.contact}>
              <Text>{data.personalInfo.address}</Text>
              <Text>{data.personalInfo.email} | {data.personalInfo.phone}</Text>
              {data.personalInfo.linkedin && <Text>{data.personalInfo.linkedin}</Text>}
            </View>
          </View>
          {data.profilePhoto && (
            /* eslint-disable-next-line jsx-a11y/alt-text */
            <Image src={data.profilePhoto.cropped} style={styles.photo} />
          )}
        </View>

        {/* Profile */}
        {data.summary && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Profile</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Education</Text>
            {data.education.map((edu) => (
              <View key={edu.id} style={{ marginBottom: 8 }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{edu.degree}</Text>
                  <Text style={styles.bold}>{edu.startDate} - {edu.endDate || 'Present'}</Text>
                </View>
                <Text style={styles.italic}>{edu.institution}</Text>
                {edu.gpa && <Text>{edu.gpa}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Research Experience */}
        {data.researchProjects && data.researchProjects.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Research Experience</Text>
            {data.researchProjects.map((proj) => (
              <View key={proj.id} style={{ marginBottom: 12 }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{proj.title}</Text>
                  <Text style={styles.bold}>{proj.year}</Text>
                </View>
                <Text style={[styles.italic, { marginBottom: 4 }]}>{proj.role}{proj.institution ? `, ${proj.institution}` : ''}</Text>
                <Text style={{ textAlign: 'justify' }}>{proj.description}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Publications */}
        {data.publications && data.publications.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Selected Publications</Text>
            {data.publications.map((pub, idx) => (
              <View key={pub.id} style={styles.bulletItem} wrap={false}>
                <Text style={styles.bulletPoint}>{idx + 1}.</Text>
                <Text style={{ flex: 1 }}>
                  {pub.authors ? `${pub.authors} ` : ''}
                  {pub.year ? `(${pub.year}). ` : ''}
                  <Text style={styles.bold}>&quot;{pub.title}&quot;</Text>
                  {pub.journal ? ` In ${pub.journal}.` : ''}
                  {pub.link ? ` ${pub.link}` : ''}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Professional Experience */}
        {data.experience.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Professional Experience</Text>
            {data.experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: 12 }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{exp.jobTitle}</Text>
                  <Text style={styles.bold}>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</Text>
                </View>
                <Text style={[styles.italic, { marginBottom: 4 }]}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</Text>
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <View>
                    {exp.responsibilities.map((resp, idx) => (
                      <View key={`r-${idx}`} style={styles.bulletItem}>
                        <Text style={styles.bulletPoint}>•</Text>
                        <Text style={styles.experienceBulletText}>{resp}</Text>
                      </View>
                    ))}
                    {exp.achievements.map((ach, idx) => (
                      <View key={`a-${idx}`} style={styles.bulletItem}>
                        <Text style={styles.bulletPoint}>•</Text>
                        <Text style={styles.experienceBulletText}>{ach}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Awards & Honors */}
        {data.awards && data.awards.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Awards & Honors</Text>
            {data.awards.map((award) => (
              <View key={award.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={{ flex: 1 }}>
                  <Text style={styles.bold}>{award.name}</Text>, {award.issuer} {award.year ? `(${award.year})` : ''}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Core Competencies */}
        {data.skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Core Competencies</Text>
            <View style={styles.grid}>
              {data.skills.map((skill) => (
                <View key={skill.id} style={styles.gridCol}>
                  <Text><Text style={styles.bold}>{skill.category}: </Text>{skill.skills}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Languages */}
        {data.languages.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Languages</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {data.languages.map((lang, idx) => (
                <Text key={lang.id}>
                  <Text style={styles.bold}>{lang.name}</Text> ({lang.fluency}){idx < data.languages.length - 1 ? ' • ' : ''}
                </Text>
              ))}
            </View>
          </View>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Certifications</Text>
            {data.certifications.map((cert) => (
              <View key={cert.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={{ flex: 1 }}>{cert.name}</Text>
              </View>
            ))}
          </View>
        )}

        {/* References */}
        {data.references && data.references.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>References</Text>
            <View style={styles.grid}>
              {data.references.map((ref) => (
                <View key={ref.id} style={styles.gridCol}>
                  <Text style={styles.bold}>{ref.name}</Text>
                  <Text>{ref.position}{ref.company ? `, ${ref.company}` : ''}</Text>
                  <Text>{ref.contact}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

      </Page>
    </Document>
  );
};
