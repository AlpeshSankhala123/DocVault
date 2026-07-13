import { useState, useEffect, FormEvent } from 'react';
import api from '../api';
import FileUpload from '../components/FileUpload';
import { categoryIcon, categoryLabels, statusConfig } from '../lib/constants';

interface Doc {
  _id: string; title: string; description: string; category: string; status: string;
  company: string; fileName: string; fileSize: number; expiryDate?: string;
  uploadedBy: { name: string }; reviewedBy?: { name: string }; createdAt: string;
}
interface Stats {
  byStatus: { _id: string; count: number }[];
  byCategory: { _id: string; count: number }[];
  expiringSoon: number; pendingReview: number;
}
interface LayoutContext {
  user: { name: string; role: string; company?: string };
}

export default function Documents() {
  const user = JSON.parse(localStorage.getItem('dv_user') || 'null') as LayoutContext['user'];
  const [docs, setDocs] = useState<Doc[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filters, setFilters] = useState({ category: '', status: '', search: '' });
  const [showUpload, setShowUpload] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '', description: '', category: 'kyc', company: user?.company || '', expiryDate: '',
  });
  const [file, setFile] = useState<File | null>(null);

  const canReview = ['admin', 'compliance_officer'].includes(user.role);

  const load = async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const [docsRes, statsRes] = await Promise.all([
      api.get('/documents', { params }),
      api.get('/documents/stats'),
    ]);
    setDocs(docsRes.data);
    setStats(statsRes.data);
  };

  useEffect(() => { load(); }, [filters]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setUploadError('Please attach a file before submitting.');
      return;
    }

    setUploading(true);
    setUploadError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      Object.entries(uploadForm).forEach(([k, v]) => { if (v) formData.append(k, v); });

      await api.post('/documents', formData);
      setShowUpload(false);
      setFile(null);
      setUploadForm({
        title: '', description: '', category: 'kyc', company: user?.company || '', expiryDate: '',
      });
      await load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setUploadError(msg || 'Upload failed. Please try again or sign in again.');
    } finally {
      setUploading(false);
    }
  };

  const handleReview = async (id: string, status: string) => {
    await api.put(`/documents/${id}/review`, { status, reviewNotes: `Reviewed by ${user.name}` });
    load();
  };

  const statMap = (arr: { _id: string; count: number }[]) =>
    Object.fromEntries(arr.map((s) => [s._id, s.count]));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-navy-900">Document Vault</h1>
          <p className="text-sm text-stone-500 mt-1">Compliance workflow management</p>
        </div>
        <button onClick={() => { setShowUpload(true); setUploadError(''); }} className="dv-btn-teal text-sm">
          + Upload
        </button>
      </div>
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {[
              { label: 'Pending Review', val: stats.pendingReview, icon: '⏳', color: 'text-amber-600 bg-amber-50' },
              { label: 'Approved', val: statMap(stats.byStatus).approved || 0, icon: '✅', color: 'text-emerald-600 bg-emerald-50' },
              { label: 'Expiring Soon', val: stats.expiringSoon, icon: '⚠️', color: 'text-orange-600 bg-orange-50' },
              { label: 'Total Docs', val: docs.length, icon: '📋', color: 'text-navy-700 bg-stone-100' },
            ].map((s) => (
              <div key={s.label} className="dv-stat">
                <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center text-lg`}>{s.icon}</div>
                <div>
                  <p className="text-2xl font-bold text-navy-900">{s.val}</p>
                  <p className="text-xs text-stone-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="dv-card p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input className="dv-input" placeholder="🔍 Search documents..." value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
            <select className="dv-input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
              <option value="">All Categories</option>
              {Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="dv-input" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Statuses</option>
              {Object.keys(statusConfig).map((s) => <option key={s} value={s}>{statusConfig[s].label}</option>)}
            </select>
          </div>
        </div>

        {showUpload && (
          <form onSubmit={handleUpload} className="dv-card p-6 mb-6 space-y-4 border-2 border-vault-200">
            <div>
              <h3 className="font-serif font-bold text-navy-900 text-lg">Upload Document</h3>
              <p className="text-sm text-stone-500">Submit a file for compliance review</p>
            </div>
            {uploadError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{uploadError}</div>
            )}
            <input className="dv-input" placeholder="Document title" value={uploadForm.title}
              onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })} required />
            <textarea className="dv-input" placeholder="Description" rows={2} value={uploadForm.description}
              onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select className="dv-input" value={uploadForm.category}
                onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}>
                {Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input className="dv-input" type="date" value={uploadForm.expiryDate}
                onChange={(e) => setUploadForm({ ...uploadForm, expiryDate: e.target.value })} />
            </div>
            {!user.company && (
              <input className="dv-input" placeholder="Company name" value={uploadForm.company}
                onChange={(e) => setUploadForm({ ...uploadForm, company: e.target.value })} required />
            )}
            <div>
              <label className="text-xs font-semibold text-stone-600 uppercase tracking-wide mb-2 block">Attach file</label>
              <FileUpload file={file} onChange={setFile} />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="dv-btn-teal" disabled={!file || uploading}>
                {uploading ? 'Uploading...' : 'Submit for Review'}
              </button>
              <button type="button" onClick={() => { setShowUpload(false); setFile(null); setUploadError(''); }}
                className="text-stone-500 px-4 py-2 hover:text-navy-900">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => {
            const cfg = statusConfig[doc.status] || statusConfig.pending;
            return (
              <div key={doc._id} className={`dv-doc-card ${cfg.border}`}>
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-11 h-11 rounded-lg bg-stone-50 border border-stone-100 flex items-center justify-center text-xl shrink-0">
                    {categoryIcon[doc.category] || '📄'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-navy-900 truncate">{doc.title}</h3>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${cfg.bg}`}>{cfg.label}</span>
                    </div>
                    <p className="text-sm text-stone-500 line-clamp-2">{doc.description}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-400 mb-4">
                  <span>{categoryLabels[doc.category]}</span>
                  <span>{doc.company}</span>
                  <span>{doc.fileName}</span>
                  <span>{(doc.fileSize / 1024).toFixed(0)} KB</span>
                  {doc.expiryDate && (
                    <span className={new Date(doc.expiryDate) < new Date() ? 'text-red-500 font-medium' : ''}>
                      Exp: {new Date(doc.expiryDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                  <span className="text-xs text-stone-400">By {doc.uploadedBy?.name}</span>
                  {canReview && ['pending', 'under_review'].includes(doc.status) && (
                    <div className="flex gap-2">
                      <button onClick={() => handleReview(doc._id, 'approved')}
                        className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors">
                        Approve
                      </button>
                      <button onClick={() => handleReview(doc._id, 'rejected')}
                        className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {docs.length === 0 && (
          <div className="dv-card text-center py-16 text-stone-400">
            <p className="text-4xl mb-3">📂</p>
            <p>No documents found</p>
          </div>
        )}
    </div>
  );
}
