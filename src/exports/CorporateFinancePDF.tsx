import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { CVData, AppearanceSettings } from '@/types/cv.types';

interface PDFProps {
  data: CVData;
  settings: AppearanceSettings;
}

export const CorporateFinancePDF: React.FC<PDFProps> = ({ data, settings }) => {
  const textVal = Math.round(180 * (1 - settings.textDarkness / 100));
  const textColor = `rgb(${textVal},${textVal},${textVal})`;
  const headingColor = settings.textDarkness === 100 ? '#111827' : textColor;

  const styles = StyleSheet.create({
    page: {
      padding: '25.4mm',
      fontFamily: 'Helvetica',
      fontSize: settings.bodyTextSize,
      color: textColor,
      lineHeight: 1.5,
    },
    header: {
      textAlign: 'center',
      marginBottom: 20,
    },
    name: {
      fontSize: settings.candidateNameSize,
      fontFamily: 'Helvetica-Bold',
      color: headingColor,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 6,
    },
    contact: {
      fontSize: settings.contactInfoSize,
      color: textColor,
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    divider: {
      borderBottomWidth: settings.borderThickness,
      borderBottomColor: settings.borderColor,
      opacity: settings.borderOpacity / 100,
      width: `${settings.borderWidthPercent}%`,
      marginTop: 4,
      marginBottom: 8,
    },
    section: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: settings.sectionHeadingSize,
      fontFamily: 'Helvetica-Bold',
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      color: headingColor,
      marginBottom: 1,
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
      color: headingColor,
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
          <Text style={[styles.name, { fontWeight: parseInt(settings.candidateNameWeight) }]}>
            {data.personalInfo.fullName || 'First Name Last Name'}
          </Text>
          <View style={styles.contact}>
            <Text>{data.personalInfo.address} • </Text>
            <Text>{data.personalInfo.email} • </Text>
            <Text>{data.personalInfo.phone}</Text>
            {data.personalInfo.linkedin && <Text> • {data.personalInfo.linkedin}</Text>}
          </View>
        </View>

        {/* Profile */}
        {data.summary && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Professional Profile</Text>
            <View style={styles.divider} />
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {/* Core Competencies */}
        {data.skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Core Competencies</Text>
            <View style={styles.divider} />
            <View style={styles.grid}>
              {data.skills.map((skill) => (
                <View key={skill.id} style={styles.gridCol}>
                  <Text><Text style={styles.bold}>{skill.category}: </Text>{skill.skills}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Key Achievements */}
        {data.keyAchievements && data.keyAchievements.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Key Professional Achievements</Text>
            <View style={styles.divider} />
            {data.keyAchievements.map((ach) => (
              <View key={ach.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={{ flex: 1 }}>{ach.description}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Work Experience */}
        {data.experience.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Professional Experience</Text>
            <View style={styles.divider} />
            {data.experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: 12 }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{exp.jobTitle}</Text>
                  <Text style={styles.bold}>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</Text>
                </View>
                <View style={[styles.row, { marginBottom: 4 }]}>
                  <Text style={styles.italic}>{exp.company}</Text>
                  <Text style={styles.italic}>{exp.location}</Text>
                </View>
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <Text style={{ textAlign: 'justify', marginBottom: 4, fontSize: settings.experienceDescriptionSize }}>
                    {exp.responsibilities.join(' ')}
                  </Text>
                )}
                {exp.achievements && exp.achievements.length > 0 && exp.achievements.map((ach, idx) => (
                  <View key={idx} style={styles.bulletItem}>
                    <Text style={styles.bulletPoint}>•</Text>
                    <Text style={styles.experienceBulletText}>{ach}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Key Audit Engagements */}
        {data.auditEngagements && data.auditEngagements.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Key Audit & Financial Engagements</Text>
            <View style={styles.divider} />
            {data.auditEngagements.map((audit) => (
              <View key={audit.id} style={{ marginBottom: 8 }} wrap={false}>
                <Text style={styles.bold}>{audit.client} {audit.industry ? `(${audit.industry})` : ''}</Text>
                {audit.role && <Text style={styles.italic}>{audit.role}</Text>}
                {audit.description && <Text style={{ marginTop: 2 }}>{audit.description}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Education</Text>
            <View style={styles.divider} />
            {data.education.map((edu) => (
              <View key={edu.id} style={{ marginBottom: 8 }}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{edu.degree}</Text>
                  <Text style={styles.bold}>{edu.startDate} - {edu.endDate || 'Present'}</Text>
                </View>
                <View style={styles.row}>
                  <Text>{edu.institution}</Text>
                  {edu.gpa && <Text>{edu.gpa}</Text>}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Professional Training */}
        {data.training && data.training.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>Professional Training & Certifications</Text>
            <View style={styles.divider} />
            {data.training.map((train) => (
              <View key={train.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={{ flex: 1 }}>
                  <Text style={styles.bold}>{train.name}</Text>
                  {train.institution && <Text>, {train.institution}</Text>}
                  {train.year && <Text> ({train.year})</Text>}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* References */}
        {data.references && data.references.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={[styles.sectionTitle, { fontWeight: parseInt(settings.sectionHeadingWeight) }]}>References</Text>
            <View style={styles.divider} />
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
