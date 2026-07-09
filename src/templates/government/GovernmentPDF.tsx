import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { ResumeTemplateProps } from '@/types/template.types';
import { getResumeTheme } from '@/styles/resumeTheme';

export function GovernmentPDF({ data, appearanceSettings }: ResumeTemplateProps) {
  const theme = getResumeTheme(appearanceSettings, 'government');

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
      marginBottom: parseInt(theme.spacing.headerMarginBottom as string) || 18,
    },
    name: {
      fontSize: theme.typography.candidateNameSize,
      fontFamily: theme.typography.isCandidateNameBold ? theme.typography.fontFamilyBold : theme.typography.fontFamily,
      color: theme.colors.nameColor,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    rule: {
      borderBottomWidth: Math.max(theme.borders.rawThickness, 2),
      borderBottomColor: theme.colors.borderColor || theme.colors.headingColor,
      marginBottom: 8,
    },
    contact: {
      fontSize: theme.typography.contactInfoSize,
      color: theme.colors.bodyColor,
      textAlign: 'center',
    },
    section: {
      marginBottom: theme.spacing.sectionMarginBottom,
    },
    sectionTitle: {
      fontSize: theme.typography.sectionHeadingSize,
      fontFamily: theme.typography.isSectionHeadingBold ? theme.typography.fontFamilyBold : theme.typography.fontFamily,
      color: theme.colors.headingColor,
      textTransform: 'uppercase',
      borderBottomWidth: theme.borders.thickness,
      borderBottomColor: theme.colors.borderColor,
      paddingBottom: 4,
      marginBottom: 8,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    bold: {
      fontFamily: theme.typography.fontFamilyBold,
      color: theme.colors.headingColor,
    },
    italic: {
      fontFamily: theme.typography.fontFamilyItalic || theme.typography.fontFamily,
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
    personalRow: {
      flexDirection: 'row',
      marginBottom: 2,
    },
    personalLabel: {
      width: 155,
    },
    personalValue: {
      flex: 1,
    },
    referenceGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    referenceCol: {
      width: '50%',
      marginBottom: 4,
    },
  });

  const personalRows: Array<[string, string | undefined]> = [
    ["Father's Name", data.personalInfo.fatherName],
    ["Mother's Name", data.personalInfo.motherName],
    ['Date of Birth', data.personalInfo.dateOfBirth],
    ['Gender', data.personalInfo.gender],
    ['Marital Status', data.personalInfo.maritalStatus],
    ['Nationality', data.personalInfo.nationality],
    ['Religion', data.personalInfo.religion],
    ['Permanent Address', data.personalInfo.permanentAddress],
  ];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{data.personalInfo.fullName || 'First Name Last Name'}</Text>
          <View style={styles.rule} />
          <Text style={styles.contact}>{data.personalInfo.address || 'Address'}</Text>
          <Text style={styles.contact}>{data.personalInfo.email || 'email@example.com'} | {data.personalInfo.phone || 'Phone'}</Text>
          {data.personalInfo.linkedin && <Text style={styles.contact}>{data.personalInfo.linkedin}</Text>}
        </View>

        {data.summary && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Career Objective</Text>
            <Text style={{ textAlign: 'justify' }}>{data.summary}</Text>
          </View>
        )}

        {data.experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Employment History</Text>
            {data.experience.map((experience) => (
              <View key={experience.id} style={{ marginBottom: theme.spacing.itemBlockMarginBottom }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{experience.jobTitle}</Text>
                  <Text>{experience.startDate} - {experience.isCurrent ? 'Present' : experience.endDate}</Text>
                </View>
                <View style={[styles.row, { marginBottom: 4 }]}>
                  <Text style={styles.italic}>{experience.company}</Text>
                  <Text style={styles.italic}>{experience.location}</Text>
                </View>
                {experience.responsibilities.length > 0 && <Text style={{ textAlign: 'justify', marginBottom: 4 }}>{experience.responsibilities.join(' ')}</Text>}
                {experience.achievements.map((achievement, index) => (
                  <View key={index} style={styles.bulletItem}>
                    <Text style={styles.bulletPoint}>-</Text>
                    <Text style={styles.bulletText}>{achievement}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {data.education.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Academic Qualification</Text>
            {data.education.map((education) => (
              <View key={education.id} style={{ marginBottom: theme.spacing.itemBlockMarginBottom }}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{education.degree}</Text>
                  <Text>{education.startDate} - {education.endDate || 'Present'}</Text>
                </View>
                <View style={styles.row}>
                  <Text>{education.institution}</Text>
                  {education.gpa && <Text>{education.gpa}</Text>}
                </View>
              </View>
            ))}
          </View>
        )}

        {data.skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Skills</Text>
            {data.skills.map((skill) => (
              <View key={skill.id} style={styles.bulletItem}>
                <Text style={styles.bulletPoint}>-</Text>
                <Text style={styles.bulletText}><Text style={styles.bold}>{skill.category}: </Text>{skill.skills}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          {personalRows.map(([label, value]) => value ? (
            <View key={label} style={styles.personalRow}>
              <Text style={styles.personalLabel}>{label}</Text>
              <Text style={styles.personalValue}>: {value}</Text>
            </View>
          ) : null)}
        </View>

        {data.certifications.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Certifications and Additional Information</Text>
            <Text>{data.certifications.map((certification) => certification.name).join(', ')}</Text>
          </View>
        )}

        {data.references.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>References</Text>
            <View style={styles.referenceGrid}>
              {data.references.map((reference) => (
                <View key={reference.id} style={styles.referenceCol}>
                  <Text style={styles.bold}>{reference.name}</Text>
                  <Text>{reference.position}{reference.company ? `, ${reference.company}` : ''}</Text>
                  <Text>{reference.contact}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </Page>
    </Document>
  );
}
