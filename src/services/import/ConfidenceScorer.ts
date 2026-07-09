/**
 * ConfidenceScorer.ts
 * 
 * Computes confidence ratings and diagnostics for the imported CV data based on the extracted fields.
 */

import { ParsedCV } from './SmartFieldMapper';
import { ResumeData } from '@/types/cv.types';

export function calculateConfidence(parsedData: Omit<ParsedCV, 'overallConfidence' | 'confidenceScores' | 'fieldsFound' | 'fieldsMissing' | 'warnings'>): Pick<ParsedCV, 'overallConfidence' | 'confidenceScores' | 'fieldsFound' | 'fieldsMissing' | 'warnings'> {
  const fieldsFound: string[] = [];
  const fieldsMissing: string[] = [];
  const warnings: string[] = [];
  const confidenceScores: Record<string, number> = {};

  const { personalInfo, summary, experience, education, skills, languages, certifications, extracurricular } = parsedData;

  if (personalInfo.fullName && personalInfo.fullName !== 'Extracted Candidate') {
    fieldsFound.push('Full Name');
  } else {
    fieldsMissing.push('Full Name');
    warnings.push('Candidate name could not be identified.');
  }

  if (personalInfo.email) fieldsFound.push('Email Address');
  else {
    fieldsMissing.push('Email Address');
    warnings.push('Email address was not found.');
  }

  if (personalInfo.phone) fieldsFound.push('Phone Number');
  else {
    fieldsMissing.push('Phone Number');
    warnings.push('Phone number was not found.');
  }

  if (personalInfo.address) fieldsFound.push('Current Address');
  else {
    fieldsMissing.push('Current Address');
    warnings.push('Address was not found.');
  }

  if (personalInfo.linkedin) fieldsFound.push('LinkedIn Profile');
  else fieldsMissing.push('LinkedIn Profile');

  const personalCount = [personalInfo.fullName && personalInfo.fullName !== 'Extracted Candidate', personalInfo.email, personalInfo.phone, personalInfo.address, personalInfo.linkedin].filter(Boolean).length;
  confidenceScores['Personal Info'] = Math.round((personalCount / 5) * 100);

  if (summary) {
    fieldsFound.push('Professional Summary');
    confidenceScores['Summary'] = 98;
  } else {
    fieldsMissing.push('Professional Summary');
    warnings.push('Professional summary block is empty.');
    confidenceScores['Summary'] = 0;
  }

  if (experience.length > 0) {
    fieldsFound.push(`${experience.length} Work Experience items`);
    const hasFallback = experience.some((j: ResumeData['experience'][0]) => j.company.includes('Company') || j.jobTitle.includes('Officer'));
    confidenceScores['Experience'] = hasFallback ? 70 : 95;
    if (hasFallback) warnings.push('Some job entries look generic or details are incomplete.');
  } else {
    fieldsMissing.push('Work Experience');
    warnings.push('No work experience sections were detected.');
    confidenceScores['Experience'] = 0;
  }

  if (education.length > 0) {
    fieldsFound.push(`${education.length} Education items`);
    const hasFallback = education.some((e: ResumeData['education'][0]) => e.institution.includes('Institution'));
    confidenceScores['Education'] = hasFallback ? 75 : 94;
  } else {
    fieldsMissing.push('Education');
    warnings.push('No academic qualification items were found.');
    confidenceScores['Education'] = 0;
  }

  if (skills.length > 0) {
    fieldsFound.push('Skills Section');
    confidenceScores['Skills'] = 95;
  } else {
    fieldsMissing.push('Skills Section');
    warnings.push('No skills listings were extracted.');
    confidenceScores['Skills'] = 0;
  }

  confidenceScores['Languages'] = languages.length > 0 ? 90 : 0;
  confidenceScores['Certifications'] = certifications.length > 0 ? 100 : 0;
  confidenceScores['Activities'] = extracurricular.length > 0 ? 90 : 0;

  const scoreKeys = Object.keys(confidenceScores);
  const totalScore = scoreKeys.reduce((sum, key) => sum + confidenceScores[key], 0);
  const overallConfidence = scoreKeys.length > 0 ? Math.round(totalScore / scoreKeys.length) : 50;

  return {
    overallConfidence,
    confidenceScores,
    fieldsFound,
    fieldsMissing,
    warnings
  };
}
