import axios from 'axios';
import { API_BASE } from './constants';

const api = axios.create({ baseURL: API_BASE });

export const uploadFile = (formData, onProgress) => {
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (e.total) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
};

export const getFiles = (params) => api.get('/files', { params });
export const getFileById = (id) => api.get(`/files/${id}`);
export const getPreviewData = (id) => api.get(`/files/${id}/preview`);
export const getStats = () => api.get('/stats');
export const getVisits = () => api.get('/visits');
export const recordVisit = (token) => api.post('/visits', { token });
export const getDownloadUrl = (id) => `${API_BASE}/files/${id}/download`;

export default api;
