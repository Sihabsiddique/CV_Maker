import { Document, Paragraph, TextRun, BorderStyle, AlignmentType, WidthType, Table, TableRow, TableCell, ImageRun } from 'docx';
import { ResumeData, AppearanceSettings } from '@/types/cv.types';

const getBorderHexColor = (colorHex: string, opacity: number): string => {
  const cleanHex = colorHex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  const alpha = opacity / 100;
  const targetR = Math.round(r * alpha + 255 * (1 - alpha));
  const targetG = Math.round(g * alpha + 255 * (1 - alpha));
  const targetB = Math.round(b * alpha + 255 * (1 - alpha));
  return [
    targetR.toString(16).padStart(2, '0'),
    targetG.toString(16).padStart(2, '0'),
    targetB.toString(16).padStart(2, '0'),
  ].join('');
};

const getTextHexColor = (darkness: number): string => {
  const val = Math.round(180 * (1 - darkness / 100));
  const hex = val.toString(16).padStart(2, '0');
  return `${hex}${hex}${hex}`;
};

export const generatePolicyResearchDocx = (data: ResumeData, settings: AppearanceSettings): Document => {
  const FONT = settings.fontFamily || 'Arial'; 
  const COLOR_TEXT = settings.bodyColor ? settings.bodyColor.replace('#', '') : getTextHexColor(settings.textDarkness);
  const COLOR_HEADING = settings.headingColor ? settings.headingColor.replace('#', '') : (settings.textDarkness === 100 ? '000000' : COLOR_TEXT);

  const sizeName = Math.round(settings.candidateNameSize * 1.5);
  const sizeContact = Math.round(settings.contactInfoSize * 1.5);
  const sizeHeading = Math.round(settings.sectionHeadingSize * 1.5);
  const sizeBody = Math.round(settings.bodyTextSize * 1.5);
  const sizeExperience = Math.round(settings.experienceDescriptionSize * 1.5);

  const boldName = parseInt(settings.candidateNameWeight) >= 600;
  const boldHeading = parseInt(settings.sectionHeadingWeight) >= 600;

  const createSectionTitle = (text: string) => {
    const dividerColor = getBorderHexColor(settings.borderColor, settings.borderOpacity);
    const dividerSize = settings.borderThickness * 8;
    return new Paragraph({
      children: [new TextRun({ text: text.toUpperCase(), bold: boldHeading, font: FONT, size: sizeHeading, color: COLOR_HEADING })],
      border: { bottom: { color: dividerColor, space: 1, style: BorderStyle.SINGLE, size: dividerSize } },
      spacing: { before: 240, after: 80 },
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const children: any[] = [];

  // Header: Name and Photo
  const headerCells = [];
  
  const contactLines = [
    new Paragraph({ children: [new TextRun({ text: data.personalInfo.fullName || 'First Name Last Name', bold: boldName, size: sizeName, font: FONT, color: COLOR_HEADING })], spacing: { after: 60 } }),
    new Paragraph({ children: [new TextRun({ text: data.personalInfo.address || '', size: sizeContact, font: FONT, color: COLOR_TEXT })], spacing: { after: 40 } })
  ];

  if (data.personalInfo.linkedin) {
    contactLines.push(new Paragraph({ children: [new TextRun({ text: `${data.personalInfo.email} | ${data.personalInfo.phone}`, size: sizeContact, font: FONT, color: COLOR_TEXT })], spacing: { after: 40 } }));
    contactLines.push(new Paragraph({ children: [new TextRun({ text: data.personalInfo.linkedin, size: sizeContact, font: FONT, color: COLOR_TEXT })], spacing: { after: 120 } }));
  } else {
    contactLines.push(new Paragraph({ children: [new TextRun({ text: `${data.personalInfo.email} | ${data.personalInfo.phone}`, size: sizeContact, font: FONT, color: COLOR_TEXT })], spacing: { after: 120 } }));
  }

  headerCells.push(new TableCell({ 
    children: contactLines,
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } 
  }));

  if (data.profilePhoto) {
    try {
      const base64Parts = data.profilePhoto.cropped.split(',');
      const mime = base64Parts[0].match(/:(.*?);/)?.[1] || 'image/png';
      const type = mime.includes('png') ? 'png' : 'jpg';
      const base64Data = base64Parts[1];
      const uint8Array = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
      headerCells.push(new TableCell({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new ImageRun({
            data: uint8Array,
            type: type as 'png' | 'jpg',
            transformation: { width: 100, height: 100 }
          })]
        })],
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }
      }));
    } catch (e) {
      console.error('Error attaching photo to DOCX', e);
    }
  }

  children.push(new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
    rows: [new TableRow({ children: headerCells })]
  }));


  // Profile
  if (data.summary) {
    children.push(createSectionTitle("Profile"));
    children.push(new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      children: [new TextRun({ text: data.summary, size: sizeBody, font: FONT, color: COLOR_TEXT })],
      spacing: { after: 160 }
    }));
  }

  // Education
  if (data.education.length > 0) {
    children.push(createSectionTitle("Education"));
    data.education.forEach(edu => {
      const dateText = `${edu.startDate} - ${edu.endDate || 'Present'}`;
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: edu.degree, bold: true, size: sizeBody, font: FONT, color: COLOR_TEXT })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
              new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: dateText, bold: true, size: sizeBody, font: FONT, color: COLOR_TEXT })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
            ]
          })
        ]
      }));
      children.push(new Paragraph({
        children: [new TextRun({ text: edu.institution, italics: true, size: sizeBody, font: FONT, color: COLOR_TEXT })],
        spacing: { before: 40, after: 120 }
      }));
    });
  }

  // Professional Experience
  if (data.experience.length > 0) {
    children.push(createSectionTitle("Professional Experience"));
    data.experience.forEach(exp => {
      const dateText = `${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}`;
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: exp.jobTitle, bold: true, size: sizeBody, font: FONT, color: COLOR_TEXT })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
              new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: dateText, bold: true, size: sizeBody, font: FONT, color: COLOR_TEXT })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
            ]
          })
        ]
      }));

      const companyText = `${exp.company}${exp.location ? `, ${exp.location}` : ''}`;
      children.push(new Paragraph({
        children: [new TextRun({ text: companyText, italics: true, size: sizeBody, font: FONT, color: COLOR_TEXT })],
        spacing: { before: 40, after: 80 }
      }));

      if (exp.responsibilities && exp.responsibilities.length > 0) {
        exp.responsibilities.forEach(resp => {
          children.push(new Paragraph({
            bullet: { level: 0 },
            children: [new TextRun({ text: resp, size: sizeExperience, font: FONT, color: COLOR_TEXT })],
            spacing: { after: 40 }
          }));
        });
      }
      children.push(new Paragraph({ spacing: { after: 80 } }));
    });
  }

  return new Document({
    sections: [{
      properties: {
        page: {
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 }
        }
      },
      children: children
    }]
  });
};
