import { CorporateFinancePDF } from '@/exports/CorporateFinancePDF';
import type { ResumeTemplateProps } from '@/types/template.types';

export function CorporatePDF({ data, appearanceSettings }: ResumeTemplateProps) {
  return <CorporateFinancePDF data={data} settings={appearanceSettings} />;
}
