import { useState, useEffect, useCallback } from 'react';
import { getFiles } from '../utils/api';
import { useDebounce } from './useDebounce';

export function useFiles({ search = '', category = 'All', sort = 'newest', page = 1, extension = '' } = {}) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = { page, sort };
      if (debouncedSearch) params.search = debouncedSearch;
      if (category && category !== 'All') params.category = category;
      if (extension) params.extension = extension;

      const response = await getFiles(params);
      const data = response.data;

      // Backend returns: { success, data: [...files], pagination: { total, page, totalPages } }
      setFiles(data.data || data.files || []);
      setTotalCount(data.pagination?.total || data.totalCount || 0);
      setTotalPages(data.pagination?.totalPages || data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch files');
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, sort, page, extension]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  return { files, loading, error, totalCount, totalPages, fetchFiles };
}
