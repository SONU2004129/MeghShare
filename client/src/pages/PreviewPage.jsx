import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, User, Calendar, HardDrive, Hash, FileQuestion } from 'lucide-react';
import { getFileById, getPreviewData, getDownloadUrl } from '../utils/api';
import { formatFileSize, formatDate, formatDateFull, getPreviewType, getCategoryBgColor, isPreviewable } from '../utils/fileHelpers';
import ImagePreview from '../components/preview/ImagePreview';
import PdfPreview from '../components/preview/PdfPreview';
import TextPreview from '../components/preview/TextPreview';
import MarkdownPreview from '../components/preview/MarkdownPreview';
import CodePreview from '../components/preview/CodePreview';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

export default function PreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getFileById(id),
      getPreviewData(id),
    ])
      .then(([fileRes, previewRes]) => {
        const fileData = fileRes.data.file || fileRes.data;
        setFile(fileData);
        // Backend returns: { file, preview: { type, content, url } }
        const preview = previewRes.data.preview || previewRes.data;
        setPreviewData({
          storageURL: preview.url || fileData.storageURL,
          content: preview.content,
        });
      })
      .catch((err) => setError(err.response?.data?.message || 'File not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner />
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <FileQuestion className="w-16 h-16 text-surface-400 mb-4" />
        <h2 className="text-xl font-bold text-surface-700 dark:text-surface-300 mb-2">
          File Not Found
        </h2>
        <p className="text-surface-500 dark:text-surface-400 mb-6">{error || 'This file may have been removed.'}</p>
        <Button variant="primary" onClick={() => navigate('/')}>
          Go Home
        </Button>
      </div>
    );
  }

  const previewType = getPreviewType(file.extension);
  const storageURL = previewData?.storageURL || file.storageURL;
  const textContent = previewData?.content;

  const renderPreview = () => {
    switch (previewType) {
      case 'image':
        return <ImagePreview url={storageURL} filename={file.originalFilename} />;
      case 'pdf':
        return <PdfPreview url={storageURL} filename={file.originalFilename} />;
      case 'text':
        return <TextPreview content={textContent} />;
      case 'markdown':
        return <MarkdownPreview content={textContent} />;
      case 'code':
        return <CodePreview content={textContent} extension={file.extension} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FileQuestion className="w-12 h-12 text-surface-400 mb-3" />
            <p className="text-lg font-medium text-surface-700 dark:text-surface-300 mb-1">
              No preview available
            </p>
            <p className="text-sm text-surface-500 dark:text-surface-400">
              This file type cannot be previewed
            </p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-2 text-sm font-medium text-surface-600 dark:text-surface-400
          hover:text-primary-500 dark:hover:text-primary-400 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to files
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Preview Area */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 shadow-sm p-4 sm:p-6">
            {renderPreview()}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 shadow-sm p-5 sticky top-24">
            <h2 className="text-sm font-bold text-surface-800 dark:text-white truncate mb-4" title={file.originalFilename}>
              {file.originalFilename}
            </h2>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2.5 text-sm">
                <Hash className="w-4 h-4 text-surface-400" />
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getCategoryBgColor(file.category)}`}>
                  {file.category}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400">
                <HardDrive className="w-4 h-4 text-surface-400" />
                {formatFileSize(file.size)}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400" title={formatDateFull(file.uploadDate)}>
                <Calendar className="w-4 h-4 text-surface-400" />
                {formatDate(file.uploadDate)}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400">
                <User className="w-4 h-4 text-surface-400" />
                {file.uploaderName || 'Anonymous'}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-surface-600 dark:text-surface-400">
                <Download className="w-4 h-4 text-surface-400" />
                {file.downloadCount || 0} downloads
              </div>
            </div>

            <Button
              variant="primary"
              className="w-full"
              icon={Download}
              onClick={() => window.open(getDownloadUrl(file._id), '_blank')}
            >
              Download File
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
