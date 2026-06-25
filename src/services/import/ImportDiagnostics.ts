/**
 * ImportDiagnostics.ts
 * 
 * Provides metrics and debugging structures for the Import Review panel.
 * Classifies raw lines, heading boundaries, successfully parsed entries, and unmapped slices.
 */

import { AnalyzedSections } from './DocumentStructureAnalyzer';
import { ParsedCV } from './SmartFieldMapper';

export interface DiagnosticsSummary {
  wordCount: number;
  lineCount: number;
  headingsDetected: Array<{ line: number; heading: string; key: string }>;
  unmappedLineCount: number;
  unmappedBlocks: string[];
  mappedFieldCount: number;
  mappedFields: Array<{ name: string; value: string }>;
}

export function generateDiagnosticsSummary(
  sections: AnalyzedSections,
  mapped: ParsedCV
): DiagnosticsSummary {
  const rawText = sections.rawLines.join('\n');
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  const lineCount = sections.rawLines.length;

  const headingsDetected = sections.headingIndices.map(h => ({
    line: h.index + 1, // 1-indexed for debugging view
    heading: h.heading,
    key: h.key
  }));

  // Map candidate values into debug listing
  const mappedFields: Array<{ name: string; value: string }> = [];
  const addField = (name: string, val: unknown) => {
    if (val) {
      mappedFields.push({ name, value: String(val) });
    }
  };

  const p = mapped.personalInfo;
  addField('Candidate Name', p.fullName);
  addField('Email Address', p.email);
  addField('Phone Number', p.phone);
  addField('LinkedIn URL', p.linkedin);
  addField('Address', p.address);
  if (p.fatherName) addField('Father Name', p.fatherName);
  if (p.motherName) addField('Mother Name', p.motherName);
  if (p.dateOfBirth) addField('Date of Birth', p.dateOfBirth);
  if (p.gender) addField('Gender', p.gender);
  if (p.maritalStatus) addField('Marital Status', p.maritalStatus);
  if (p.religion) addField('Religion', p.religion);

  addField('Professional Summary', mapped.summary);
  addField('Skills Count', mapped.skills.length);
  addField('Work Experience Entries', mapped.experience.length);
  addField('Education Entries', mapped.education.length);
  addField('Languages Count', mapped.languages.length);
  addField('Certifications Count', mapped.certifications.length);
  addField('Extracurricular Count', mapped.extracurricular.length);

  // Group unmapped lines into paragraph-like blocks for readable display
  const unmappedBlocks: string[] = [];
  let currentBlock: string[] = [];

  sections.unmappedLines.forEach(line => {
    const clean = line.trim();
    if (!clean) return;
    
    // Ignore lines that are metadata values already captured
    const lower = clean.toLowerCase();
    if (
      lower === p.fullName.toLowerCase() ||
      lower === p.email.toLowerCase() ||
      lower === p.phone.toLowerCase() ||
      (p.linkedin && lower.includes(p.linkedin.toLowerCase())) ||
      (p.address && lower.includes(p.address.toLowerCase()))
    ) {
      return;
    }

    currentBlock.push(clean);
    if (currentBlock.length >= 3) {
      unmappedBlocks.push(currentBlock.join(' '));
      currentBlock = [];
    }
  });
  if (currentBlock.length > 0) {
    unmappedBlocks.push(currentBlock.join(' '));
  }

  return {
    wordCount,
    lineCount,
    headingsDetected,
    unmappedLineCount: sections.unmappedLines.length,
    unmappedBlocks,
    mappedFieldCount: mappedFields.length,
    mappedFields
  };
}
