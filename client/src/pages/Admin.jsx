import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Cloud, Download, Eye, LogOut, RefreshCw, Trash2 } from 'lucide-react';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import PreviewModal from '../components/preview/PreviewModal';
import { useDebounce } from '../hooks/useDebounce';
import { formatFileSize, formatDateFull } from '../utils/fileHelpers';
import { SORT_OPTIONS } from '../utils/constants';

const api = axios.create({ baseURL: '/api/admin', headers: { 'X-MeghShare': 'admin' } });
const panel = 'rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-sm';
const field = 'rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 py-2 px-3 focus:ring-2 focus:ring-primary-500';
const loginPath = '/admin';
const home = '/admin/dashboard';

export default function Admin({ dashboard }) {
  const navigate = useNavigate();
  const [expires, setExpires] = useState(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('session').then(({ data }) => {
      if (!active) return;
      setExpires(data.expires);
      if (!dashboard) navigate(home, { replace: true });
    }).catch(error => {
      if (!active) return;
      if (error.response?.status !== 401) toast.error('Unable to check session');
      setExpires(null);
      if (dashboard) navigate(loginPath, { replace: true });
    });
    return () => { active = false; };
  }, [dashboard, navigate]);

  useEffect(() => {
    if (!expires) return;
    const timer = setTimeout(() => {
      setExpires(null);
      navigate(loginPath, { replace: true });
    }, Math.max(0, Date.parse(expires) - Date.now()));
    return () => clearTimeout(timer);
  }, [expires, navigate]);

  async function authenticate(event) {
    event.preventDefault();
    setBusy(true);
    const body = dashboard ? {} : { password: event.currentTarget.elements.password.value };
    try {
      const { data } = await api.post(dashboard ? 'logout' : 'login', body);
      setExpires(dashboard ? null : data.expires);
      navigate(dashboard ? loginPath : home, { replace: true });
    } catch (error) {
      const status = error.response?.status;
      if (dashboard && status === 401) return location.replace(loginPath);
      toast.error(status === 429 ? 'Too many attempts. Try again in 15 minutes.'
        : status === 401 ? 'Incorrect password' : 'Could not complete request. Please retry.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface-50 dark:bg-surface-950 text-surface-800 dark:text-surface-100 p-4 sm:p-8">
      <header className="mx-auto max-w-7xl flex justify-between items-center mb-8">
        <a href="/" className="flex gap-2 items-center text-xl font-bold"><Cloud className="text-primary-500" /> MeghShare</a>
        {dashboard && expires && <Button variant="secondary" loading={busy} onClick={authenticate} icon={LogOut}>Log out</Button>}
      </header>
      {expires === undefined ? <p>Checking session...</p> : dashboard ? (expires ? <Dashboard /> : <p>Checking session…</p>) : (
        <form onSubmit={authenticate} className={panel + ' max-w-sm mx-auto mt-[15vh] p-8 grid gap-5'}>
          <h1 className="text-2xl font-bold">Admin sign in</h1>
          <label className="grid gap-2">Password
            <input className={field} type="password" name="password" autoComplete="current-password" maxLength={256} required />
          </label>
          <Button loading={busy}>Sign in</Button>
        </form>
      )}
    </main>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  const [type, setType] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [preview, setPreview] = useState(null);
  const [selected, setSelected] = useState([]);
  const [targets, setTargets] = useState([]);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const refresh = () => setRevision(n => n + 1);
  const bulk = targets.length > 1;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setSelected([]);
    api.get('files', { params: { q, type, sort, page }, signal: controller.signal })
      .then(({ data }) => {
        if (page > Math.max(1, data.pages)) setPage(Math.max(1, data.pages));
        setData(data);
      }).catch(error => {
        if (controller.signal.aborted) return;
        if (error.response?.status === 401) return location.replace(loginPath);
        setData(null);
        toast.error('Could not load files. Try refreshing.');
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [q, type, sort, page, revision]);

  function close() {
    setWord('');
    setTargets([]);
  }

  async function remove() {
    setBusy(true);
    try {
      const { data: { results } } = await api.post('delete', {
        ids: targets.map(file => file._id), confirmation: word,
      });
      const failures = results.filter(r => ['database', 'blob'].includes(r.outcome));
      const shared = results.filter(r => r.outcome === 'shared').length;
      const done = results.length - failures.length;
      if (done) toast.success(done + ' removed or already absent.' + (shared ? ' Shared copies retained for ' + shared + '.' : ''));
      if (failures.length) toast.error(failures.length + ' unconfirmed. Check the list and retry.');
    } catch (error) {
      if (error.response?.status === 401) return location.replace(loginPath);
      toast.error('Deletion unconfirmed. Check the refreshed list before retrying.');
    } finally {
      close();
      setBusy(false);
      refresh();
    }
  }

  const filters = setter => event => { setter(event.target.value); setPage(1); };
  const cards = data && [
    ['Uploaded files', data.total], ['Storage used', formatFileSize(data.bytes)],
    ['Today (UTC)', data.uploads], ['Total visits', data.visitors],
  ];
  return (
    <section className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">File management</h1>
        <Button icon={RefreshCw} variant="secondary" onClick={refresh} loading={loading}>Refresh</Button>
      </div>
      {cards && <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(([label, value]) => <div className={panel + ' p-5'} key={label}>
          <p className="text-sm text-surface-500 dark:text-surface-400">{label}</p>
          <strong className="block text-2xl mt-2 text-primary-500">{value.toLocaleString()}</strong>
        </div>)}
      </div>}
      <div className="flex flex-wrap gap-3">
        <input type="search" aria-label="Search files" className={field + ' flex-1 min-w-48'} placeholder="Search filename or uploader" maxLength={255} value={search} onChange={filters(setSearch)} />
        <select aria-label="File type" className={field} value={type} onChange={filters(setType)}>
          <option value="">All types</option>
          {[...new Set([...(data?.types || []), type])].filter(Boolean).sort().map(t => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Sort files" className={field} value={sort} onChange={filters(setSort)}>
          {SORT_OPTIONS.slice(0, 4).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Button variant="danger" disabled={!selected.length || loading} onClick={() => setTargets(selected)}>Delete selected ({selected.length})</Button>
      </div>
      {loading ? <p>Loading files…</p> : !data ? <p>Files unavailable</p> : !data.files.length ? <p>No files found</p> : (
        <div className={panel + ' overflow-x-auto'}>
          <table className="w-full text-left text-sm [&_td]:p-3 [&_th]:p-3">
            <thead className="bg-surface-100 dark:bg-surface-800"><tr>
              <th><input type="checkbox" aria-label="Select this page" checked={selected.length === data.files.length}
                onChange={e => setSelected(e.target.checked ? data.files : [])} /></th>
              {['Filename','Type','Size','Uploader','Uploaded','Actions'].map(label => <th key={label}>{label}</th>)}
            </tr></thead>
            <tbody>{data.files.map(file => (
              <tr key={file._id} className="border-t border-surface-200 dark:border-surface-800 hover:bg-primary-500/5">
                <td><input type="checkbox" aria-label={'Select ' + file.originalFilename} checked={selected.includes(file)}
                  onChange={e => setSelected(e.target.checked ? [...selected, file] : selected.filter(f => f !== file))} /></td>
                <td className="min-w-40 max-w-xs break-all font-medium">{file.originalFilename}
                  {file.pending && <p className="text-amber-600">Deletion pending</p>}</td>
                <td className="uppercase">{file.extension}</td>
                <td className="whitespace-nowrap">{formatFileSize(file.size)}</td>
                <td className="max-w-40 break-words">{file.uploaderName}</td>
                <td>{formatDateFull(file.uploadDate)}</td>
                <td><div className="flex items-center gap-2">
                  {!file.pending && <>
                    <Button variant="ghost" size="sm" aria-label="Preview" icon={Eye} onClick={() => setPreview(file)} />
                    <a aria-label="Download" className="p-2" href={'/api/files/' + file._id + '/download'} target="_blank" rel="noopener noreferrer"><Download size={17} /></a>
                  </>}
                  <Button variant="ghost" size="sm" className="text-red-500" aria-label="Delete" icon={Trash2} onClick={() => setTargets([file])}>{file.pending && 'Retry'}</Button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {!!data?.pages && <div className="flex justify-center items-center gap-4">
        <Button variant="secondary" disabled={loading || page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
        {page} / {data.pages}
        <Button variant="secondary" disabled={loading || page >= data.pages} onClick={() => setPage(page + 1)}>Next</Button>
      </div>}
      {preview && <PreviewModal file={preview} isOpen onClose={() => setPreview(null)} />}
      <Modal isOpen={!!targets.length} title="Confirm deletion" onClose={() => !busy && close()}>
        <p className="break-all">Permanently delete {bulk ? targets.length + ' files' : targets[0]?.originalFilename} ({formatFileSize(targets.reduce((sum, f) => sum + f.size, 0))})?</p>
        {bulk && <label className="grid gap-2 mt-4">Type DELETE to confirm
          <input className={field} value={word} onChange={e => setWord(e.target.value)} /></label>}
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" disabled={busy} onClick={close}>Cancel</Button>
          <Button variant="danger" disabled={bulk && word !== 'DELETE'} loading={busy} onClick={remove}>Delete</Button>
        </div>
      </Modal>
    </section>
  );
}
