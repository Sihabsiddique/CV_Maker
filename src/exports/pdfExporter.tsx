import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { ResumeData, AppearanceSettings } from '@/types/cv.types';
import { getResumeTheme } from '@/styles/resumeTheme';

interface PDFProps {
  data: ResumeData;
  settings: AppearanceSettings;
}

export const PDFExporter: React.FC<PDFProps> = ({ data, settings }) => {
  const theme = getResumeTheme(settings, 'executive');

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
      textAlign: 'center',
      marginBottom: theme.spacing.headerMarginBottom,
    },
    name: {
      fontSize: theme.typography.candidateNameSize,
      fontFamily: theme.typography.isCandidateNameBold ? theme.typography.fontFamilyBold : theme.typography.fontFamily,
      color: theme.colors.nameColor,
      marginBottom: 4,
    },
    contact: {
      fontSize: theme.typography.contactInfoSize,
      color: theme.colors.bodyColor,
      textAlign: 'center',
    },
    divider: {
      borderBottomWidth: theme.borders.thickness,
      borderBottomStyle: 'solid',
      borderBottomColor: theme.colors.borderColor,
      opacity: theme.borders.opacity,
      width: theme.borders.widthPercent,
      alignSelf: 'center',
      marginTop: theme.spacing.dividerMarginTop,
      marginBottom: theme.spacing.dividerMarginBottom,
    },
    section: {
      marginBottom: theme.spacing.sectionMarginBottom,
    },
    sectionTitle: {
      fontSize: theme.typography.sectionHeadingSize,
      fontFamily: theme.typography.isSectionHeadingBold ? theme.typography.fontFamilyBold : theme.typography.fontFamily,
      textTransform: 'uppercase',
      color: theme.colors.headingColor,
      marginBottom: 1,
    },
    summary: {
      fontSize: theme.typography.bodyTextSize,
      textAlign: 'justify',
      marginBottom: theme.spacing.sectionMarginBottom,
      color: theme.colors.bodyColor,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    bold: {
      fontFamily: theme.typography.fontFamilyBold,
    },
    itemBlock: {
      marginBottom: theme.spacing.itemBlockMarginBottom,
    },
    bulletItem: {
      flexDirection: 'row',
      marginBottom: theme.spacing.bulletItemMarginBottom,
      paddingLeft: theme.spacing.bulletPaddingLeft,
    },
    bulletPoint: {
      width: theme.spacing.bulletPointWidth,
    },
    bulletText: {
      flex: 1,
      fontSize: theme.typography.bodyTextSize,
      color: theme.colors.bodyColor,
    },
    experienceBulletText: {
      flex: 1,
      fontSize: theme.typography.experienceDescriptionSize,
      color: theme.colors.bodyColor,
    },
    grid: {
      flexDirection: 'row',
      marginBottom: 2,
    },
    gridLabel: {
      width: 140,
    },
    gridValue: {
      flex: 1,
    }
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>
            {data.personalInfo.fullName || 'First Name Last Name'}
          </Text>
          <View style={styles.divider} />
          <Text style={styles.contact}>
            {data.personalInfo.address || 'Address'} | {data.personalInfo.email || 'Email'}
          </Text>
          <Text style={styles.contact}>
            {data.personalInfo.linkedin || 'LinkedIn'} | Contact: {data.personalInfo.phone || 'Phone'}
          </Text>
          <View style={styles.divider} />
        </View>

        {/* Summary */}
        {data.summary && (
          <Text style={styles.summary}>{data.summary}</Text>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.divider} />
            {data.skills.map((skill) => (
              <View key={skill.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.bulletText}>
                  <Text style={styles.bold}>{skill.category}: </Text>{skill.skills}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Work Experience */}
        {data.experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Experience</Text>
            <View style={styles.divider} />
            {data.experience.map((exp) => (
              <View key={exp.id} style={styles.itemBlock} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{exp.jobTitle}</Text>
                  <Text>{exp.location}{exp.location ? '. ' : ''}{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</Text>
                </View>
                {exp.company && <Text style={{ marginBottom: 4 }}>{exp.company}</Text>}
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <Text style={{ textAlign: 'justify', marginBottom: 4, fontSize: theme.typography.experienceDescriptionSize }}>
                    {exp.responsibilities.join(' ')}
                  </Text>
                )}
                {exp.achievements.map((ach, idx) => (
                  <View key={idx} style={styles.bulletItem}>
                    <Text style={styles.bulletPoint}>•</Text>
                    <Text style={styles.experienceBulletText}>{ach}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Education and Training</Text>
            <View style={styles.divider} />
            {data.education.map((edu) => (
              <View key={edu.id} style={{ marginBottom: 8 }}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{edu.degree}</Text>
                  <Text>{edu.startDate} - {edu.endDate || 'Present'}</Text>
                </View>
                <View style={styles.row}>
                  <Text>{edu.institution}</Text>
                  {edu.gpa && <Text>{edu.gpa}</Text>}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Language */}
        {data.languages.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Language Proficiency</Text>
            <View style={styles.divider} />
            {data.languages.map((lang) => (
              <View key={lang.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.bulletText}>
                  <Text style={styles.bold}>{lang.name}: </Text>{lang.fluency}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Extracurricular */}
        {data.extracurricular.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Extracurricular Activities:</Text>
            <View style={styles.divider} />
            {data.extracurricular.map((item) => (
              <View key={item.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.bulletText}>
                  <Text style={styles.bold}>{item.role}, </Text>{item.organization}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Personal Info */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.divider} />
          {data.personalInfo.fatherName && (
            <View style={styles.grid}><Text style={styles.gridLabel}>{"Father's Name"}</Text><Text style={styles.gridValue}>: {data.personalInfo.fatherName}</Text></View>
          )}
          {data.personalInfo.motherName && (
            <View style={styles.grid}><Text style={styles.gridLabel}>{"Mother's Name"}</Text><Text style={styles.gridValue}>: {data.personalInfo.motherName}</Text></View>
          )}
          {data.personalInfo.dateOfBirth && (
            <View style={styles.grid}><Text style={styles.gridLabel}>Date of Birth</Text><Text style={styles.gridValue}>: {data.personalInfo.dateOfBirth}</Text></View>
          )}
          {data.personalInfo.gender && (
            <View style={styles.grid}><Text style={styles.gridLabel}>Gender</Text><Text style={styles.gridValue}>: {data.personalInfo.gender}</Text></View>
          )}
          {data.personalInfo.maritalStatus && (
            <View style={styles.grid}><Text style={styles.gridLabel}>Marital Status</Text><Text style={styles.gridValue}>: {data.personalInfo.maritalStatus}</Text></View>
          )}
          {data.personalInfo.nationality && (
            <View style={styles.grid}><Text style={styles.gridLabel}>Nationality</Text><Text style={styles.gridValue}>: {data.personalInfo.nationality}</Text></View>
          )}
          {data.personalInfo.religion && (
            <View style={styles.grid}><Text style={styles.gridLabel}>Religion</Text><Text style={styles.gridValue}>: {data.personalInfo.religion}</Text></View>
          )}
          {data.personalInfo.permanentAddress && (
            <View style={styles.grid}><Text style={styles.gridLabel}>Permanent Address</Text><Text style={styles.gridValue}>: {data.personalInfo.permanentAddress}</Text></View>
          )}
        </View>

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Additional Information</Text>
            <View style={styles.divider} />
            <View style={styles.bulletItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.bulletText}>
                <Text style={styles.bold}>Certifications: </Text>
                {data.certifications.map(c => c.name).join(', ')}
              </Text>
            </View>
          </View>
        )}

      </Page>
    </Document>
  );
};
