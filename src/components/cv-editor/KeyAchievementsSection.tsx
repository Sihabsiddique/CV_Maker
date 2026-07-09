import React from 'react';
import { useCVStore } from '@/store/cvStore';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const KeyAchievementsSection: React.FC = () => {
  const { ResumeData, updateCVData } = useCVStore();

  const addAchievement = () => {
    updateCVData({
      keyAchievements: [
        ...ResumeData.keyAchievements,
        { id: generateId(), description: '' }
      ]
    });
  };

  const updateAchievement = (id: string, value: string) => {
    const updated = ResumeData.keyAchievements.map(item =>
      item.id === id ? { ...item, description: value } : item
    );
    updateCVData({ keyAchievements: updated });
  };

  const removeAchievement = (id: string) => {
    updateCVData({
      keyAchievements: ResumeData.keyAchievements.filter(item => item.id !== id)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-2">
        <button
          onClick={addAchievement}
          className="text-blue-600 text-xs font-semibold hover:underline cursor-pointer"
        >
          + Add Achievement
        </button>
      </div>
      {ResumeData.keyAchievements.map((item) => (
        <div key={item.id} className="relative mt-2">
          <textarea
            placeholder="Achievement description"
            className="w-full p-2 pr-16 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none resize-y h-20"
            value={item.description}
            onChange={(e) => updateAchievement(item.id, e.target.value)}
          />
          <button
            onClick={() => removeAchievement(item.id)}
            className="absolute top-2 right-2 text-red-500 text-xs font-semibold hover:underline cursor-pointer bg-white"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};
