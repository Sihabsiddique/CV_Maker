"use client";

import React, { useEffect, useState } from 'react';
import { ProfessionalCVEditor } from '@/components/cv-editor/ProfessionalCVEditor';
import { CVPreview } from '@/components/cv-preview/CVPreview';
import { ExportCVActions } from '@/components/cv-preview/ExportCVActions';

export default function CVEditorPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState(false);

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => cancelAnimationFrame(handle);
  }, []);

  // Lock background body scroll when mobile preview drawer is active
  useEffect(() => {
    if (isMobilePreviewOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100dvh';
    } else {
      document.body.style.overflow = '';
      document.body.style.height = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, [isMobilePreviewOpen]);

  if (!mounted) return null;

  return (
    <div className="flex h-[100dvh] w-full bg-[#f3f4f6] overflow-hidden font-sans text-sm relative">
      
      {/* Tablet Tabs Header (Visible on md, hidden on lg desktop) */}
      <div className="hidden md:flex lg:hidden absolute top-0 left-0 w-full z-50 bg-white border-b border-gray-200">
         <div className="flex w-full">
            <button onClick={() => setActiveTab('editor')} className={`flex-1 py-3 font-semibold ${activeTab === 'editor' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>Editor</button>
            <button onClick={() => setActiveTab('preview')} className={`flex-1 py-3 font-semibold ${activeTab === 'preview' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>Live Preview</button>
         </div>
      </div>

      {/* Editor Panel */}
      <div className={`w-full lg:w-[45%] h-full bg-white flex flex-col z-10 lg:shadow-lg pt-0 md:pt-[45px] lg:pt-0 ${activeTab === 'preview' ? 'hidden lg:flex' : 'flex'}`}>
        <ProfessionalCVEditor />
      </div>

      {/* Preview Panel */}
      <div className={`w-full lg:w-[55%] h-full flex flex-col relative overflow-hidden pt-0 md:pt-[45px] lg:pt-0 ${activeTab === 'editor' ? 'hidden lg:flex' : 'flex'}`}>
        <CVPreview />
      </div>

      {/* Mobile Floating Action Button */}
      <button 
        onClick={() => setIsMobilePreviewOpen(true)}
        className="md:hidden fixed bottom-20 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full shadow-xl flex items-center justify-center z-50 hover:bg-blue-700 active:scale-95 transition-transform"
      >
        <svg xmlns="http://www.w3.org/polymorph/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
      </button>

      {/* Mobile Sticky Export Bar */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-3 z-40 flex items-center justify-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <ExportCVActions />
      </div>

      {/* Mobile Full Screen Preview Drawer/Modal */}
      {isMobilePreviewOpen && (
        <div className="md:hidden fixed inset-0 z-[100] bg-white flex flex-col animate-in slide-in-from-bottom-full duration-300">
           {/* Sticky Header */}
           <div className="h-14 border-b flex justify-between items-center px-4 shrink-0 bg-white shadow-sm z-20 sticky top-0">
             <span className="font-bold text-base tracking-tight text-gray-900">Preview</span>
             <button 
               onClick={() => setIsMobilePreviewOpen(false)} 
               className="min-h-[44px] px-4 py-2 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-800 rounded-[12px] font-bold text-sm transition active:scale-95 cursor-pointer flex items-center justify-center"
             >
               Close
             </button>
           </div>
           
           {/* Scrollable PDF Preview Container */}
           <div className="flex-1 overflow-hidden relative">
              <CVPreview isMobileDrawer={true} />
           </div>

           {/* Sticky Footer */}
           <div className="flex-none bg-white border-t border-gray-200 p-4 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] sticky bottom-0">
             <ExportCVActions />
           </div>
        </div>
      )}

    </div>
  );
}
