import React from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionWrapperProps {
  id: string;
  title: string;
  isOpen: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}

export const AccordionWrapper: React.FC<AccordionWrapperProps> = ({ id, title, isOpen, onToggle, children }) => {
  return (
    <div className="border border-gray-200 bg-white rounded-lg transition-all duration-300 shadow-sm mb-4">
      <button 
        type="button"
        onClick={() => onToggle(id)}
        className={`w-full p-4 font-bold text-sm text-gray-800 cursor-pointer flex justify-between items-center select-none bg-gray-50 hover:bg-gray-100 transition-colors ${isOpen ? 'rounded-t-lg border-b border-gray-200' : 'rounded-lg'}`}
      >
        <span className="flex items-center gap-2">{title}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-4 bg-white rounded-b-lg animate-in fade-in duration-200">
          {children}
        </div>
      )}
    </div>
  );
};
