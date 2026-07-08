import React, { useState } from 'react';
import { CheckCircle, Copy, Download, UploadCloud, Link } from 'lucide-react';
import { getDownloadUrl } from '../../utils/api';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

export default function UploadSuccess({ file, onReset }) {
  const [copied, setCopied] = useState(false);

  const downloadUrl = file?.id ? `${window.location.origin}/api/files/${file.id}/download` : file?.storageURL || '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(downloadUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleDownload = () => {
    if (file?.id) {
      window.open(getDownloadUrl(file.id), '_blank');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-bounce-in">
      <div className="p-8 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 shadow-xl text-center">
        {/* Success Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/20 mb-4">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>

        <h3 className="text-xl font-bold text-surface-800 dark:text-white mb-1">
          File Uploaded Successfully!
        </h3>
        <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
          Your file is now available for download
        </p>

        {/* File Info */}
        <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-900/50 border border-surface-200 dark:border-surface-700 mb-6">
          <p className="text-sm font-medium text-surface-800 dark:text-surface-200 truncate mb-1">
            {file?.originalFilename || file?.filename || 'File'}
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-surface-500">
            <Link className="w-3 h-3" />
            <span className="truncate max-w-xs" title={downloadUrl}>
              {downloadUrl}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="primary"
            className="flex-1"
            icon={copied ? CheckCircle : Copy}
            onClick={handleCopyLink}
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            icon={Download}
            onClick={handleDownload}
          >
            Download
          </Button>
          <Button
            variant="ghost"
            className="flex-1"
            icon={UploadCloud}
            onClick={onReset}
          >
            Upload Another
          </Button>
        </div>
      </div>
    </div>
  );
}
