import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import type { ResumeTemplateProps } from '@/types/template.types';
import { getResumeTheme } from '@/styles/resumeTheme';

export function ModernPDF({ data, appearanceSettings: settings }: ResumeTemplateProps) {
  // Single source of truth: all measurements/typography/colors derive from getResumeTheme.
  const theme = getResumeTheme(settings, 'modern');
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
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.headerMarginBottom,
    },
    headerText: {
      flex: 1,
    },
    name: {
      fontSize: typo.candidateNameSize,
      fontFamily: typo.isCandidateNameBold ? typo.fontFamilyBold : typo.fontFamily,
      color: colors.nameColor,
      marginBottom: 4,
    },
    contact: {
      fontSize: typo.contactInfoSize,
      color: colors.bodyColor,
    },
    photo: {
      width: 100,
      height: 100,
      objectFit: 'cover',
      marginLeft: 20,
    },
    section: {
      marginBottom: spacing.sectionMarginBottom,
    },
    sectionTitle: {
      fontSize: typo.sectionHeadingSize,
      fontFamily: typo.isSectionHeadingBold ? typo.fontFamilyBold : typo.fontFamily,
      textTransform: 'uppercase',
      color: colors.headingColor,
      borderBottomWidth: border.thickness,
      borderBottomColor: border.color,
      paddingBottom: 4,
      marginBottom: 8,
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
          <View style={styles.headerText}>
            <Text style={styles.name}>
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
            <Text style={styles.sectionTitle}>Profile</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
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
            <Text style={styles.sectionTitle}>Research Experience</Text>
            {data.researchProjects.map((proj) => (
              <View key={proj.id} style={{ marginBottom: spacing.itemBlockMarginBottom }} wrap={false}>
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
            <Text style={styles.sectionTitle}>Selected Publications</Text>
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
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {data.experience.map((exp) => (
              <View key={exp.id} style={{ marginBottom: spacing.itemBlockMarginBottom }} wrap={false}>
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
            <Text style={styles.sectionTitle}>Awards & Honors</Text>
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
            <Text style={styles.sectionTitle}>Core Competencies</Text>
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
            <Text style={styles.sectionTitle}>Languages</Text>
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
            <Text style={styles.sectionTitle}>Certifications</Text>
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
            <Text style={styles.sectionTitle}>References</Text>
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
