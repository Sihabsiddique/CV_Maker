import React from 'react';
import { useCVStore } from '@/store/cvStore';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const PublicationsSection: React.FC = () => {
  const { ResumeData, updateCVData } = useCVStore();

  const addPublication = () => {
    updateCVData({
      publications: [
        ...ResumeData.publications,
        { id: generateId(), title: '', authors: '', journal: '', year: '', link: '' }
      ]
    });
  };

  const updatePublication = (id: string, field: string, value: string) => {
    const updated = ResumeData.publications.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    updateCVData({ publications: updated });
  };

  const removePublication = (id: string) => {
    updateCVData({
      publications: ResumeData.publications.filter(item => item.id !== id)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-2">
        <button
          onClick={addPublication}
          className="text-blue-600 text-xs font-semibold hover:underline cursor-pointer"
        >
          + Add Publication
        </button>
      </div>
      {ResumeData.publications.map((item) => (
        <div key={item.id} className="p-4 bg-gray-50 border border-gray-200 rounded relative grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => removePublication(item.id)}
            className="absolute top-2 right-2 text-red-500 text-xs font-semibold hover:underline cursor-pointer"
          >
            Delete
          </button>
          
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.title}
              onChange={(e) => updatePublication(item.id, 'title', e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Authors</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.authors}
              onChange={(e) => updatePublication(item.id, 'authors', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Journal / Publisher</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.journal}
              onChange={(e) => updatePublication(item.id, 'journal', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Year</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.year}
              onChange={(e) => updatePublication(item.id, 'year', e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Link / DOI (Optional)</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.link || ''}
              onChange={(e) => updatePublication(item.id, 'link', e.target.value)}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
