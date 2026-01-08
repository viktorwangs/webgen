import React, { ChangeEvent } from 'react';
import { UploadedFile } from '../types';
import { Upload, X, FileText, Image as ImageIcon } from 'lucide-react';

interface FileUploaderProps {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  disabled?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ files, onFilesChange, disabled }) => {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: UploadedFile[] = [];
      Array.from(e.target.files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            newFiles.push({
              name: file.name,
              type: file.type,
              data: event.target.result as string,
              previewUrl: event.target.result as string
            });
            if (newFiles.length === e.target.files!.length) {
              onFilesChange([...files, ...newFiles]);
            }
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    onFilesChange(updated);
  };

  return (
    <div className="w-full space-y-4">
      <div className={`border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-500 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
        <input
          type="file"
          id="fileInput"
          multiple
          accept="image/*,application/pdf"
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />
        <label htmlFor="fileInput" className={`cursor-pointer flex flex-col items-center space-y-2 ${disabled ? 'pointer-events-none' : ''}`}>
          <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full text-blue-600 dark:text-blue-400">
            <Upload size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Upload Files</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
            Drag & drop or click to upload Images (JPG, PNG) and PDF documents.
          </p>
        </label>
      </div>

      {files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {files.map((file, idx) => (
            <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
              <div className="flex items-center space-x-3 overflow-hidden">
                <div className="flex-shrink-0 w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-md flex items-center justify-center text-slate-500 dark:text-slate-400">
                  {file.type.includes('image') ? <ImageIcon size={20} /> : <FileText size={20} />}
                </div>
                <div className="truncate">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 uppercase">{file.type.split('/')[1]}</p>
                </div>
              </div>
              {!disabled && (
                <button 
                  onClick={() => removeFile(idx)}
                  className="text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors p-1"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUploader;