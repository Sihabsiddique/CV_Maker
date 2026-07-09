/**
 * SmartFieldMapper.ts
 * 
 * Maps section blocks extracted by DocumentStructureAnalyzer into typed CV Architect schemas, 
 * extracts job/education fields (titles, institutions, dates, GPA), and calculates confidence ratings.
 */

import { AnalyzedSections } from './DocumentStructureAnalyzer';
import { ResumeData } from '@/types/cv.types';
import { calculateConfidence } from './ConfidenceScorer';

export interface ParsedCV extends ResumeData {
  detectedType: string;
  overallConfidence: number;
  confidenceScores: Record<string, number>;
  fieldsFound: string[];
  fieldsMissing: string[];
  warnings: string[];
}

export function mapSmartFields(sections: AnalyzedSections): ParsedCV {
  // 1. Map Candidate Profile (from analyzed profile & fallback checks)
  const personalInfo = {
    fullName: sections.profile.fullName,
    address: sections.profile.address,
    email: sections.profile.email,
    phone: sections.profile.phone,
    linkedin: sections.profile.linkedin || undefined,
    fatherName: sections.profile.fatherName || undefined,
    motherName: sections.profile.motherName || undefined,
    dateOfBirth: sections.profile.dateOfBirth || undefined,
    gender: sections.profile.gender || undefined,
    maritalStatus: sections.profile.maritalStatus || undefined,
    nationality: sections.profile.nationality || undefined,
    religion: sections.profile.religion || undefined,
    permanentAddress: sections.profile.permanentAddress || undefined
  };

  // 2. Map Professional Summary
  const summary = sections.summary.join(' ').trim();

  // 3. Map Skills
  const skills: ResumeData['skills'] = [];
  let skillIdCounter = 1;
  sections.skills.forEach(line => {
    const cleanLine = line.replace(/^[•\-\*\s]+/, '').trim();
    if (!cleanLine) return;
    
    if (cleanLine.includes(':')) {
      const parts = cleanLine.split(':');
      skills.push({
        id: `sk_imported_${skillIdCounter++}`,
        category: parts[0].trim(),
        skills: parts.slice(1).join(':').trim()
      });
    } else {
      skills.push({
        id: `sk_imported_${skillIdCounter++}`,
        category: 'Core Competency',
        skills: cleanLine
      });
    }
  });

  // 4. Map Work Experience
  const experience: ResumeData['experience'] = [];
  const expLines = sections.experience;
  let currentJob: ResumeData['experience'][0] | null = null;
  let jobCounter = 1;

  for (let i = 0; i < expLines.length; i++) {
    const line = expLines[i].trim();
    const cleanLine = line.replace(/^[•\-\*\s·o▪➢]+/, '').trim();
    if (!cleanLine) continue;

    // Check if line represents starting a new job entry
    const hasDateRange = /\b(19|20)\d{2}\s*[-–—to ]+\s*(\b(19|20)\d{2}|present|current|now|till)\b/i.test(line) ||
                         /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+[']?\d{2,4}/i.test(line) ||
                         /\b(0?[1-9]|1[0-2])[\/\-](19|20)\d{2}/i.test(line);

    const isBullet = /^[•\-\*·o▪➢]/.test(line);
    const isNewJobAfterBullets = currentJob && currentJob.responsibilities.length > 0 && !isBullet && cleanLine.length < 80 && !hasDateRange;
    const isNewJobByDate = currentJob && hasDateRange && currentJob.jobTitle && !currentJob.startDate.includes(line.substring(0, 4));

    const isStartOfJob = !currentJob || isNewJobAfterBullets || isNewJobByDate;

    if (isStartOfJob && currentJob) {
      experience.push(currentJob);
      currentJob = null;
    }

    if (!currentJob) {
      currentJob = {
        id: `exp_imported_${jobCounter++}`,
        jobTitle: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        responsibilities: [],
        achievements: []
      };

      // Extract date range from title line
      const dateMatch = line.match(/\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4}|(0?[1-9]|1[0-2])[\/\-]\d{4})\s*[-–—to ]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4}|(0?[1-9]|1[0-2])[\/\-]\d{4}|present|current|now|till)/i) || 
                        line.match(/\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4}|(0?[1-9]|1[0-2])[\/\-]\d{4})\b/i);
                        
      if (dateMatch) {
        currentJob.startDate = dateMatch[1].trim();
        const endText = dateMatch[3] ? dateMatch[3].trim() : '';
        if (/present|current|now|till/i.test(endText)) {
          currentJob.endDate = '';
          currentJob.isCurrent = true;
        } else if (endText) {
          currentJob.endDate = endText;
          currentJob.isCurrent = false;
        } else {
          currentJob.endDate = '';
          currentJob.isCurrent = false;
        }
      }

      let titleLine = cleanLine;
      if (dateMatch && dateMatch[0]) {
        titleLine = titleLine.replace(dateMatch[0], '').replace(/[(),]/g, '').trim();
      }

      // Parse Company & Title
      const splitters = [' at ', ' @ ', ' - ', ' | ', ', '];
      let matchedSplitter = '';
      for (const sp of splitters) {
        if (titleLine.includes(sp)) {
          matchedSplitter = sp;
          break;
        }
      }

      if (matchedSplitter) {
        const parts = titleLine.split(matchedSplitter);
        currentJob.jobTitle = parts[0].trim();
        currentJob.company = parts.slice(1).join(matchedSplitter).trim();
      } else {
        currentJob.jobTitle = titleLine;
        // Peek at next line if it doesn't look like a bullet responsibility
        if (i + 1 < expLines.length) {
          const nextLine = expLines[i+1].trim();
          const isNextBullet = /^[•\-\*·o▪➢]/.test(nextLine);
          const nextHasDate = /\b(19|20)\d{2}\b/.test(nextLine);
          if (!isNextBullet && !nextHasDate && nextLine.length < 60) {
            currentJob.company = nextLine;
            i++;
          }
        }
      }
    } else {
      // Append responsibility or achievement
      if (isBullet || line.length > 40) {
        if (/\b(achieved|delivered|reduced|increased|led|spearheaded|won|managed to|improved|successfully)\b/i.test(cleanLine)) {
          currentJob.achievements.push(cleanLine);
        } else {
          currentJob.responsibilities.push(cleanLine);
        }
      } else if (!isBullet && cleanLine.length <= 40 && !hasDateRange) {
        // Might be a location or a continuation of company
        if (!currentJob.location && /\b(dhaka|london|new york|city|state)\b/i.test(cleanLine)) {
          currentJob.location = cleanLine;
        } else if (currentJob.responsibilities.length === 0) {
           currentJob.company = currentJob.company ? `${currentJob.company} ${cleanLine}` : cleanLine;
        } else {
           currentJob.responsibilities.push(cleanLine);
        }
      } else {
        currentJob.responsibilities.push(cleanLine);
      }
    }
  }
  if (currentJob) experience.push(currentJob);

  // Fallback defaults
  experience.forEach(job => {
    if (!job.jobTitle) job.jobTitle = 'Officer';
    if (!job.company) job.company = 'Company / Department';
    if (!job.location) job.location = 'Dhaka';
  });

  // 5. Map Education
  const education: ResumeData['education'] = [];
  const eduLines = sections.education;
  let currentEdu: ResumeData['education'][0] | null = null;
  let eduCounter = 1;

  for (let i = 0; i < eduLines.length; i++) {
    const line = eduLines[i].trim();
    const cleanLine = line.replace(/^[•\-\*\s·o▪➢]+/, '').trim();
    if (!cleanLine) continue;

    const hasDegreeKeywords = /\b(bsc|b\.sc|msc|m\.sc|phd|ph\.d|b\.s\.|b\.a\.|m\.s\.|m\.a\.|bachelor|master|doctor|diploma|hsc|ssc|bba|mba|secondary|higher secondary)\b/i.test(line);
    const hasDateRange = /\b(19|20)\d{2}\b/.test(line);
    
    // A new education block starts if we see degree keywords, or a date range if we already have an education, or if currentEdu is null
    const isNewEduByDate = currentEdu && hasDateRange && currentEdu.degree && !currentEdu.startDate.includes(line.substring(0, 4));
    const isStartOfEdu = !currentEdu || hasDegreeKeywords || isNewEduByDate;

    if (isStartOfEdu && currentEdu) {
      education.push(currentEdu);
      currentEdu = null;
    }

    if (!currentEdu) {
      currentEdu = {
        id: `edu_imported_${eduCounter++}`,
        degree: '',
        institution: '',
        startDate: '',
        endDate: '',
        gpa: ''
      };

      const dateMatch = line.match(/\b(\d{4})\s*[-–—to ]+\s*(\d{4}|present|current|now|till)\b/i) || line.match(/\b(\d{4})\b/);
      if (dateMatch) {
        currentEdu.startDate = dateMatch[1];
        currentEdu.endDate = dateMatch[2] || dateMatch[1]; // fallback to start year if no end year
      }

      let cleanEduLine = cleanLine;
      if (dateMatch && dateMatch[0]) {
        cleanEduLine = cleanEduLine.replace(dateMatch[0], '').replace(/[(),]/g, '').trim();
      }

      const gpaMatch = line.match(/\b(gpa|cgpa|grade):?\s*([0-9.]+)\b/i) || line.match(/\b([0-9.]+)\s*out of\s*[0-9.]+\b/i);
      if (gpaMatch) {
        currentEdu.gpa = `CGPA ${gpaMatch[2] || gpaMatch[0]}`;
        cleanEduLine = cleanEduLine.replace(gpaMatch[0], '').trim();
      }

      const eduSplitters = [' at ', ' from ', ' - ', ' | ', ', '];
      let matchedSplitter = '';
      for (const sp of eduSplitters) {
        if (cleanEduLine.toLowerCase().includes(sp)) {
          matchedSplitter = sp;
          break;
        }
      }

      if (matchedSplitter) {
        // Use case-insensitive split
        const regex = new RegExp(matchedSplitter, 'i');
        const parts = cleanEduLine.split(regex);
        currentEdu.degree = parts[0].trim();
        currentEdu.institution = parts.slice(1).join(matchedSplitter).trim();
      } else {
        currentEdu.degree = cleanEduLine;
        // Peek at next line
        if (i + 1 < eduLines.length) {
          const nextLine = eduLines[i+1].trim();
          const isNextBullet = /^[•\-\*·o▪➢]/.test(nextLine);
          if (!isNextBullet && !nextLine.toLowerCase().includes('gpa')) {
            currentEdu.institution = nextLine.replace(/^[•\-\*\s]+/, '').trim();
            i++;
          }
        }
      }
    } else {
      const gpaMatch = line.match(/\b(gpa|cgpa|grade):?\s*([0-9.]+)\b/i) || line.match(/\b([0-9.]+)\s*out of\s*[0-9.]+\b/i);
      if (gpaMatch) {
         currentEdu.gpa = `CGPA ${gpaMatch[2] || gpaMatch[0]}`;
      } else if (cleanLine.length < 80 && !currentEdu.institution) {
         currentEdu.institution = cleanLine;
      }
    }
  }
  if (currentEdu) education.push(currentEdu);

  education.forEach(edu => {
    if (!edu.degree) edu.degree = 'BSc / Degree';
    if (!edu.institution) edu.institution = 'Institution / University';
  });

  // 6. Map Languages
  const languages: ResumeData['languages'] = [];
  let langCounter = 1;
  sections.languages.forEach(line => {
    const clean = line.replace(/^[•\-\*\s]+/, '').trim();
    if (!clean) return;

    const fluencyKeywords = ['native', 'fluent', 'conversational', 'intermediate', 'basic', 'proficient', 'bilingual', 'advanced'];
    let fluency = 'Conversational';
    for (const kw of fluencyKeywords) {
      if (clean.toLowerCase().includes(kw)) {
        fluency = kw.charAt(0).toUpperCase() + kw.slice(1);
        break;
      }
    }

    let name = clean;
    for (const kw of fluencyKeywords) {
      const idx = name.toLowerCase().indexOf(kw);
      if (idx !== -1) {
        name = name.substring(0, idx).replace(/[:\-—,]/g, '').trim();
        break;
      }
    }
    if (name.includes(':')) name = name.split(':')[0].trim();

    if (name.length > 2 && name.length < 20) {
      languages.push({
        id: `lang_imported_${langCounter++}`,
        name,
        fluency
      });
    }
  });

  // 7. Map Certifications
  const certifications: ResumeData['certifications'] = [];
  let certCounter = 1;
  sections.certifications.forEach(line => {
    const clean = line.replace(/^[•\-\*\s]+/, '').trim();
    if (clean.length > 3 && clean.length < 80) {
      certifications.push({
        id: `cert_imported_${certCounter++}`,
        name: clean
      });
    }
  });

  // 8. Map Extracurricular Activities
  const extracurricular: ResumeData['extracurricular'] = [];
  let extraCounter = 1;
  sections.activities.forEach(line => {
    const clean = line.replace(/^[•\-\*\s]+/, '').trim();
    if (!clean) return;

    const splitters = [' at ', ' for ', ' - ', ', '];
    let role = clean;
    let organization = 'Organization';
    for (const sp of splitters) {
      if (clean.includes(sp)) {
        const parts = clean.split(sp);
        role = parts[0].trim();
        organization = parts[1].trim();
        break;
      }
    }

    if (role.length > 2 && role.length < 80) {
      extracurricular.push({
        id: `extra_imported_${extraCounter++}`,
        role,
        organization
      });
    }
  });

  // 9. Layout Format Detection
  let detectedType = 'ATS CV';
  const fullTextLower = sections.rawLines.join('\n').toLowerCase();
  if (fullTextLower.includes('mother tongue') || fullTextLower.includes('cefr') || fullTextLower.includes('europass')) {
    detectedType = 'Europass CV';
  } else if (fullTextLower.includes("father's name") || fullTextLower.includes("mother's name") || fullTextLower.includes('religion') || fullTextLower.includes('nationality: bangladeshi')) {
    detectedType = 'Government CV';
  } else if (fullTextLower.includes('united nations') || fullTextLower.includes('personal history profile') || fullTextLower.includes('p11')) {
    detectedType = 'UN CV';
  } else if (sections.rawLines.length < 35 && (fullTextLower.includes('portfolio') || fullTextLower.includes('designer') || fullTextLower.includes('artwork'))) {
    detectedType = 'Creative CV';
  } else if (fullTextLower.includes('executive summary') || fullTextLower.includes('directorship') || fullTextLower.includes('board of directors')) {
    detectedType = 'Corporate CV';
  }

  const baseCVData = {
    personalInfo,
    summary,
    skills,
    experience,
    education,
    languages,
    certifications,
    extracurricular,
    auditEngagements: [],
    keyAchievements: [],
    training: [],
    references: [],
    publications: [],
    researchProjects: [],
    awards: [],
  };

  const confidenceMetrics = calculateConfidence({
    ...baseCVData,
    detectedType
  });

  return {
    ...baseCVData,
    detectedType,
    ...confidenceMetrics
  };
}
