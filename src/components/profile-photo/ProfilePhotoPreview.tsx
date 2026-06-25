import React from 'react';
import { Trash2, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface ProfilePhotoPreviewProps {
  photoUrl: string;
  onRemove: () => void;
  onChangeClick: () => void;
}

export const ProfilePhotoPreview: React.FC<ProfilePhotoPreviewProps> = ({ photoUrl, onRemove }) => {
  return (
    <div className="flex items-center gap-6 p-4 border rounded-lg bg-white shadow-sm">
      <div className="w-24 h-24 rounded-md overflow-hidden border-2 border-gray-200 shrink-0 relative">
        <Image src={photoUrl} alt="Profile Preview" width={96} height={96} className="w-full h-full object-cover" unoptimized />
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-gray-800 mb-1">Photo Uploaded</h4>
        <p className="text-xs text-gray-500 mb-3">Your profile photo is ready to be included in your resume.</p>
        <div className="flex gap-2">
          <button
            onClick={onRemove}
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            <ImageIcon className="w-3.5 h-3.5" /> Change Photo
          </button>
          <button
            onClick={onRemove}
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-md hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Remove
          </button>
        </div>
      </div>
    </div>
  );
};
