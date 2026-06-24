import React from 'react';
import { useCVStore } from '@/store/cvStore';
import { ExecutiveResumeTemplate } from '@/templates/ExecutiveResumeTemplate';
import { CorporateFinanceTemplate } from '@/templates/CorporateFinanceTemplate';
import { PolicyResearchTemplate } from '@/templates/PolicyResearchTemplate';
import { ExportCVActions } from './ExportCVActions';

export const CVPreview: React.FC = () => {
  const { cvData, appearanceSettings, activeTemplateId } = useCVStore();

  return (
    <div className="w-full h-full bg-[#e5e7eb] flex flex-col relative overflow-hidden">
      {/* Preview Toolbar */}
      <div className="h-14 border-b border-gray-300 bg-gray-100 flex justify-between items-center px-6 shrink-0 shadow-sm z-10">
        <div className="text-gray-500 text-xs font-bold flex items-center gap-2 tracking-wider">
          <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
          LIVE ATS PREVIEW
        </div>
        <ExportCVActions />
      </div>
      
      {/* Preview Container */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center items-start custom-scrollbar bg-[#e5e7eb]">
        <div 
          className="origin-top transition-transform duration-300 shadow-xl bg-white relative"
          style={{ transform: `scale(${appearanceSettings.zoomLevel / 100})`, transformOrigin: 'top center' }}
        >
          {appearanceSettings.showPageBreaks && (
            <div className="absolute inset-0 pointer-events-none z-50">
              <div className="w-full border-t-2 border-red-500 border-dashed absolute" style={{ top: '1123px' }}><span className="absolute -top-5 right-2 text-xs font-bold text-red-500 bg-white px-1">Page 2</span></div>
              <div className="w-full border-t-2 border-red-500 border-dashed absolute" style={{ top: '2246px' }}><span className="absolute -top-5 right-2 text-xs font-bold text-red-500 bg-white px-1">Page 3</span></div>
              <div className="w-full border-t-2 border-red-500 border-dashed absolute" style={{ top: '3369px' }}><span className="absolute -top-5 right-2 text-xs font-bold text-red-500 bg-white px-1">Page 4</span></div>
            </div>
          )}
          {activeTemplateId === 'executive' && <ExecutiveResumeTemplate data={cvData} />}
          {activeTemplateId === 'finance' && <CorporateFinanceTemplate data={cvData} />}
          {activeTemplateId === 'research' && <PolicyResearchTemplate data={cvData} />}
        </div>
      </div>
    </div>
  );
};
