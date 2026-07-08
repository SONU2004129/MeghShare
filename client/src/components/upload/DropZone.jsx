import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { CloudUpload, X, File, User, Upload, AlertCircle } from 'lucide-react';
import { ACCEPT_TYPES, MAX_FILE_SIZE, ALL_EXTENSIONS } from '../../utils/constants';
import { formatFileSize, getFileExtension, getFileCategory, getCategoryBgColor } from '../../utils/fileHelpers';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

export default function DropZone({ onUpload, uploading = false }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploaderName, setUploaderName] = useState('');

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      const err = rejectedFiles[0].errors[0];
      if (err.code === 'file-too-large') {
        toast.error(`File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}`);
      } else if (err.code === 'file-invalid-type') {
        toast.error('This file type is not supported');
      } else {
        toast.error(err.message);
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const ext = getFileExtension(file.name);
      if (!ALL_EXTENSIONS.includes(ext)) {
        toast.error(`File extension .${ext} is not supported`);
        return;
      }
      setSelectedFile(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPT_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
  });

  const handleUpload = () => {
    if (selectedFile && onUpload) {
      onUpload(selectedFile, uploaderName);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Drop Zone Area */}
      <div
        {...getRootProps()}
        className={`relative group cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12
          transition-all duration-300 ease-out text-center
          ${isDragReject
            ? 'border-red-400 bg-red-50 dark:bg-red-900/10'
            : isDragActive
            ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/10 scale-[1.02]'
            : 'border-surface-300 dark:border-surface-600 hover:border-primary-400 dark:hover:border-primary-400 bg-white dark:bg-surface-800/50 hover:bg-primary-50/50 dark:hover:bg-primary-900/5'
          }`}
      >
        <input {...getInputProps()} />

        {/* Gradient border glow effect */}
        <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500
          bg-gradient-to-r from-primary-500/20 via-violet-500/20 to-primary-500/20 blur-xl -z-10
          ${isDragActive ? '!opacity-100' : ''}`}
        />

        <div className="flex flex-col items-center gap-4">
          {isDragReject ? (
            <>
              <div className="p-4 rounded-2xl bg-red-100 dark:bg-red-900/20">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <div>
                <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                  This file type is not supported
                </p>
                <p className="text-sm text-red-500/70 mt-1">
                  Please upload a supported file format
                </p>
              </div>
            </>
          ) : isDragActive ? (
            <>
              <div className="p-4 rounded-2xl bg-primary-100 dark:bg-primary-900/20 animate-pulse-soft">
                <CloudUpload className="w-10 h-10 text-primary-500" />
              </div>
              <div>
                <p className="text-lg font-semibold text-primary-600 dark:text-primary-400">
                  Drop your file here!
                </p>
                <p className="text-sm text-primary-500/70 mt-1">Release to upload</p>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-surface-100 dark:bg-surface-700/50 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/20 transition-colors">
                <CloudUpload className="w-10 h-10 text-surface-400 group-hover:text-primary-500 transition-colors" />
              </div>
              <div>
                <p className="text-lg font-semibold text-surface-700 dark:text-surface-300">
                  Drag & drop your file here
                </p>
                <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
                  or <span className="text-primary-500 font-medium">click to browse</span>
                </p>
              </div>
              <p className="text-xs text-surface-400 dark:text-surface-500">
                Max {formatFileSize(MAX_FILE_SIZE)} • PDF, DOCX, TXT, MD, Images, Code files
              </p>
            </>
          )}
        </div>
      </div>

      {/* Selected File Info */}
      {selectedFile && (
        <div className="mt-4 p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 animate-slide-up">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/20">
                <File className="w-5 h-5 text-primary-500" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-surface-800 dark:text-surface-200 truncate">
                  {selectedFile.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-surface-500">{formatFileSize(selectedFile.size)}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getCategoryBgColor(getFileCategory(getFileExtension(selectedFile.name)))}`}>
                    {getFileCategory(getFileExtension(selectedFile.name))}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); clearFile(); }}
              className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Uploader Name Input */}
      <div className="mt-4">
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="text"
            value={uploaderName}
            onChange={(e) => setUploaderName(e.target.value)}
            placeholder="Your name (optional)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-200 dark:border-surface-700
              bg-white dark:bg-surface-800 text-surface-800 dark:text-surface-200
              placeholder:text-surface-400 dark:placeholder:text-surface-500
              focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500
              transition-all text-sm"
          />
        </div>
      </div>

      {/* Upload Button */}
      <div className="mt-4">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          icon={Upload}
          disabled={!selectedFile || uploading}
          loading={uploading}
          onClick={handleUpload}
        >
          {uploading ? 'Uploading...' : 'Upload File'}
        </Button>
      </div>
    </div>
  );
}
