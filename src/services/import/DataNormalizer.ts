/**
 * DataNormalizer.ts
 * 
 * Cleans, sanitizes, and normalizes mapped CV data to ensure consistency, 
 * safe HTML render boundaries (XSS prevention), and standard formats.
 */

import { ResumeData } from '@/types/cv.types';

export function normalizeCVData<T extends ResumeData>(data: T): T {
  return {
    ...data,
    personalInfo: {
      fullName: cleanText(data.personalInfo.fullName || 'Ahmed Rahman'),
      address: cleanText(data.personalInfo.address || ''),
      email: sanitizeEmail(data.personalInfo.email || ''),
      phone: sanitizePhone(data.personalInfo.phone || ''),
      linkedin: sanitizeLink(data.personalInfo.linkedin || ''),
      fatherName: cleanText(data.personalInfo.fatherName || ''),
      motherName: cleanText(data.personalInfo.motherName || ''),
      dateOfBirth: cleanText(data.personalInfo.dateOfBirth || ''),
      gender: cleanText(data.personalInfo.gender || 'Male'),
      maritalStatus: cleanText(data.personalInfo.maritalStatus || 'Single'),
      nationality: cleanText(data.personalInfo.nationality || 'Bangladeshi'),
      religion: cleanText(data.personalInfo.religion || 'Islam'),
      permanentAddress: cleanText(data.personalInfo.permanentAddress || '')
    },
    summary: cleanText(data.summary || ''),
    skills: (data.skills || []).map((sk, idx) => ({
      id: sk.id || `sk_${idx + 1}`,
      category: cleanText(sk.category || 'Core Skill'),
      skills: cleanText(sk.skills || '')
    })),
    experience: (data.experience || []).map((exp, idx) => ({
      id: exp.id || `exp_${idx + 1}`,
      jobTitle: cleanText(exp.jobTitle || 'Officer'),
      company: cleanText(exp.company || 'Company Name'),
      location: cleanText(exp.location || 'Dhaka'),
      startDate: cleanText(exp.startDate || 'Jan 2020'),
      endDate: exp.isCurrent ? '' : cleanText(exp.endDate || 'Present'),
      isCurrent: !!exp.isCurrent,
      responsibilities: (exp.responsibilities || []).map(r => cleanBulletLine(r)).filter(Boolean),
      achievements: (exp.achievements || []).map(a => cleanBulletLine(a)).filter(Boolean)
    })),
    education: (data.education || []).map((edu, idx) => ({
      id: edu.id || `edu_${idx + 1}`,
      degree: cleanText(edu.degree || 'Degree'),
      institution: cleanText(edu.institution || 'Institution'),
      startDate: cleanText(edu.startDate || '2015'),
      endDate: cleanText(edu.endDate || '2019'),
      gpa: cleanText(edu.gpa || '')
    })),
    languages: (data.languages || []).map((lang, idx) => ({
      id: lang.id || `lang_${idx + 1}`,
      name: cleanText(lang.name || ''),
      fluency: cleanText(lang.fluency || 'Conversational')
    })),
    certifications: (data.certifications || []).map((cert, idx) => ({
      id: cert.id || `cert_${idx + 1}`,
      name: cleanText(cert.name || '')
    })),
    extracurricular: (data.extracurricular || []).map((extra, idx) => ({
      id: extra.id || `extra_${idx + 1}`,
      role: cleanText(extra.role || ''),
      organization: cleanText(extra.organization || '')
    }))
  } as T;
}

// Helper: Clean raw text blocks (XSS mitigation and spacing normalization)
function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/<[^>]*>/g, '') // Strip basic HTML tags to prevent XSS injection
    .replace(/\s+/g, ' ')   // Normalize double spaces
    .trim();
}

// Helper: Clean lists responsibilities
function cleanBulletLine(line: string): string {
  if (!line) return '';
  return line
    .replace(/^[•\-\*\s]+/, '') // Strip leading bullet characters
    .replace(/<[^>]*>/g, '')     // Strip HTML
    .replace(/\s+/g, ' ')
    .trim();
}

// Helper: Clean emails
function sanitizeEmail(email: string): string {
  return email.toLowerCase().replace(/[^a-z0-9._%+-@]/g, '').trim();
}

// Helper: Clean phone numbers
function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9+\s\-()]/g, '').trim();
}

// Helper: Clean LinkedIn handles
function sanitizeLink(link: string): string {
  return link.replace(/[^a-zA-Z0-9.\-_/:]/g, '').trim();
}
