import type { TemplateId } from '@/types/template.types';

export const DEFAULT_TEMPLATE_ID: TemplateId = 'executive';

const templateIds: TemplateId[] = ['executive', 'modern', 'corporate', 'government', 'modern-research'];

const legacyTemplateAliases: Record<string, TemplateId> = {
  finance: 'corporate',
  research: 'modern',
};

export function isTemplateId(templateId: string): templateId is TemplateId {
  return templateIds.includes(templateId as TemplateId);
}

export function normalizeTemplateId(templateId: string): TemplateId {
  if (isTemplateId(templateId)) {
    return templateId;
  }

  return legacyTemplateAliases[templateId] || DEFAULT_TEMPLATE_ID;
}
