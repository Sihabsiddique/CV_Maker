import React, { useState, useCallback } from 'react';
import { useDropzone, FileRejection } from 'react-dropzone';
import { Upload, X } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { ImageCropper } from './ImageCropper';
import { ProfilePhotoPreview } from './ProfilePhotoPreview';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const ProfilePhotoUpload: React.FC = () => {
  const { watch, setValue } = useFormContext();
  const profilePhoto = watch('profilePhoto');
  
  const [error, setError] = useState<string | null>(null);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], fileRejections: FileRejection[]) => {
    setError(null);
    
    if (fileRejections.length > 0) {
      const rejection = fileRejections[0];
      if (rejection.errors.some((e) => e.code === 'file-too-large')) {
        setError('File size must be less than 5MB');
      } else {
        setError('Unsupported file format. Please upload JPG, PNG, or WEBP.');
      }
      return;
    }

    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImageToCrop(reader.result?.toString() || null);
      });
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp']
    },
    maxSize: MAX_FILE_SIZE,
    multiple: false
  });

  const handleCropComplete = (croppedImage: string) => {
    setValue('profilePhoto', {
      original: imageToCrop!,
      cropped: croppedImage,
      previewUrl: croppedImage
    }, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    
    setImageToCrop(null);
  };

  const handleRemovePhoto = () => {
    setValue('profilePhoto', null, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
  };

  return (
    <div className="space-y-4 relative z-0">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Profile Photo</h3>
          <p className="text-xs text-gray-500">A professional photo enhances your resume. (Max 5MB)</p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-xs flex items-center gap-2">
          <X className="w-4 h-4" /> {error}
        </div>
      )}

      {profilePhoto ? (
        <ProfilePhotoPreview 
          photoUrl={profilePhoto.cropped} 
          onRemove={handleRemovePhoto} 
          onChangeClick={() => {
            // Simply trigger file input by rendering dropzone or something else, but here we can just clear it or show dropzone below
          }} 
        />
      ) : (
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors cursor-pointer
            ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400 bg-gray-50'}`}
        >
          <input {...getInputProps()} />
          <div className="w-12 h-12 mb-3 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-gray-700 mb-1">
            {isDragActive ? 'Drop image here' : 'Click to upload or drag & drop'}
          </p>
          <p className="text-xs text-gray-500">SVG, PNG, JPG or WEBP (max. 5MB)</p>
        </div>
      )}

      {imageToCrop && (
        <ImageCropper 
          imageSrc={imageToCrop} 
          onCropCompleteAction={handleCropComplete} 
          onCancel={() => setImageToCrop(null)} 
        />
      )}
    </div>
  );
};
