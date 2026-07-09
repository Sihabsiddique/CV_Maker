'use client';

import React from 'react';
import { getTemplateMetadataList } from '@/templates/templateRegistry';
import type { TemplateId } from '@/types/template.types';

export interface TemplateSelectorProps {
  activeTemplateId: TemplateId;
  editorMode: 'light' | 'dark';
  onSelectTemplate: (templateId: TemplateId) => void;
}

export function TemplateSelector({ activeTemplateId, editorMode, onSelectTemplate }: TemplateSelectorProps) {
  const templates = getTemplateMetadataList();
  const isDarkMode = editorMode === 'dark';

  return (
    <section className={`flex flex-col gap-4 mb-6 p-6 border rounded-2xl ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'}`} aria-labelledby="template-selector-title">
      <h2 id="template-selector-title" className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        Templates
      </h2>

      <ul className="flex flex-row gap-3 overflow-x-auto whitespace-nowrap pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {templates.map((template) => {
          const isActive = activeTemplateId === template.id;
          
          return (
            <li
              key={template.id}
              onClick={() => onSelectTemplate(template.id)}
              className={`px-5 py-2.5 cursor-pointer rounded-lg transition-all font-medium border ${
                isActive 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                  : isDarkMode 
                    ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700' 
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {template.name}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
