import { PolicyResearchPDF } from '@/exports/PolicyResearchPDF';
import type { ResumeTemplateProps } from '@/types/template.types';

export function ModernPDF({ data, appearanceSettings }: ResumeTemplateProps) {
  return <PolicyResearchPDF data={data} settings={appearanceSettings} />;
}
