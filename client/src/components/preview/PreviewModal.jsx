import React, { useState, useEffect } from 'react';
import { Download, FileQuestion } from 'lucide-react';
import Modal from '../ui/Modal';
import ImagePreview from './ImagePreview';
import PdfPreview from './PdfPreview';
import TextPreview from './TextPreview';
import MarkdownPreview from './MarkdownPreview';
import CodePreview from './CodePreview';
import Spinner from '../ui/Spinner';
import Button from '../ui/Button';
import { getPreviewData, getDownloadUrl } from '../../utils/api';
import { getPreviewType } from '../../utils/fileHelpers';

export default function PreviewModal({ file, isOpen, onClose }) {
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && file?._id) {
      setLoading(true);
      setError(null);
      getPreviewData(file._id)
        .then((res) => {
          // Backend returns: { file, preview: { type, content, url } }
          const preview = res.data.preview || res.data;
          setPreviewData({
            storageURL: preview.url || file.storageURL,
            content: preview.content,
          });
        })
        .catch((err) => setError(err.response?.data?.message || 'Failed to load preview'))
        .finally(() => setLoading(false));
    } else {
      setPreviewData(null);
    }
  }, [isOpen, file?._id]);

  if (!file) return null;

  const previewType = getPreviewType(file.extension);
  const storageURL = previewData?.storageURL || file.storageURL;
  const textContent = previewData?.content;

  const renderPreview = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-20">
          <Spinner />
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileQuestion className="w-12 h-12 text-surface-400 mb-3" />
          <p className="text-surface-500 dark:text-surface-400">{error}</p>
        </div>
      );
    }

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
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-4">
              This file type cannot be previewed in the browser
            </p>
            <Button
              variant="primary"
              icon={Download}
              onClick={() => window.open(getDownloadUrl(file._id), '_blank')}
            >
              Download File
            </Button>
          </div>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={file.originalFilename}
      maxWidth="max-w-5xl"
    >
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-surface-200 dark:border-surface-700">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-surface-800 dark:text-white truncate">
            {file.originalFilename}
          </h3>
          <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5">
            .{file.extension} • {file.uploaderName || 'Anonymous'}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={Download}
          onClick={() => window.open(getDownloadUrl(file._id), '_blank')}
        >
          Download
        </Button>
      </div>

      {renderPreview()}
    </Modal>
  );
}
