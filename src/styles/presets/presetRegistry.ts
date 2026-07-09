import { ResumeAppearancePreset } from './types';
import { DefaultPreset } from './DefaultPreset';
import { CompactPreset } from './CompactPreset';
import { ProfessionalPreset } from './ProfessionalPreset';
import { GovernmentPreset } from './GovernmentPreset';
import { ModernPreset } from './ModernPreset';

export const presetRegistry: Record<string, ResumeAppearancePreset> = {
  default: DefaultPreset,
  compact: CompactPreset,
  professional: ProfessionalPreset,
  government: GovernmentPreset,
  modern: ModernPreset,
};

export * from './types';
export { DefaultPreset } from './DefaultPreset';
export { CompactPreset } from './CompactPreset';
export { ProfessionalPreset } from './ProfessionalPreset';
export { GovernmentPreset } from './GovernmentPreset';
export { ModernPreset } from './ModernPreset';
