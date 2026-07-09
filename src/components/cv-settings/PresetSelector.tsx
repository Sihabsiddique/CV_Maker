import React from 'react';
import { useCVStore } from '@/store/cvStore';
import { Check, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

export const PresetSelector: React.FC = () => {
  const { basePreset, setActivePreset, appearanceSettings, customOverrides } = useCVStore();
  const isDarkMode = appearanceSettings.editorMode === 'dark';

  const presets = [
    { id: 'default', name: 'Default', desc: 'Classic, balanced proportions.' },
    { id: 'compact', name: 'Compact', desc: 'High information density.' },
    { id: 'professional', name: 'Professional', desc: 'Sleek, business-focused slate tones.' },
    { id: 'government', name: 'Government', desc: 'Formal and traditional styling.' },
    { id: 'modern', name: 'Modern', desc: 'Contemporary layout with teal accents.' },
  ];

  const hasOverrides = Object.keys(customOverrides).length > 0;

  const handleReset = () => {
    setActivePreset('default');
    toast.success("Design has been reset to default.");
  };

  return (
    <section 
      className={`grid gap-4 mb-6 p-6 border rounded-2xl ${
        isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'
      }`} 
      aria-labelledby="preset-selector-title"
    >
      {/* Header Grid Section */}
      <header className="grid grid-cols-1 sm:grid-cols-[1fr_auto] items-start sm:items-center gap-4">
        <div className="grid gap-1">
          <h2 id="preset-selector-title" className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Design Presets
          </h2>
          <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Switch the entire CV appearance with one click.
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={handleReset}
            className={`grid grid-cols-[auto_1fr] items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-200 cursor-pointer ${
              isDarkMode
                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-750 hover:text-white'
                : 'bg-white border-gray-200 text-gray-605 hover:bg-gray-50 hover:border-gray-300'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Design</span>
          </button>
        </div>
      </header>

      {/* Preset Cards Grid Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {presets.map((preset) => {
          const isActive = basePreset === preset.id;
          return (
            <button
              type="button"
              key={preset.id}
              onClick={() => setActivePreset(preset.id)}
              className={`relative grid grid-rows-[auto_1fr] gap-2 p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isActive
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 text-blue-900 dark:text-blue-100 shadow-sm'
                  : isDarkMode
                  ? 'border-gray-850 bg-gray-800 text-gray-300 hover:border-gray-700 hover:bg-gray-850/50'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50/50'
              }`}
            >
              <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                <span className="font-bold text-sm tracking-tight">
                  {preset.name}
                  {isActive && hasOverrides && ' (Custom)'}
                </span>
                {isActive && (
                  <span className="grid place-items-center w-5 h-5 rounded-full bg-blue-600 text-white">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <span className={`text-[11px] leading-tight ${isActive ? 'text-blue-700/80 dark:text-blue-300/80' : 'text-gray-500'}`}>
                {preset.desc}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
