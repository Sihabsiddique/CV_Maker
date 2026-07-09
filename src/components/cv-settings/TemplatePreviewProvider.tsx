import React from 'react';
import type { ResumeData, AppearanceSettings } from '@/types/cv.types';
import { defaultResumeData } from '@/lib/defaultResumeData';
import { sampleResumeData } from '@/lib/sampleResumeData';

export interface TemplatePreviewProviderProps {
  rawData?: ResumeData | null;
  appearanceSettings: AppearanceSettings;
  previewMode?: boolean;
  children: (data: ResumeData, settings: AppearanceSettings) => React.ReactNode;
}

export const mergeResumeData = (rawData?: ResumeData | null, previewMode = false): ResumeData => {
  const baseData = previewMode ? sampleResumeData : (rawData || defaultResumeData);

  return {
    ...defaultResumeData,
    ...baseData,
    personalInfo: {
      ...defaultResumeData.personalInfo,
      ...(baseData.personalInfo || {})
    }
  };
};

export const TemplatePreviewProvider: React.FC<TemplatePreviewProviderProps> = ({
  rawData,
  appearanceSettings,
  previewMode = false,
  children
}) => {
  const finalData = mergeResumeData(rawData, previewMode);
  return <>{children(finalData, appearanceSettings)}</>;
};
