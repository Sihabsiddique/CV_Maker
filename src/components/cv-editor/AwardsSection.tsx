import React from 'react';
import { useCVStore } from '@/store/cvStore';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const AwardsSection: React.FC = () => {
  const { ResumeData, updateCVData } = useCVStore();

  const addAward = () => {
    updateCVData({
      awards: [
        ...ResumeData.awards,
        { id: generateId(), name: '', issuer: '', year: '' }
      ]
    });
  };

  const updateAward = (id: string, field: string, value: string) => {
    const updated = ResumeData.awards.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    updateCVData({ awards: updated });
  };

  const removeAward = (id: string) => {
    updateCVData({
      awards: ResumeData.awards.filter(item => item.id !== id)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-2">
        <button
          onClick={addAward}
          className="text-blue-600 text-xs font-semibold hover:underline cursor-pointer"
        >
          + Add Award
        </button>
      </div>
      {ResumeData.awards.map((item) => (
        <div key={item.id} className="p-4 bg-gray-50 border border-gray-200 rounded relative grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => removeAward(item.id)}
            className="absolute top-2 right-2 text-red-500 text-xs font-semibold hover:underline cursor-pointer"
          >
            Delete
          </button>
          
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Award Name</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.name}
              onChange={(e) => updateAward(item.id, 'name', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Issuer / Organization</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.issuer}
              onChange={(e) => updateAward(item.id, 'issuer', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Year</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.year}
              onChange={(e) => updateAward(item.id, 'year', e.target.value)}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
