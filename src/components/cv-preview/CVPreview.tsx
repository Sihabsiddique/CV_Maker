import React, { useState, useEffect, useRef } from 'react';
import { useCVStore } from '@/store/cvStore';
import { ExecutiveResumeTemplate } from '@/templates/ExecutiveResumeTemplate';
import { CorporateFinanceTemplate } from '@/templates/CorporateFinanceTemplate';
import { PolicyResearchTemplate } from '@/templates/PolicyResearchTemplate';
import { ExportCVActions } from './ExportCVActions';

interface CVPreviewProps {
  isMobileDrawer?: boolean;
}

export const CVPreview: React.FC<CVPreviewProps> = ({ isMobileDrawer = false }) => {
  const { cvData, appearanceSettings, activeTemplateId } = useCVStore();
  const [containerWidth, setContainerWidth] = useState(0);
  const [templateHeight, setTemplateHeight] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const templateRef = useRef<HTMLDivElement>(null);

  // Measure container width for auto-fit scaling on load/resize
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    resizeObserver.observe(containerRef.current);
    setContainerWidth(containerRef.current.clientWidth);
    return () => resizeObserver.disconnect();
  }, []);

  // Measure scrollHeight of the actual template to adjust the visual container bounds
  useEffect(() => {
    if (!templateRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setTemplateHeight(entry.target.scrollHeight);
      }
    });
    resizeObserver.observe(templateRef.current);
    setTemplateHeight(templateRef.current.scrollHeight);
    return () => resizeObserver.disconnect();
  }, [cvData, activeTemplateId]);

  // Touch handler to detect double taps for zooming in/out on mobile viewports
  const lastTapRef = useRef(0);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isMobileDrawer) return;
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      e.preventDefault();
      setIsZoomed((prev) => !prev);
    }
    lastTapRef.current = now;
  };

  // Determine scaling multiplier
  let computedScale = appearanceSettings.zoomLevel / 100;
  if (isMobileDrawer) {
    if (isZoomed) {
      computedScale = 1.0; // Zoomed in 1:1 view
    } else if (containerWidth > 0) {
      // Auto-fit with padding margins (16px left + 16px right)
      computedScale = (containerWidth - 32) / 794;
    } else {
      computedScale = 0.45;
    }
  }

  const wrapperHeight = templateHeight * computedScale;

  return (
    <div className="w-full h-full bg-[#e5e7eb] flex flex-col relative overflow-hidden">
      {/* Preview Toolbar (Hidden in mobile drawer to prevent duplicate buttons) */}
      {!isMobileDrawer && (
        <div className="h-14 border-b border-gray-300 bg-gray-100 flex justify-between items-center px-6 shrink-0 shadow-sm z-10">
          <div className="text-gray-500 text-xs font-bold flex items-center gap-2 tracking-wider">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
            LIVE ATS PREVIEW
          </div>
          <ExportCVActions />
        </div>
      )}
      
      {/* Preview Container */}
      <div 
        ref={containerRef}
        onTouchEnd={handleTouchEnd}
        className={`flex-1 p-4 md:p-8 flex justify-center items-start custom-scrollbar bg-[#e5e7eb] ${
          isMobileDrawer 
            ? `overflow-y-auto ${isZoomed ? 'overflow-x-auto' : 'overflow-x-hidden'}`
            : 'overflow-auto'
        }`}
      >
        <div 
          style={{ 
            height: templateHeight > 0 ? `${wrapperHeight}px` : 'auto', 
            width: isMobileDrawer && !isZoomed ? '100%' : '794px', 
            overflow: 'hidden', 
            display: 'flex', 
            justifyContent: 'center',
            minHeight: '297mm'
          }}
          className="transition-all duration-300 ease-out"
        >
          <div 
            ref={templateRef}
            className="origin-top shadow-xl bg-white relative shrink-0"
            style={{ 
              width: '794px',
              transform: `scale(${computedScale})`, 
              transformOrigin: 'top center',
            }}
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
    </div>
  );
};
