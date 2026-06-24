/**
 * DocumentStructureAnalyzer.ts
 * 
 * Analyzes raw CV text, detects section headings, identifies global candidate metadata 
 * (emails, phones, LinkedIn URLs, addresses), and splits the document into structured section blocks.
 */

export interface AnalyzedSections {
  profile: {
    fullName: string;
    email: string;
    phone: string;
    linkedin: string;
    address: string;
    fatherName?: string;
    motherName?: string;
    dateOfBirth?: string;
    gender?: string;
    maritalStatus?: string;
    nationality?: string;
    religion?: string;
    permanentAddress?: string;
  };
  summary: string[];
  skills: string[];
  experience: string[];
  education: string[];
  certifications: string[];
  languages: string[];
  activities: string[];
  additionalInfo: string[];
  rawLines: string[];
  headingIndices: Array<{ key: string; index: number; heading: string }>;
  unmappedLines: string[];
}

export function analyzeDocumentStructure(rawText: string, filename: string): AnalyzedSections {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  
  // 1. Metadata regex patterns
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = rawText.match(emailRegex) || [];
  const email = emails[0] || '';
  
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,9}/g;
  const phones = rawText.match(phoneRegex) || [];
  const phone = phones.filter(p => p.replace(/[^0-9]/g, '').length >= 7)[0] || '';
  
  const linkedinRegex = /(?:linkedin\.com\/in\/[a-zA-Z0-9_-]+)/i;
  const linkedinMatch = rawText.match(linkedinRegex);
  const linkedin = linkedinMatch ? linkedinMatch[0] : '';
  
  // Name Extraction
  let fullName = '';
  for (const line of lines.slice(0, 8)) {
    const clean = line.toLowerCase();
    if (
      !clean.includes('@') &&
      !clean.match(/\+?\d{4,}/) &&
      !clean.includes('cv') &&
      !clean.includes('resume') &&
      !clean.includes('curriculum') &&
      !clean.includes('portfolio') &&
      !/^(experience|education|skills|summary|profile|about|contact|address)/i.test(clean) &&
      line.length > 2 &&
      line.length < 40
    ) {
      fullName = line;
      break;
    }
  }
  if (!fullName) {
    const cleanName = filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ').replace(/(cv|resume)/gi, '').trim();
    fullName = cleanName || 'Extracted Candidate';
  }
  
  // Address Extraction
  let address = '';
  const addressKeywords = ['street', 'road', 'avenue', 'lane', 'house', 'flat', 'apt', 'block', 'dhaka', 'london', 'comilla', 'uk', 'bangladesh', 'usa', 'ny', 'ca', 'permanent'];
  for (const line of lines.slice(0, 15)) {
    const clean = line.toLowerCase();
    if (
      addressKeywords.some(kw => clean.includes(kw)) &&
      !clean.includes('@') &&
      !clean.includes('linkedin.com') &&
      line !== fullName &&
      line.length > 5 &&
      line.length < 80
    ) {
      address = line;
      break;
    }
  }
  if (!address) {
    for (const line of lines.slice(0, 10)) {
      if (line.includes('|')) {
        const parts = line.split('|').map(p => p.trim());
        const candidate = parts.find(p => addressKeywords.some(kw => p.toLowerCase().includes(kw)));
        if (candidate) {
          address = candidate;
          break;
        }
      }
    }
  }
  
  // Government/Additional Fields
  let fatherName = '';
  let motherName = '';
  let dateOfBirth = '';
  let gender = '';
  let maritalStatus = '';
  let nationality = '';
  let religion = '';
  let permanentAddress = '';
  
  lines.forEach(line => {
    const clean = line.replace(/[^a-zA-Z0-9 :]/g, '').trim();
    const lower = clean.toLowerCase();
    if (lower.startsWith('father name') || lower.startsWith('fathers name')) fatherName = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('mother name') || lower.startsWith('mothers name')) motherName = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('date of birth') || lower.startsWith('dob')) dateOfBirth = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('gender') || lower.startsWith('sex')) gender = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('marital status') || lower.startsWith('marriage')) maritalStatus = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('nationality')) nationality = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('religion')) religion = clean.split(':')[1]?.trim() || '';
    if (lower.startsWith('permanent address')) permanentAddress = clean.split(':')[1]?.trim() || '';
  });
  
  // 2. Heading Detection Rules
  const checkHeading = (line: string): string | null => {
    const clean = line.toLowerCase().replace(/[^a-z ]/g, '').trim();
    if (line.length > 50) return null;
    
    // Experience variants
    if (/^(work experience|experience|professional experience|employment history|career history|work history|employment|positions held|career experience)$/.test(clean)) {
      return 'experience';
    }
    // Education variants
    if (/^(education|education and training|academic background|academic qualification|academic qualifications|educational background|educational qualifications)$/.test(clean)) {
      return 'education';
    }
    // Summary variants
    if (/^(summary|professional summary|career summary|objective|profile|about me|about|career objective|professional objective|overview|personal profile)$/.test(clean)) {
      return 'summary';
    }
    // Skills variants
    if (/^(skills|technical skills|key skills|competencies|professional skills|expertise|core competencies|abilities|skill set)$/.test(clean)) {
      return 'skills';
    }
    // Languages variants
    if (/^(languages|language proficiency|language|linguistic skills|languages known)$/.test(clean)) {
      return 'languages';
    }
    // Certifications variants
    if (/^(certifications|licenses|courses|professional certifications|certificates|training|awards)$/.test(clean)) {
      return 'certifications';
    }
    // Extracurricular variants
    if (/^(extracurricular activities|extracurricular|activities|volunteer work|interests|hobbies|hobbies and interests|volunteer experience|community involvement)$/.test(clean)) {
      return 'activities';
    }
    // Additional Info (like Govt personal details list)
    if (/^(personal details|personal information|additional information|other details|biodata|bio data)$/.test(clean)) {
      return 'additionalInfo';
    }
    // References
    if (/^(references|referees|reference)$/.test(clean)) {
      return 'references';
    }
    
    return null;
  };
  
  // Find headings indices
  const headingIndices: Array<{ key: string; index: number; heading: string }> = [];
  for (let i = 0; i < lines.length; i++) {
    const key = checkHeading(lines[i]);
    if (key) {
      headingIndices.push({ key, index: i, heading: lines[i] });
    }
  }
  
  // Initialize structured segments
  const segments: Record<string, string[]> = {
    summary: [],
    skills: [],
    experience: [],
    education: [],
    certifications: [],
    languages: [],
    activities: [],
    additionalInfo: []
  };
  
  const mappedIndices = new Set<number>();
  
  // Distribute lines between headings
  for (let h = 0; h < headingIndices.length; h++) {
    const start = headingIndices[h].index + 1;
    const end = h + 1 < headingIndices.length ? headingIndices[h+1].index : lines.length;
    const key = headingIndices[h].key;
    
    // Add heading index and contents indices to mapped list
    mappedIndices.add(headingIndices[h].index);
    for (let idx = start; idx < end; idx++) {
      mappedIndices.add(idx);
    }
    
    // Skip reference content
    if (key === 'references') continue;
    
    if (segments[key]) {
      segments[key].push(...lines.slice(start, end));
    }
  }
  
  // Collect unmapped lines
  const unmappedLines: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!mappedIndices.has(i)) {
      unmappedLines.push(lines[i]);
    }
  }
  
  // Contextual fallback for summary (Intro lines before first heading that aren't metadata)
  if (segments.summary.length === 0 && headingIndices.length > 0) {
    const firstHeadingIndex = headingIndices[0].index;
    const introLines = lines.slice(0, firstHeadingIndex).filter(line => {
      const lower = line.toLowerCase();
      return (
        line !== fullName &&
        line !== address &&
        !lower.includes('@') &&
        !line.match(/\+?\d{4,}/) &&
        !lower.includes('linkedin')
      );
    });
    segments.summary = introLines;
    introLines.forEach((_, idx) => mappedIndices.add(idx));
  }
  
  return {
    profile: {
      fullName,
      email,
      phone,
      linkedin,
      address,
      fatherName: fatherName || undefined,
      motherName: motherName || undefined,
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || undefined,
      maritalStatus: maritalStatus || undefined,
      nationality: nationality || undefined,
      religion: religion || undefined,
      permanentAddress: permanentAddress || undefined
    },
    summary: segments.summary,
    skills: segments.skills,
    experience: segments.experience,
    education: segments.education,
    certifications: segments.certifications,
    languages: segments.languages,
    activities: segments.activities,
    additionalInfo: segments.additionalInfo,
    rawLines: lines,
    headingIndices,
    unmappedLines
  };
}
