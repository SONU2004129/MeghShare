import { useState, useCallback } from 'react';
import { uploadFile as apiUploadFile } from '../utils/api';
import toast from 'react-hot-toast';

export function useUpload() {
  const [status, setStatus] = useState('idle'); // idle | uploading | success | error
  const [progress, setProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [error, setError] = useState(null);

  const upload = useCallback(async (file, uploaderName) => {
    setStatus('uploading');
    setProgress(0);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    if (uploaderName?.trim()) {
      formData.append('uploaderName', uploaderName.trim());
    }

    try {
      const response = await apiUploadFile(formData, (pct) => setProgress(pct));
      setUploadedFile(response.data.file || response.data);
      setStatus('success');
      toast.success('File uploaded successfully!');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Upload failed';
      setError(message);
      setStatus('error');
      toast.error(message);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setProgress(0);
    setUploadedFile(null);
    setError(null);
  }, []);

  return { status, progress, uploadedFile, error, upload, reset };
}
