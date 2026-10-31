import React, { useState, useEffect, useCallback } from 'react';
import { Files, Download, HardDrive, TrendingUp, Eye } from 'lucide-react';
import DropZone from '../components/upload/DropZone';
import UploadProgress from '../components/upload/UploadProgress';
import UploadSuccess from '../components/upload/UploadSuccess';
import SearchBar from '../components/files/SearchBar';
import CategoryTabs from '../components/files/CategoryTabs';
import FilterBar from '../components/files/FilterBar';
import SortDropdown from '../components/files/SortDropdown';
import FileGrid from '../components/files/FileGrid';
import PreviewModal from '../components/preview/PreviewModal';
import VisitorCounter from '../components/common/VisitorCounter';
import { useUpload } from '../hooks/useUpload';
import { useFiles } from '../hooks/useFiles';
import { useDebounce } from '../hooks/useDebounce';
import { getStats } from '../utils/api';
import { formatFileSize } from '../utils/fileHelpers';

export default function HomePage() {
  // Upload state
  const { status, progress, uploadedFile, error, upload, reset } = useUpload();

  // Browse state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [activeExtensions, setActiveExtensions] = useState([]);
  const debouncedSearch = useDebounce(search, 300);

  // Preview state
  const [previewFile, setPreviewFile] = useState(null);

  // Stats
  const [stats, setStats] = useState(null);

  // File fetching
  const { files, loading, totalCount, totalPages, fetchFiles } = useFiles({
    search: debouncedSearch,
    category: category === 'All' ? '' : category,
    sort,
    page,
    extension: activeExtensions.length > 0 ? activeExtensions.join(',') : '',
  });

  // Fetch stats
  useEffect(() => {
    getStats()
      .then((res) => setStats(res.data.stats || res.data))
      .catch(() => {});
  }, [uploadedFile]); // Refresh stats after upload

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sort, activeExtensions]);

  // Refresh files after successful upload
  useEffect(() => {
    if (status === 'success') {
      fetchFiles();
    }
  }, [status, fetchFiles]);

  const handleExtensionToggle = useCallback((ext) => {
    setActiveExtensions((prev) =>
      prev.includes(ext) ? prev.filter((e) => e !== ext) : [...prev, ext]
    );
  }, []);

  const handleClearExtensions = useCallback(() => {
    setActiveExtensions([]);
  }, []);

  const handleCategoryChange = useCallback((cat) => {
    setCategory(cat);
    setActiveExtensions([]);
  }, []);

  return (
    <div className="animate-fade-in">
      {/* ============ HERO / UPLOAD SECTION ============ */}
      <section id="upload" className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-violet-50 dark:from-surface-950 dark:via-surface-900 dark:to-primary-950/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary-200/20 via-transparent to-transparent dark:from-primary-500/5" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
          {/* Tagline */}
          <div className="text-center mb-10">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4">
              <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-violet-500 bg-clip-text text-transparent">
                Upload. Organize. Share.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-surface-600 dark:text-surface-400 max-w-2xl mx-auto mb-4">
              Share your files with anyone, no account required. Fast, secure, and beautiful.
            </p>
            <VisitorCounter />
          </div>

          {/* Upload Area - conditional rendering based on status */}
          {status === 'idle' || status === 'error' ? (
            <DropZone onUpload={upload} uploading={false} />
          ) : status === 'uploading' ? (
            <UploadProgress progress={progress} />
          ) : status === 'success' && uploadedFile ? (
            <UploadSuccess file={uploadedFile} onReset={reset} />
          ) : null}

          {/* Error Message */}
          {status === 'error' && error && (
            <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 text-center animate-slide-up">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>
      </section>

      {/* ============ BROWSE SECTION ============ */}
      <section id="browse" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Stats Bar */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8 animate-slide-up">
            {[
              { icon: Files, label: 'Total Files', value: stats.totalFiles || 0, color: 'text-primary-500' },
              { icon: Download, label: 'Downloads', value: stats.totalDownloads || 0, color: 'text-emerald-500' },
              { icon: HardDrive, label: 'Storage Used', value: formatFileSize(stats.totalSize || 0), color: 'text-violet-500' },
              { icon: TrendingUp, label: 'Categories', value: Object.keys(stats.categoryCounts || {}).length, color: 'text-amber-500' },
              { icon: Eye, label: 'Total Visits', value: (stats.totalVisits || 0).toLocaleString(), color: 'text-sky-500' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 shadow-sm"
              >
                <div className={`p-2 rounded-lg bg-surface-100 dark:bg-surface-700/50 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-lg font-bold text-surface-800 dark:text-white">{value}</p>
                  <p className="text-xs text-surface-500 dark:text-surface-400">{label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search & Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <SearchBar value={search} onChange={setSearch} />
            </div>
            <SortDropdown value={sort} onChange={setSort} />
          </div>

          <CategoryTabs active={category} onChange={handleCategoryChange} />

          <FilterBar
            category={category}
            activeExtensions={activeExtensions}
            onToggle={handleExtensionToggle}
            onClear={handleClearExtensions}
          />
        </div>

        {/* File Grid */}
        <FileGrid
          files={files}
          loading={loading}
          totalCount={totalCount}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          onPreview={setPreviewFile}
        />
      </section>

      {/* Preview Modal */}
      <PreviewModal
        file={previewFile}
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  );
}
