import React from 'react';
import { useCVStore } from '@/store/cvStore';

export const ExecutiveSummarySection: React.FC = () => {
  const { ResumeData, updateCVData } = useCVStore();

  return (
    <div className="space-y-4">
      <textarea
        className="w-full p-3 border border-gray-300 rounded h-28 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y"
        value={ResumeData.summary}
        onChange={(e) => updateCVData({ summary: e.target.value })}
        placeholder="Enter your professional summary..."
      />
    </div>
  );
};
