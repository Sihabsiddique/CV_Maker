import React from 'react';
import { useCVStore } from '@/store/cvStore';
import { Lock, Unlock, Monitor, FileText, ZoomIn } from 'lucide-react';

export const TemplateAppearanceControls: React.FC = () => {
  const { appearanceSettings, updateAppearanceSettings, resetAppearanceSettings } = useCVStore();

  const handleSliderChange = (key: keyof typeof appearanceSettings, value: number) => {
    updateAppearanceSettings({ [key]: value });
  };

  const handleSelectChange = (key: keyof typeof appearanceSettings, value: string | boolean) => {
    updateAppearanceSettings({ [key]: value });
  };

  return (
    <div className={`border border-gray-200 rounded-lg p-5 space-y-6 shadow-sm transition-colors duration-300 ${appearanceSettings.editorMode === 'dark' ? 'bg-gray-900 text-gray-100 border-gray-700' : 'bg-white text-gray-800'}`}>
      
      {/* Header & Global Controls */}
      <div className={`flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-4 gap-4 ${appearanceSettings.editorMode === 'dark' ? 'border-gray-700' : 'border-gray-150'}`}>
        <div>
          <h2 className="text-base font-bold flex items-center gap-1.5">
            🎨 Advanced Document Settings
          </h2>
          <p className="text-[11px] opacity-70 font-medium mt-1">Configure layout, typography, and editor preferences</p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleSelectChange('isLocked', !appearanceSettings.isLocked)}
            className={`px-2.5 py-1.5 flex items-center gap-1 text-xs font-semibold rounded border transition-colors ${
              appearanceSettings.isLocked 
              ? (appearanceSettings.editorMode === 'dark' ? 'bg-blue-900/50 text-blue-400 border-blue-800' : 'bg-blue-50 text-blue-600 border-blue-200')
              : (appearanceSettings.editorMode === 'dark' ? 'bg-gray-800 text-gray-300 border-gray-600' : 'bg-white text-gray-600 border-gray-300')
            }`}
          >
            {appearanceSettings.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            {appearanceSettings.isLocked ? 'Design Locked' : 'Design Unlocked'}
          </button>
          <button
            onClick={resetAppearanceSettings}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded border transition-colors ${appearanceSettings.editorMode === 'dark' ? 'bg-gray-800 text-gray-300 border-gray-600 hover:bg-gray-700' : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'}`}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Editor Preferences */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider opacity-80 flex items-center gap-1"><Monitor className="w-3.5 h-3.5" /> Editor Preferences</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">Editor Appearance</label>
            <select
              value={appearanceSettings.editorMode}
              onChange={(e) => handleSelectChange('editorMode', e.target.value)}
              className={`w-full p-2 border rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none cursor-pointer ${appearanceSettings.editorMode === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300'}`}
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">Page Break Visualizer</label>
            <button
              onClick={() => handleSelectChange('showPageBreaks', !appearanceSettings.showPageBreaks)}
              className={`w-full p-2 text-xs font-semibold rounded border flex items-center justify-center gap-2 transition-colors ${
                appearanceSettings.showPageBreaks
                ? 'bg-green-100 text-green-700 border-green-300'
                : (appearanceSettings.editorMode === 'dark' ? 'bg-gray-800 text-gray-300 border-gray-600' : 'bg-gray-100 text-gray-600 border-gray-300')
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {appearanceSettings.showPageBreaks ? 'Page Breaks Enabled' : 'Page Breaks Disabled'}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Zoom Controls */}
      <div className={`space-y-4 pt-4 border-t ${appearanceSettings.editorMode === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
        <h3 className="text-xs font-bold uppercase tracking-wider opacity-80 flex items-center gap-1"><ZoomIn className="w-3.5 h-3.5" /> Preview Zoom</h3>
        <div>
          <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
            <span>Zoom Level</span>
            <span className="text-blue-500 font-bold">{appearanceSettings.zoomLevel}%</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="50"
              max="150"
              step="25"
              value={appearanceSettings.zoomLevel}
              onChange={(e) => handleSliderChange('zoomLevel', parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
          <div className="flex justify-between text-[10px] opacity-50 font-medium mt-1">
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
            <span>125%</span>
            <span>150%</span>
          </div>
        </div>
      </div>

      {/* Typography Dimensions */}
      <div className={`space-y-4 pt-4 border-t ${appearanceSettings.editorMode === 'dark' ? 'border-gray-700' : 'border-gray-100'}`}>
        <h3 className="text-xs font-bold uppercase tracking-wider opacity-80">Typography & Fonts</h3>
        
        <div className="mb-4">
          <label className="block text-xs font-semibold mb-1 opacity-80">Document Font Family</label>
          <select
            value={appearanceSettings.fontFamily}
            onChange={(e) => handleSelectChange('fontFamily', e.target.value)}
            disabled={appearanceSettings.isLocked}
            className={`w-full p-2 border rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer ${appearanceSettings.editorMode === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300'} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <option value="Calibri, sans-serif">Calibri</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="Helvetica, sans-serif">Helvetica</option>
            <option value="'Times New Roman', serif">Times New Roman</option>
            <option value="Georgia, serif">Georgia</option>
          </select>
        </div>

        <div className={`space-y-4 ${appearanceSettings.isLocked ? 'opacity-50 pointer-events-none' : ''}`}>
          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Candidate Name Size</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.candidateNameSize}px</span>
            </div>
            <input
              type="range"
              min="16"
              max="36"
              value={appearanceSettings.candidateNameSize}
              onChange={(e) => handleSliderChange('candidateNameSize', parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Section Heading Size</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.sectionHeadingSize}px</span>
            </div>
            <input
              type="range"
              min="12"
              max="24"
              value={appearanceSettings.sectionHeadingSize}
              onChange={(e) => handleSliderChange('sectionHeadingSize', parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Body Text Size</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.bodyTextSize}px</span>
            </div>
            <input
              type="range"
              min="9"
              max="16"
              value={appearanceSettings.bodyTextSize}
              onChange={(e) => handleSliderChange('bodyTextSize', parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Colors & Weights */}
      <div className={`space-y-4 pt-4 border-t ${appearanceSettings.editorMode === 'dark' ? 'border-gray-700' : 'border-gray-100'} ${appearanceSettings.isLocked ? 'opacity-50 pointer-events-none' : ''}`}>
        <h3 className="text-xs font-bold uppercase tracking-wider opacity-80">Colors & Weights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">Name Color</label>
            <div className="flex items-center gap-2">
              <input type="color" value={appearanceSettings.nameColor} onChange={(e) => handleSelectChange('nameColor', e.target.value)} className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0.5" />
              <span className="text-xs font-mono font-semibold opacity-80">{appearanceSettings.nameColor.toUpperCase()}</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 opacity-80">Heading Color</label>
            <div className="flex items-center gap-2">
              <input type="color" value={appearanceSettings.headingColor} onChange={(e) => handleSelectChange('headingColor', e.target.value)} className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0.5" />
              <span className="text-xs font-mono font-semibold opacity-80">{appearanceSettings.headingColor.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Margins & Layout */}
      <div className={`space-y-4 pt-4 border-t ${appearanceSettings.editorMode === 'dark' ? 'border-gray-700' : 'border-gray-100'} ${appearanceSettings.isLocked ? 'opacity-50 pointer-events-none' : ''}`}>
        <h3 className="text-xs font-bold uppercase tracking-wider opacity-80">Document Margins</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Top Margin (mm)</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.marginTop}</span>
            </div>
            <input type="range" min="10" max="50" step="1" value={appearanceSettings.marginTop} onChange={(e) => handleSliderChange('marginTop', parseInt(e.target.value))} className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Bottom Margin (mm)</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.marginBottom}</span>
            </div>
            <input type="range" min="10" max="50" step="1" value={appearanceSettings.marginBottom} onChange={(e) => handleSliderChange('marginBottom', parseInt(e.target.value))} className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Left Margin (mm)</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.marginLeft}</span>
            </div>
            <input type="range" min="10" max="50" step="1" value={appearanceSettings.marginLeft} onChange={(e) => handleSliderChange('marginLeft', parseInt(e.target.value))} className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1 font-semibold opacity-80">
              <span>Right Margin (mm)</span>
              <span className="text-blue-500 font-bold">{appearanceSettings.marginRight}</span>
            </div>
            <input type="range" min="10" max="50" step="1" value={appearanceSettings.marginRight} onChange={(e) => handleSliderChange('marginRight', parseInt(e.target.value))} className="w-full h-1.5 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-blue-600" />
          </div>
        </div>
      </div>

    </div>
  );
};
