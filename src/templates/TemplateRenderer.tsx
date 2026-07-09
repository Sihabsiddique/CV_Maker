import type { ResumeTemplateProps } from '@/types/template.types';
import { getTemplateDefinition } from './templateRegistry';
import { TemplatePreviewProvider } from '@/components/cv-settings/TemplatePreviewProvider';

export interface TemplateRendererProps extends Omit<ResumeTemplateProps, 'theme' | 'previewMode'> {
  templateId: string;
}

export function TemplateRenderer({ templateId, data, appearanceSettings }: TemplateRendererProps) {
  const template = getTemplateDefinition(templateId);
  const TemplateComponent = template.Template;

  return (
    <TemplatePreviewProvider rawData={data} appearanceSettings={appearanceSettings} previewMode={false}>
      {(mergedData, mergedSettings) => (
        <TemplateComponent
          data={mergedData}
          appearanceSettings={mergedSettings}
          theme={template.metadata.theme}
        />
      )}
    </TemplatePreviewProvider>
  );
}
