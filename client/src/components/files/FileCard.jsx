import React from 'react';
import {
  FileText, Code, Image, File, Download, Eye, Copy, User, Calendar, HardDrive,
} from 'lucide-react';
import { formatFileSize, formatDate, formatDateFull, getFileIcon, getFileCategory, getCategoryBgColor, getCategoryIconColor, isPreviewable } from '../../utils/fileHelpers';
import { getDownloadUrl } from '../../utils/api';
import toast from 'react-hot-toast';

const iconMap = { FileText, Code, Image, File };

export default function FileCard({ file, onPreview }) {
  const category = file.category || getFileCategory(file.extension);
  const IconComponent = iconMap[getFileIcon(file.extension)] || File;

  const handleCopyLink = async (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/api/files/${file._id}/download`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied!');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    window.open(getDownloadUrl(file._id), '_blank');
  };

  const handlePreview = (e) => {
    e.stopPropagation();
    if (onPreview) onPreview(file);
  };

  return (
    <div className="group bg-white dark:bg-surface-800 rounded-2xl border border-surface-200
      dark:border-surface-700 shadow-sm hover:shadow-xl hover:shadow-primary-500/5
      hover:-translate-y-0.5 transition-all duration-300 overflow-hidden animate-slide-up">
      {/* Card Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className={`p-2.5 rounded-xl bg-surface-100 dark:bg-surface-700/50 ${getCategoryIconColor(category)}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getCategoryBgColor(category)}`}>
            {category}
          </span>
        </div>

        {/* Filename */}
        <h3 className="text-sm font-semibold text-surface-800 dark:text-white truncate mb-1" title={file.originalFilename}>
          {file.originalFilename}
        </h3>

        {/* Meta Info */}
        <div className="flex items-center gap-3 text-xs text-surface-500 dark:text-surface-400 mb-3">
          <span className="inline-flex items-center gap-1">
            <HardDrive className="w-3 h-3" />
            {formatFileSize(file.size)}
          </span>
          <span className="inline-flex items-center gap-1" title={formatDateFull(file.uploadDate)}>
            <Calendar className="w-3 h-3" />
            {formatDate(file.uploadDate)}
          </span>
        </div>

        {/* Uploader & Downloads */}
        <div className="flex items-center justify-between text-xs text-surface-500 dark:text-surface-400">
          <span className="inline-flex items-center gap-1.5 truncate">
            <User className="w-3 h-3 shrink-0" />
            <span className="truncate">{file.uploaderName || 'Anonymous'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="w-3 h-3" />
            {file.downloadCount || 0}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex border-t border-surface-200 dark:border-surface-700 divide-x divide-surface-200 dark:divide-surface-700">
        {isPreviewable(file.extension) ? (
          <button
            onClick={handlePreview}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5
              text-xs font-medium text-surface-600 dark:text-surface-400
              hover:bg-primary-50 dark:hover:bg-primary-900/10 hover:text-primary-600
              dark:hover:text-primary-400 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        ) : (
          <div className="flex-1" />
        )}
        <button
          onClick={handleDownload}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5
            text-xs font-medium text-surface-600 dark:text-surface-400
            hover:bg-emerald-50 dark:hover:bg-emerald-900/10 hover:text-emerald-600
            dark:hover:text-emerald-400 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
        <button
          onClick={handleCopyLink}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5
            text-xs font-medium text-surface-600 dark:text-surface-400
            hover:bg-violet-50 dark:hover:bg-violet-900/10 hover:text-violet-600
            dark:hover:text-violet-400 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          Copy Link
        </button>
      </div>
    </div>
  );
}
