import { useEffect, useState } from 'react';
import api from '../api';
import { categoryLabels, statusConfig } from '../lib/constants';

interface ReportsData {
  summary: {
    totalDocuments: number;
    uploadsThisMonth: number;
    approvedThisMonth: number;
    approvalRate: number;
    avgReviewDays: number;
    pending: number;
    approved: number;
    rejected: number;
    expired: number;
  };
  byStatus: { _id: string; count: number }[];
  byCategory: { _id: string; count: number }[];
  topCompanies: { _id: string; count: number }[];
  monthlyUploads: { _id: { year: number; month: number }; count: number }[];
}

const monthName = (month: number) =>
  new Date(2000, month - 1, 1).toLocaleString('en-US', { month: 'short' });

export default function Reports() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/documents/reports')
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-8 h-8 border-2 border-vault-200 border-t-vault-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return <div className="dv-card p-8 text-center text-red-600">{error || 'No data'}</div>;
  }

  const { summary, byStatus, byCategory, topCompanies, monthlyUploads } = data;
  const maxStatus = Math.max(...byStatus.map((s) => s.count), 1);
  const maxCategory = Math.max(...byCategory.map((c) => c.count), 1);
  const maxMonthly = Math.max(...monthlyUploads.map((m) => m.count), 1);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-navy-900">Compliance Reports</h1>
        <p className="text-sm text-stone-500 mt-1">Live analytics from your document vault</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {[
          { label: 'Total Documents', val: summary.totalDocuments, icon: '📋' },
          { label: 'Uploads This Month', val: summary.uploadsThisMonth, icon: '📤' },
          { label: 'Approval Rate', val: `${summary.approvalRate}%`, icon: '✅' },
          { label: 'Avg Review Time', val: `${summary.avgReviewDays}d`, icon: '⏱️' },
        ].map((s) => (
          <div key={s.label} className="dv-stat">
            <div className="text-2xl">{s.icon}</div>
            <div>
              <p className="text-2xl font-bold text-navy-900">{s.val}</p>
              <p className="text-xs text-stone-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="dv-card p-6">
          <h2 className="font-serif font-bold text-navy-900 mb-4">Status Breakdown</h2>
          <div className="space-y-3">
            {byStatus.map((item) => {
              const cfg = statusConfig[item._id];
              return (
                <div key={item._id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-stone-600">{cfg?.label || item._id}</span>
                    <span className="font-semibold text-navy-900">{item.count}</span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-vault-500 rounded-full transition-all"
                      style={{ width: `${(item.count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {byStatus.length === 0 && <p className="text-sm text-stone-400">No documents yet</p>}
          </div>
        </div>

        <div className="dv-card p-6">
          <h2 className="font-serif font-bold text-navy-900 mb-4">By Category</h2>
          <div className="space-y-3">
            {byCategory.map((item) => (
              <div key={item._id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-stone-600">{categoryLabels[item._id] || item._id}</span>
                  <span className="font-semibold text-navy-900">{item.count}</span>
                </div>
                <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-navy-700 rounded-full transition-all"
                    style={{ width: `${(item.count / maxCategory) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="dv-card p-6">
          <h2 className="font-serif font-bold text-navy-900 mb-4">Monthly Uploads</h2>
          {monthlyUploads.length === 0 ? (
            <p className="text-sm text-stone-400">No upload history yet</p>
          ) : (
            <div className="flex items-end gap-2 h-40">
              {monthlyUploads.map((item) => (
                <div key={`${item._id.year}-${item._id.month}`} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-semibold text-navy-900">{item.count}</span>
                  <div
                    className="w-full bg-vault-500 rounded-t-md transition-all"
                    style={{ height: `${(item.count / maxMonthly) * 100}%`, minHeight: item.count ? 8 : 0 }}
                  />
                  <span className="text-[10px] text-stone-400">{monthName(item._id.month)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {topCompanies.length > 0 && (
          <div className="dv-card p-6">
            <h2 className="font-serif font-bold text-navy-900 mb-4">Top Companies</h2>
            <div className="space-y-3">
              {topCompanies.map((item, i) => (
                <div key={item._id} className="flex items-center justify-between py-2 border-b border-stone-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-vault-50 text-vault-700 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-navy-900">{item._id}</span>
                  </div>
                  <span className="text-sm text-stone-500">{item.count} docs</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="dv-card p-6 mt-4">
        <h2 className="font-serif font-bold text-navy-900 mb-3">Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div><p className="text-2xl font-bold text-amber-600">{summary.pending}</p><p className="text-xs text-stone-500">Pending</p></div>
          <div><p className="text-2xl font-bold text-emerald-600">{summary.approved}</p><p className="text-xs text-stone-500">Approved</p></div>
          <div><p className="text-2xl font-bold text-red-500">{summary.rejected}</p><p className="text-xs text-stone-500">Rejected</p></div>
          <div><p className="text-2xl font-bold text-stone-500">{summary.expired}</p><p className="text-xs text-stone-500">Expired</p></div>
        </div>
      </div>
    </div>
  );
}
