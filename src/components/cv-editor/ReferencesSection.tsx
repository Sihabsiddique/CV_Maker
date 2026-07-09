import React from 'react';
import { useCVStore } from '@/store/cvStore';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const ReferencesSection: React.FC = () => {
  const { ResumeData, updateCVData } = useCVStore();

  const addReference = () => {
    updateCVData({
      references: [
        ...ResumeData.references,
        { id: generateId(), name: '', position: '', company: '', contact: '' }
      ]
    });
  };

  const updateReference = (id: string, field: string, value: string) => {
    const updated = ResumeData.references.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    updateCVData({ references: updated });
  };

  const removeReference = (id: string) => {
    updateCVData({
      references: ResumeData.references.filter(item => item.id !== id)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-2">
        <button
          onClick={addReference}
          className="text-blue-600 text-xs font-semibold hover:underline cursor-pointer"
        >
          + Add Reference
        </button>
      </div>
      {ResumeData.references.map((item) => (
        <div key={item.id} className="p-4 bg-gray-50 border border-gray-200 rounded relative grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => removeReference(item.id)}
            className="absolute top-2 right-2 text-red-500 text-xs font-semibold hover:underline cursor-pointer"
          >
            Delete
          </button>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.name}
              onChange={(e) => updateReference(item.id, 'name', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Position / Title</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.position}
              onChange={(e) => updateReference(item.id, 'position', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Company / Institution</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.company}
              onChange={(e) => updateReference(item.id, 'company', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Contact Info (Email/Phone)</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.contact}
              onChange={(e) => updateReference(item.id, 'contact', e.target.value)}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
