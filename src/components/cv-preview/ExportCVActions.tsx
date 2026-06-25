import React, { useState } from 'react';
import { useCVStore } from '@/store/cvStore';
import { pdf } from '@react-pdf/renderer';
import { Packer } from 'docx';
import { saveAs } from 'file-saver';
import { toast } from 'sonner';
import { FileDown, FileText, Loader2 } from 'lucide-react';
import { PDFExporter } from '@/exports/pdfExporter';
import { CorporateFinancePDF } from '@/exports/CorporateFinancePDF';
import { PolicyResearchPDF } from '@/exports/PolicyResearchPDF';
import { generateDocx } from '@/exports/docxExporter';
import { generateCorporateFinanceDocx } from '@/exports/CorporateFinanceDOCX';
import { generatePolicyResearchDocx } from '@/exports/PolicyResearchDOCX';

export const ExportCVActions: React.FC = () => {
  const { cvData, appearanceSettings, activeTemplateId } = useCVStore();
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingDOCX, setIsExportingDOCX] = useState(false);

  const handleDownloadPDF = async () => {
    if (isExportingPDF || isExportingDOCX) return;
    setIsExportingPDF(true);
    try {
      let documentComponent = <PDFExporter data={cvData} settings={appearanceSettings} />;
      if (activeTemplateId === 'finance') {
        documentComponent = <CorporateFinancePDF data={cvData} settings={appearanceSettings} />;
      } else if (activeTemplateId === 'research') {
        documentComponent = <PolicyResearchPDF data={cvData} settings={appearanceSettings} />;
      }

      const blob = await pdf(documentComponent).toBlob();
      const filename = `${(cvData.personalInfo.fullName || 'Michael_Anderson').replace(/\s+/g, '_')}_CV.pdf`;
      
      saveAs(blob, filename);
      toast.success("PDF downloaded successfully");
    } catch (error) {
      console.error('PDF Export Audit Error:', error);
      toast.error("PDF generation failed");
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleDownloadDOCX = async () => {
    if (isExportingPDF || isExportingDOCX) return;
    setIsExportingDOCX(true);
    try {
      let doc;
      if (activeTemplateId === 'finance') {
        doc = generateCorporateFinanceDocx(cvData, appearanceSettings);
      } else if (activeTemplateId === 'research') {
        doc = generatePolicyResearchDocx(cvData, appearanceSettings);
      } else {
        doc = generateDocx(cvData, appearanceSettings);
      }
      
      const blob = await Packer.toBlob(doc);
      const filename = `${(cvData.personalInfo.fullName || 'Michael_Anderson').replace(/\s+/g, '_')}_CV.docx`;
      
      saveAs(blob, filename);
      toast.success("DOCX downloaded successfully");
    } catch (error) {
      console.error('DOCX Export Audit Error:', error);
      toast.error("DOCX generation failed");
    } finally {
      setIsExportingDOCX(false);
    }
  };

  return (
    <div className="flex flex-row items-center gap-3 w-full sm:w-auto justify-stretch sm:justify-start relative">
      <button
        onClick={handleDownloadDOCX}
        disabled={isExportingPDF || isExportingDOCX}
        className={`flex-1 sm:flex-initial h-[48px] sm:h-auto px-4 py-3 sm:py-1.5 bg-white border border-gray-300 text-gray-700 text-sm sm:text-xs font-bold rounded-[12px] sm:rounded shadow-sm transition-all duration-200 flex items-center justify-center gap-1.5 min-h-[44px] ${
          isExportingDOCX ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-50 active:scale-95 cursor-pointer'
        }`}
      >
        {isExportingDOCX ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Generating DOCX...
          </>
        ) : (
          <>
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            Download DOCX
          </>
        )}
      </button>

      <button
        onClick={handleDownloadPDF}
        disabled={isExportingPDF || isExportingDOCX}
        className={`flex-1 sm:flex-initial h-[48px] sm:h-auto px-4 py-3 sm:py-1.5 bg-black text-white text-sm sm:text-xs font-bold rounded-[12px] sm:rounded shadow-sm transition-all duration-200 flex items-center justify-center gap-1.5 min-h-[44px] ${
          isExportingPDF ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800 active:scale-95 cursor-pointer'
        }`}
      >
        {isExportingPDF ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
            Generating PDF...
          </>
        ) : (
          <>
            <FileDown className="w-3.5 h-3.5 text-white" />
            Download PDF
          </>
        )}
      </button>
    </div>
  );
};
