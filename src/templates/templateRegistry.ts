import { generateDocx } from '@/exports/docxExporter';
import { generateCorporateFinanceDocx } from '@/exports/CorporateFinanceDOCX';
import { generatePolicyResearchDocx } from '@/exports/PolicyResearchDOCX';
import type { TemplateDefinition, TemplateId, TemplateMetadata } from '@/types/template.types';
import { DEFAULT_TEMPLATE_ID, isTemplateId, normalizeTemplateId } from './templateIds';
import { ExecutiveTemplate } from './executive/ExecutiveTemplate';
import { ExecutivePDF } from './executive/ExecutivePDF';
import { executiveMetadata } from './executive/metadata';
import { ModernTemplate } from './modern/ModernTemplate';
import { ModernPDF } from './modern/ModernPDF';
import { modernMetadata } from './modern/metadata';
import { CorporateTemplate } from './corporate/CorporateTemplate';
import { CorporatePDF } from './corporate/CorporatePDF';
import { corporateMetadata } from './corporate/metadata';
import { GovernmentTemplate } from './government/GovernmentTemplate';
import { GovernmentPDF } from './government/GovernmentPDF';
import { governmentMetadata } from './government/metadata';
import { ModernResearchTemplate } from './modern-research/ModernResearchTemplate';
import { ModernResearchPDF, generateModernResearchDocx } from './modern-research/ModernResearchPDF';
import { modernResearchMetadata } from './modern-research/metadata';


export const templates: Record<TemplateId, TemplateDefinition> = {
  executive: {
    metadata: executiveMetadata,
    Template: ExecutiveTemplate,
    PDFTemplate: ExecutivePDF,
    generateDocx,
  },
  modern: {
    metadata: modernMetadata,
    Template: ModernTemplate,
    PDFTemplate: ModernPDF,
    generateDocx: generatePolicyResearchDocx,
  },
  corporate: {
    metadata: corporateMetadata,
    Template: CorporateTemplate,
    PDFTemplate: CorporatePDF,
    generateDocx: generateCorporateFinanceDocx,
  },
  government: {
    metadata: governmentMetadata,
    Template: GovernmentTemplate,
    PDFTemplate: GovernmentPDF,
    generateDocx,
  },
  'modern-research': {
    metadata: modernResearchMetadata,
    Template: ModernResearchTemplate,
    PDFTemplate: ModernResearchPDF,
    generateDocx: generateModernResearchDocx,
  },
};


export const TEMPLATES: Record<TemplateId, TemplateMetadata> = {
  executive: executiveMetadata,
  modern: modernMetadata,
  corporate: corporateMetadata,
  government: governmentMetadata,
  'modern-research': modernResearchMetadata,
};

export { DEFAULT_TEMPLATE_ID, isTemplateId, normalizeTemplateId };

export function getTemplateDefinition(templateId: string): TemplateDefinition {
  return templates[normalizeTemplateId(templateId)];
}

export function getTemplateMetadataList(): TemplateMetadata[] {
  return Object.values(TEMPLATES);
}

