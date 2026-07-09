import React from 'react';
import { useCVStore } from '@/store/cvStore';
import { TemplateSelector } from '@/components/cv-settings/TemplateSelector';

export function CVDesignControls() {
  const activeTemplateId = useCVStore((state) => state.activeTemplateId);
  const editorMode = useCVStore((state) => state.appearanceSettings.editorMode);
  const setTemplate = useCVStore((state) => state.setTemplate);

  return (
    <div className="bg-white p-4 shrink-0">
      <div className="mb-4">
        <h1 className="text-sm font-semibold text-gray-800">CV Design Configuration</h1>
        <p className="text-xs text-gray-500 font-medium">Select a template presentation without changing resume data.</p>
      </div>
      <TemplateSelector activeTemplateId={activeTemplateId} editorMode={editorMode} onSelectTemplate={setTemplate} />
    </div>
  );
}
