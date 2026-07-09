import { ExecutiveResumeTemplate } from '@/templates/ExecutiveResumeTemplate';
import type { ResumeTemplateProps } from '@/types/template.types';

export function ExecutiveTemplate(props: ResumeTemplateProps) {
  return <ExecutiveResumeTemplate {...props} />;
}
