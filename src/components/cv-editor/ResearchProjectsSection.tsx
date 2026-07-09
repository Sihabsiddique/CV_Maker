import React from 'react';
import { useCVStore } from '@/store/cvStore';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const ResearchProjectsSection: React.FC = () => {
  const { ResumeData, updateCVData } = useCVStore();

  const addProject = () => {
    updateCVData({
      researchProjects: [
        ...ResumeData.researchProjects,
        { id: generateId(), title: '', role: '', institution: '', description: '', year: '' }
      ]
    });
  };

  const updateProject = (id: string, field: string, value: string) => {
    const updated = ResumeData.researchProjects.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    updateCVData({ researchProjects: updated });
  };

  const removeProject = (id: string) => {
    updateCVData({
      researchProjects: ResumeData.researchProjects.filter(item => item.id !== id)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-2">
        <button
          onClick={addProject}
          className="text-blue-600 text-xs font-semibold hover:underline cursor-pointer"
        >
          + Add Research Project
        </button>
      </div>
      {ResumeData.researchProjects.map((item) => (
        <div key={item.id} className="p-4 bg-gray-50 border border-gray-200 rounded relative grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => removeProject(item.id)}
            className="absolute top-2 right-2 text-red-500 text-xs font-semibold hover:underline cursor-pointer"
          >
            Delete
          </button>
          
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Project Title</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.title}
              onChange={(e) => updateProject(item.id, 'title', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Your Role</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.role}
              onChange={(e) => updateProject(item.id, 'role', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Institution</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.institution}
              onChange={(e) => updateProject(item.id, 'institution', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Year / Duration</label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={item.year}
              onChange={(e) => updateProject(item.id, 'year', e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Description / Findings</label>
            <textarea
              className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none h-20 resize-y"
              value={item.description}
              onChange={(e) => updateProject(item.id, 'description', e.target.value)}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
