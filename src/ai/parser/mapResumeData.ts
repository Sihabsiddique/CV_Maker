import type {
  AcademicQualification,
  AuditEngagement,
  Award,
  CandidateProfile,
  Competency,
  ExtracurricularActivity,
  KeyAchievement,
  LanguageProficiency,
  ProfessionalCertification,
  ProfessionalExperience,
  Publication,
  Reference,
  ResearchProject,
  ResumeData,
  Training,
} from "@/types/cv.types";

/**
 * Coerces the raw JSON object returned by the model into a strictly-typed
 * ResumeData value.
 *
 * Design intent: the parser must never hallucinate or invent data. Only fields
 * the model actually detected are preserved; anything absent collapses to an
 * empty string or empty array (structural defaults, not fabricated content).
 * Item ids are structural — they are assigned locally per section index rather
 * than trusted from the model output — so they cannot introduce phantom data.
 */

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Reads a string field, returning '' when the field is absent or non-string. */
function str(source: JsonRecord, key: string): string {
  const value = source[key];
  return typeof value === "string" ? value.trim() : "";
}

/** Reads an optional string field, omitted from the result when absent/empty. */
function optionalStr(source: JsonRecord, key: string): string | undefined {
  const value = source[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function bool(source: JsonRecord, key: string): boolean {
  return source[key] === true;
}

/** Reads an array of strings, dropping any non-string or blank entries. */
function strArray(source: JsonRecord, key: string): string[] {
  const value = source[key];
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

/** Reads an array of objects, returning [] for any non-array or non-object shape. */
function recordArray(source: JsonRecord, key: string): JsonRecord[] {
  const value = source[key];
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord);
}

function mapPersonalInfo(raw: unknown): CandidateProfile {
  const source = isRecord(raw) ? raw : {};
  const profile: CandidateProfile = {
    fullName: str(source, "fullName"),
    address: str(source, "address"),
    email: str(source, "email"),
    phone: str(source, "phone"),
  };

  const optionalKeys = [
    "linkedin",
    "fatherName",
    "motherName",
    "dateOfBirth",
    "gender",
    "maritalStatus",
    "nationality",
    "religion",
    "permanentAddress",
  ] as const;

  for (const key of optionalKeys) {
    const value = optionalStr(source, key);
    if (value !== undefined) profile[key] = value;
  }

  return profile;
}

function mapSkills(items: JsonRecord[]): Competency[] {
  return items.map((item, index) => ({
    id: `sk-${index + 1}`,
    category: str(item, "category"),
    skills: str(item, "skills"),
  }));
}

function mapExperience(items: JsonRecord[]): ProfessionalExperience[] {
  return items.map((item, index) => ({
    id: `exp-${index + 1}`,
    jobTitle: str(item, "jobTitle"),
    company: str(item, "company"),
    location: str(item, "location"),
    startDate: str(item, "startDate"),
    endDate: str(item, "endDate"),
    isCurrent: bool(item, "isCurrent"),
    responsibilities: strArray(item, "responsibilities"),
    achievements: strArray(item, "achievements"),
  }));
}

function mapEducation(items: JsonRecord[]): AcademicQualification[] {
  return items.map((item, index) => {
    const entry: AcademicQualification = {
      id: `edu-${index + 1}`,
      degree: str(item, "degree"),
      institution: str(item, "institution"),
      startDate: str(item, "startDate"),
      endDate: str(item, "endDate"),
    };
    const gpa = optionalStr(item, "gpa");
    if (gpa !== undefined) entry.gpa = gpa;
    return entry;
  });
}

function mapLanguages(items: JsonRecord[]): LanguageProficiency[] {
  return items.map((item, index) => ({
    id: `lang-${index + 1}`,
    name: str(item, "name"),
    fluency: str(item, "fluency"),
  }));
}

function mapExtracurricular(items: JsonRecord[]): ExtracurricularActivity[] {
  return items.map((item, index) => ({
    id: `ext-${index + 1}`,
    role: str(item, "role"),
    organization: str(item, "organization"),
  }));
}

function mapCertifications(items: JsonRecord[]): ProfessionalCertification[] {
  return items.map((item, index) => ({
    id: `cert-${index + 1}`,
    name: str(item, "name"),
  }));
}

function mapAuditEngagements(items: JsonRecord[]): AuditEngagement[] {
  return items.map((item, index) => ({
    id: `audit-${index + 1}`,
    client: str(item, "client"),
    industry: str(item, "industry"),
    role: str(item, "role"),
    description: str(item, "description"),
  }));
}

function mapKeyAchievements(items: JsonRecord[]): KeyAchievement[] {
  return items.map((item, index) => ({
    id: `ach-${index + 1}`,
    description: str(item, "description"),
  }));
}

function mapTraining(items: JsonRecord[]): Training[] {
  return items.map((item, index) => ({
    id: `train-${index + 1}`,
    name: str(item, "name"),
    institution: str(item, "institution"),
    year: str(item, "year"),
  }));
}

function mapReferences(items: JsonRecord[]): Reference[] {
  return items.map((item, index) => ({
    id: `ref-${index + 1}`,
    name: str(item, "name"),
    position: str(item, "position"),
    company: str(item, "company"),
    contact: str(item, "contact"),
  }));
}

function mapPublications(items: JsonRecord[]): Publication[] {
  return items.map((item, index) => {
    const entry: Publication = {
      id: `pub-${index + 1}`,
      title: str(item, "title"),
      authors: str(item, "authors"),
      journal: str(item, "journal"),
      year: str(item, "year"),
    };
    const link = optionalStr(item, "link");
    if (link !== undefined) entry.link = link;
    return entry;
  });
}

function mapResearchProjects(items: JsonRecord[]): ResearchProject[] {
  return items.map((item, index) => ({
    id: `res-${index + 1}`,
    title: str(item, "title"),
    role: str(item, "role"),
    institution: str(item, "institution"),
    description: str(item, "description"),
    year: str(item, "year"),
  }));
}

function mapAwards(items: JsonRecord[]): Award[] {
  return items.map((item, index) => ({
    id: `award-${index + 1}`,
    name: str(item, "name"),
    issuer: str(item, "issuer"),
    year: str(item, "year"),
  }));
}

/**
 * Maps an unvalidated JSON value (the model's response) to a complete
 * ResumeData object. Missing sections resolve to empty arrays and missing
 * scalar fields to empty strings — never fabricated content.
 *
 * @param raw Parsed JSON returned by the model.
 * @returns A schema-valid ResumeData containing only detected fields.
 */
export function mapResumeData(raw: unknown): ResumeData {
  const source = isRecord(raw) ? raw : {};

  return {
    personalInfo: mapPersonalInfo(source["personalInfo"]),
    summary: str(source, "summary"),
    skills: mapSkills(recordArray(source, "skills")),
    experience: mapExperience(recordArray(source, "experience")),
    education: mapEducation(recordArray(source, "education")),
    languages: mapLanguages(recordArray(source, "languages")),
    extracurricular: mapExtracurricular(recordArray(source, "extracurricular")),
    certifications: mapCertifications(recordArray(source, "certifications")),
    auditEngagements: mapAuditEngagements(
      recordArray(source, "auditEngagements"),
    ),
    keyAchievements: mapKeyAchievements(recordArray(source, "keyAchievements")),
    training: mapTraining(recordArray(source, "training")),
    references: mapReferences(recordArray(source, "references")),
    publications: mapPublications(recordArray(source, "publications")),
    researchProjects: mapResearchProjects(
      recordArray(source, "researchProjects"),
    ),
    awards: mapAwards(recordArray(source, "awards")),
    profilePhoto: null,
  };
}
