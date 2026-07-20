import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { ResumeTemplateProps } from '@/types/template.types';
import { getResumeTheme } from '@/styles/resumeTheme';

export function CorporatePDF({ data, appearanceSettings: settings }: ResumeTemplateProps) {
  // Single source of truth: all measurements/typography/colors derive from getResumeTheme.
  const theme = getResumeTheme(settings, 'corporate');
  const typo = {
    fontFamily: theme.typography.fontFamily,
    fontFamilyBold: theme.typography.fontFamilyBold,
    fontFamilyItalic: theme.typography.fontFamilyItalic,
    candidateNameSize: theme.typography.candidateNameSize,
    contactInfoSize: theme.typography.contactInfoSize,
    sectionHeadingSize: theme.typography.sectionHeadingSize,
    bodyTextSize: theme.typography.bodyTextSize,
    experienceDescriptionSize: theme.typography.experienceDescriptionSize,
    isCandidateNameBold: theme.typography.isCandidateNameBold,
    isSectionHeadingBold: theme.typography.isSectionHeadingBold,
  };
  const colors = {
    nameColor: theme.colors.nameColor,
    headingColor: theme.colors.headingColor,
    bodyColor: theme.colors.bodyColor,
  };
  const page = theme.page;
  const border = {
    thickness: theme.borders.rawThickness,
    color: theme.colors.borderColor,
    opacity: theme.borders.opacity,
    widthPercent: theme.borders.widthPercent,
  };
  const spacing = {
    headerMarginBottom: theme.spacing.headerMarginBottom,
    sectionMarginBottom: theme.spacing.sectionMarginBottom,
    itemBlockMarginBottom: theme.spacing.itemBlockMarginBottom,
    dividerMarginTop: theme.spacing.dividerMarginTop,
    dividerMarginBottom: theme.spacing.dividerMarginBottom,
    bulletPaddingLeft: theme.spacing.bulletPaddingLeft,
    bulletPointWidth: theme.spacing.bulletPointWidth,
    bulletItemMarginBottom: theme.spacing.bulletItemMarginBottom,
    lineHeight: theme.typography.lineHeight,
  };

  const styles = StyleSheet.create({
    page: {
      paddingTop: page.paddingTop,
      paddingBottom: page.paddingBottom,
      paddingLeft: page.paddingLeft,
      paddingRight: page.paddingRight,
      fontFamily: typo.fontFamily,
      fontSize: typo.bodyTextSize,
      color: colors.bodyColor,
      lineHeight: spacing.lineHeight,
    },
    header: {
      textAlign: 'center',
      marginBottom: spacing.headerMarginBottom,
    },
    name: {
      fontSize: typo.candidateNameSize,
      fontFamily: typo.isCandidateNameBold ? typo.fontFamilyBold : typo.fontFamily,
      color: colors.nameColor,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      marginBottom: 6,
    },
    contact: {
      fontSize: typo.contactInfoSize,
      color: colors.bodyColor,
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    divider: {
      borderBottomWidth: border.thickness,
      borderBottomColor: border.color,
      opacity: border.opacity,
      width: border.widthPercent,
      marginTop: spacing.dividerMarginTop,
      marginBottom: spacing.dividerMarginBottom,
    },
    section: {
      marginBottom: spacing.sectionMarginBottom,
    },
    sectionTitle: {
      fontSize: typo.sectionHeadingSize,
      fontFamily: typo.isSectionHeadingBold ? typo.fontFamilyBold : typo.fontFamily,
      textTransform: 'uppercase',
      letterSpacing: 1.5,
      color: colors.headingColor,
      marginBottom: 1,
    },
    summary: {
      fontSize: typo.bodyTextSize,
      textAlign: 'justify',
      color: colors.bodyColor,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    bold: {
      fontFamily: typo.fontFamilyBold,
      color: colors.headingColor,
    },
    italic: {
      fontFamily: typo.fontFamilyItalic,
    },
    bulletItem: {
      flexDirection: 'row',
      marginBottom: spacing.bulletItemMarginBottom,
      paddingLeft: spacing.bulletPaddingLeft,
    },
    bulletPoint: {
      width: spacing.bulletPointWidth,
    },
    experienceBulletText: {
      flex: 1,
      fontSize: typo.experienceDescriptionSize,
      color: colors.bodyColor,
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
          <Text style={styles.name}>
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
            <Text style={styles.sectionTitle}>Professional Profile</Text>
            <View style={styles.divider} />
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {/* Core Competencies */}
        {data.skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>Core Competencies</Text>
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
            <Text style={styles.sectionTitle}>Key Professional Achievements</Text>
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
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            <View style={styles.divider} />
            {data.experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: spacing.itemBlockMarginBottom }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>{exp.jobTitle}</Text>
                  <Text style={styles.bold}>{exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}</Text>
                </View>
                <View style={[styles.row, { marginBottom: 4 }]}>
                  <Text style={styles.italic}>{exp.company}</Text>
                  <Text style={styles.italic}>{exp.location}</Text>
                </View>
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <Text style={{ textAlign: 'justify', marginBottom: 4, fontSize: typo.experienceDescriptionSize }}>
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
            <Text style={styles.sectionTitle}>Key Audit & Financial Engagements</Text>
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
            <Text style={styles.sectionTitle}>Education</Text>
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
            <Text style={styles.sectionTitle}>Professional Training & Certifications</Text>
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
            <Text style={styles.sectionTitle}>References</Text>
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
}
