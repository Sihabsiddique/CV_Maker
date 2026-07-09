import { PDFExporter } from '@/exports/pdfExporter';
import type { ResumeTemplateProps } from '@/types/template.types';

export function ExecutivePDF({ data, appearanceSettings }: ResumeTemplateProps) {
  return <PDFExporter data={data} settings={appearanceSettings} />;
}
