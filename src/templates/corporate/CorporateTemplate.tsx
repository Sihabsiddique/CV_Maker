import { CorporateFinanceTemplate } from '@/templates/CorporateFinanceTemplate';
import type { ResumeTemplateProps } from '@/types/template.types';

export function CorporateTemplate(props: ResumeTemplateProps) {
  return <CorporateFinanceTemplate {...props} />;
}
