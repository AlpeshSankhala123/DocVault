import { useEffect, useState } from 'react';
import api from '../api';
import { categoryLabels } from '../lib/constants';

interface AlertItem {
  _id: string;
  title: string;
  company: string;
  category: string;
  expiryDate?: string;
  daysLeft?: number;
  daysOverdue?: number;
  daysPending?: number;
  status?: string;
  reviewNotes?: string;
  rejectedAt?: string;
}

interface AlertsData {
  counts: {
    expiringSoon: number;
    expired: number;
    pendingReview: number;
    recentlyRejected: number;
  };
  expiringSoon: AlertItem[];
  expired: AlertItem[];
  pendingReview: AlertItem[];
  recentlyRejected: AlertItem[];
}

function AlertSection({
  title, icon, color, items, emptyText, renderMeta,
}: {
  title: string;
  icon: string;
  color: string;
  items: AlertItem[];
  emptyText: string;
  renderMeta: (item: AlertItem) => string;
}) {
  return (
    <div className="dv-card overflow-hidden">
      <div className={`px-5 py-4 border-b border-stone-100 flex items-center gap-2 ${color}`}>
        <span className="text-lg">{icon}</span>
        <h2 className="font-serif font-bold text-navy-900">{title}</h2>
        <span className="ml-auto text-xs font-bold bg-white/80 px-2 py-0.5 rounded-full">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="p-6 text-sm text-stone-400 text-center">{emptyText}</p>
      ) : (
        <div className="divide-y divide-stone-50">
          {items.map((item) => (
            <div key={item._id} className="px-5 py-4 hover:bg-stone-50/50 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-navy-900 truncate">{item.title}</p>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {item.company} · {categoryLabels[item.category] || item.category}
                  </p>
                  {item.reviewNotes && (
                    <p className="text-xs text-red-500 mt-1 line-clamp-2">{item.reviewNotes}</p>
                  )}
                </div>
                <span className="text-xs font-semibold text-stone-500 shrink-0">{renderMeta(item)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Alerts() {
  const [data, setData] = useState<AlertsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/documents/alerts')
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load alerts'))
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

  const totalAlerts =
    data.counts.expiringSoon + data.counts.expired + data.counts.pendingReview + data.counts.recentlyRejected;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-navy-900">Alerts</h1>
        <p className="text-sm text-stone-500 mt-1">
          {totalAlerts} active alert{totalAlerts !== 1 ? 's' : ''} requiring attention
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {[
          { label: 'Expiring Soon', val: data.counts.expiringSoon, icon: '⚠️', color: 'text-orange-600 bg-orange-50' },
          { label: 'Expired', val: data.counts.expired, icon: '🔴', color: 'text-red-600 bg-red-50' },
          { label: 'Stale Reviews', val: data.counts.pendingReview, icon: '⏳', color: 'text-amber-600 bg-amber-50' },
          { label: 'Recently Rejected', val: data.counts.recentlyRejected, icon: '❌', color: 'text-rose-600 bg-rose-50' },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AlertSection
          title="Expiring Within 30 Days"
          icon="⚠️"
          color="bg-orange-50"
          items={data.expiringSoon}
          emptyText="No documents expiring soon"
          renderMeta={(item) => `${item.daysLeft} days left`}
        />
        <AlertSection
          title="Expired Documents"
          icon="🔴"
          color="bg-red-50"
          items={data.expired}
          emptyText="No expired documents"
          renderMeta={(item) => item.daysOverdue ? `${item.daysOverdue}d overdue` : 'Expired'}
        />
        <AlertSection
          title="Pending Review 7+ Days"
          icon="⏳"
          color="bg-amber-50"
          items={data.pendingReview}
          emptyText="No stale pending reviews"
          renderMeta={(item) => `${item.daysPending}d waiting`}
        />
        <AlertSection
          title="Recently Rejected"
          icon="❌"
          color="bg-rose-50"
          items={data.recentlyRejected}
          emptyText="No recent rejections"
          renderMeta={(item) => item.rejectedAt ? new Date(item.rejectedAt).toLocaleDateString() : ''}
        />
      </div>
    </div>
  );
}
