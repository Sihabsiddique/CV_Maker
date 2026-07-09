import { Document, Paragraph, TextRun, BorderStyle, AlignmentType, WidthType, Table, TableRow, TableCell } from 'docx';
import { ResumeData, AppearanceSettings } from '@/types/cv.types';

// Helper to blend color hex with white background for opacity simulation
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

export const generateCorporateFinanceDocx = (data: ResumeData, settings: AppearanceSettings): Document => {
  const FONT = settings.fontFamily || 'Arial'; 
  const COLOR_TEXT = settings.bodyColor ? settings.bodyColor.replace('#', '') : getTextHexColor(settings.textDarkness);
  const COLOR_HEADING = settings.headingColor ? settings.headingColor.replace('#', '') : (settings.textDarkness === 100 ? '111827' : COLOR_TEXT);

  // Font Sizes mapped to docx half-points
  const sizeName = Math.round(settings.candidateNameSize * 1.5);
  const sizeContact = Math.round(settings.contactInfoSize * 1.5);
  const sizeHeading = Math.round(settings.sectionHeadingSize * 1.5);
  const sizeBody = Math.round(settings.bodyTextSize * 1.5);
  const sizeExperience = Math.round(settings.experienceDescriptionSize * 1.5);

  const boldName = parseInt(settings.candidateNameWeight) >= 600;
  const boldHeading = parseInt(settings.sectionHeadingWeight) >= 600;

  const createDivider = () => {
    const dividerColor = getBorderHexColor(settings.borderColor, settings.borderOpacity);
    const dividerSize = settings.borderThickness * 8; // Size in 1/8 pt

    if (settings.borderWidthPercent === 100) {
      return new Paragraph({
        border: {
          bottom: { color: dividerColor, space: 1, style: BorderStyle.SINGLE, size: dividerSize }
        },
        spacing: { after: 120 }
      });
    } else {
      return new Table({
        width: { size: settings.borderWidthPercent, type: WidthType.PERCENTAGE },
        alignment: AlignmentType.CENTER,
        borders: {
          bottom: { style: BorderStyle.SINGLE, size: dividerSize, color: dividerColor },
          top: { style: BorderStyle.NONE },
          left: { style: BorderStyle.NONE },
          right: { style: BorderStyle.NONE },
          insideHorizontal: { style: BorderStyle.NONE },
          insideVertical: { style: BorderStyle.NONE }
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                children: [new Paragraph({ spacing: { after: 0 } })],
                borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }
              })
            ]
          })
        ]
      });
    }
  };

  const createSectionTitle = (text: string) => new Paragraph({
    children: [new TextRun({ text: text.toUpperCase(), bold: boldHeading, font: FONT, size: sizeHeading, color: COLOR_HEADING })],
    spacing: { before: 240, after: 40 },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const children: any[] = [];

  // Header: Name
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: data.personalInfo.fullName || 'First Name Last Name', bold: boldName, size: sizeName, font: FONT, color: COLOR_HEADING })],
    spacing: { after: 60 }
  }));

  // Contact Info
  const contactParts = [];
  if (data.personalInfo.address) contactParts.push(data.personalInfo.address);
  if (data.personalInfo.email) contactParts.push(data.personalInfo.email);
  if (data.personalInfo.phone) contactParts.push(data.personalInfo.phone);
  if (data.personalInfo.linkedin) contactParts.push(data.personalInfo.linkedin);

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: contactParts.join(' • '), size: sizeContact, font: FONT, color: COLOR_TEXT })],
    spacing: { after: 120 }
  }));

  // Professional Profile
  if (data.summary) {
    children.push(createSectionTitle("Professional Profile"));
    children.push(createDivider());
    children.push(new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      children: [new TextRun({ text: data.summary, size: sizeBody, font: FONT, color: COLOR_TEXT })],
      spacing: { after: 160 }
    }));
  }

  // Experience
  if (data.experience.length > 0) {
    children.push(createSectionTitle("Professional Experience"));
    children.push(createDivider());
    data.experience.forEach(exp => {
      const dateText = `${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}`;
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: exp.jobTitle, bold: true, size: sizeBody, font: FONT, color: COLOR_HEADING })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
              new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: dateText, bold: true, size: sizeBody, font: FONT, color: COLOR_HEADING })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
            ]
          }),
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: exp.company, italics: true, size: sizeBody, font: FONT, color: COLOR_TEXT })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
              new TableCell({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: exp.location, italics: true, size: sizeBody, font: FONT, color: COLOR_TEXT })] })], borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } } }),
            ]
          })
        ]
      }));

      if (exp.responsibilities && exp.responsibilities.length > 0) {
        children.push(new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          children: [new TextRun({ text: exp.responsibilities.join(' '), size: sizeExperience, font: FONT, color: COLOR_TEXT })],
          spacing: { before: 40, after: 80 }
        }));
      }

      exp.achievements.forEach(ach => {
        children.push(new Paragraph({
          bullet: { level: 0 },
          children: [new TextRun({ text: ach, size: sizeExperience, font: FONT, color: COLOR_TEXT })],
          spacing: { after: 40 }
        }));
      });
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
