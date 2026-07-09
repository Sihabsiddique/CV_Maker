import { create } from 'zustand';
import { ResumeData, initialResumeData, AppearanceSettings, initialAppearanceSettings } from '@/types/cv.types';
import { DEFAULT_TEMPLATE_ID, normalizeTemplateId } from '@/templates/templateIds';
import type { TemplateId } from '@/types/template.types';
import { presetRegistry } from '@/styles/presets/presetRegistry';

const PRESET_STYLE_KEYS: Array<keyof AppearanceSettings> = [
  'candidateNameSize',
  'candidateNameWeight',
  'contactInfoSize',
  'sectionHeadingSize',
  'sectionHeadingWeight',
  'bodyTextSize',
  'experienceDescriptionSize',
  'nameColor',
  'headingColor',
  'bodyColor',
  'borderColor',
  'dividerColor',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'sectionGap',
  'paragraphGap',
  'lineHeight',
  'iconSize',
  'headerLayout',
];

interface CVState {
  ResumeData: ResumeData;
  appearanceSettings: AppearanceSettings;
  isGeneratingPDF: boolean;
  activeTemplateId: TemplateId;
  basePreset: string;
  customOverrides: Partial<AppearanceSettings>;
  updateCVData: (data: Partial<ResumeData>) => void;
  updateAppearanceSettings: (settings: Partial<AppearanceSettings>) => void;
  resetAppearanceSettings: () => void;
  setGeneratingPDF: (isGenerating: boolean) => void;
  setTemplate: (templateId: string) => void;
  setActivePreset: (presetId: string) => void;
}

export const useCVStore = create<CVState>((set) => ({
  ResumeData: initialResumeData,
  appearanceSettings: initialAppearanceSettings,
  isGeneratingPDF: false,
  activeTemplateId: DEFAULT_TEMPLATE_ID,
  basePreset: 'default',
  customOverrides: {},
  updateCVData: (data) => set((state) => {
    const isUnchanged = Object.keys(data).every(
      (key) => JSON.stringify(state.ResumeData[key as keyof ResumeData]) === JSON.stringify(data[key as keyof ResumeData])
    );
    if (isUnchanged) return state;
    return { ResumeData: { ...state.ResumeData, ...data } };
  }),
  updateAppearanceSettings: (settings) => set((state) => {
    const newOverrides = { ...state.customOverrides };
    (Object.keys(settings) as Array<keyof AppearanceSettings>).forEach((key) => {
      if (PRESET_STYLE_KEYS.includes(key)) {
        newOverrides[key] = settings[key] as never;
      }
    });

    return {
      customOverrides: newOverrides,
      appearanceSettings: {
        ...state.appearanceSettings,
        ...settings,
      },
    };
  }),
  resetAppearanceSettings: () => set(() => {
    const preset = presetRegistry['default'];
    return {
      basePreset: 'default',
      customOverrides: {},
      appearanceSettings: {
        ...initialAppearanceSettings,
        candidateNameSize: preset.nameFontSize,
        candidateNameWeight: preset.candidateNameWeight,
        contactInfoSize: preset.contactFontSize,
        sectionHeadingSize: preset.sectionHeadingSize,
        sectionHeadingWeight: preset.sectionHeadingWeight,
        bodyTextSize: preset.bodyTextSize,
        experienceDescriptionSize: preset.experienceDescriptionSize,
        
        nameColor: preset.nameColor,
        headingColor: preset.headingColor,
        bodyColor: preset.bodyColor,
        
        borderColor: preset.borderColor,
        dividerColor: preset.dividerColor,
        
        marginTop: preset.marginTop,
        marginBottom: preset.marginBottom,
        marginLeft: preset.marginLeft,
        marginRight: preset.marginRight,

        sectionGap: preset.sectionGap,
        paragraphGap: preset.paragraphGap,
        lineHeight: preset.lineHeight,
        iconSize: preset.iconSize,
        headerLayout: preset.headerLayout,
      },
    };
  }),
  setGeneratingPDF: (isGenerating) => set({ isGeneratingPDF: isGenerating }),
  setTemplate: (templateId) => set({ activeTemplateId: normalizeTemplateId(templateId) }),
  setActivePreset: (presetId) => set((state) => {
    const preset = presetRegistry[presetId];
    if (!preset) return state;

    return {
      basePreset: presetId,
      customOverrides: {},
      appearanceSettings: {
        ...state.appearanceSettings,
        candidateNameSize: preset.nameFontSize,
        candidateNameWeight: preset.candidateNameWeight,
        contactInfoSize: preset.contactFontSize,
        sectionHeadingSize: preset.sectionHeadingSize,
        sectionHeadingWeight: preset.sectionHeadingWeight,
        bodyTextSize: preset.bodyTextSize,
        experienceDescriptionSize: preset.experienceDescriptionSize,
        
        nameColor: preset.nameColor,
        headingColor: preset.headingColor,
        bodyColor: preset.bodyColor,
        
        borderColor: preset.borderColor,
        dividerColor: preset.dividerColor,
        
        marginTop: preset.marginTop,
        marginBottom: preset.marginBottom,
        marginLeft: preset.marginLeft,
        marginRight: preset.marginRight,

        sectionGap: preset.sectionGap,
        paragraphGap: preset.paragraphGap,
        lineHeight: preset.lineHeight,
        iconSize: preset.iconSize,
        headerLayout: preset.headerLayout,
      }
    };
  }),
}));
