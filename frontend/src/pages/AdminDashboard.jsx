import { useEffect, useState } from 'react';
import {
  BriefcaseBusiness,
  CircleCheck,
  FileText,
  GraduationCap,
  Users,
  UserRoundCheck,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

const cards = [
  { key: 'students', label: 'Total students', icon: GraduationCap, color: 'bg-blue-50 text-blue-700' },
  { key: 'recruiters', label: 'Total recruiters', icon: Users, color: 'bg-violet-50 text-violet-700' },
  { key: 'jobs', label: 'Active and closed jobs', icon: BriefcaseBusiness, color: 'bg-amber-50 text-amber-700' },
  { key: 'applications', label: 'Total applications', icon: FileText, color: 'bg-cyan-50 text-cyan-700' },
  { key: 'shortlisted', label: 'Shortlisted / interviewing', icon: CircleCheck, color: 'bg-emerald-50 text-emerald-700' },
  { key: 'selected', label: 'Selected candidates', icon: UserRoundCheck, color: 'bg-pink-50 text-pink-700' },
];

export default function AdminDashboard() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/statistics')
      .then(({ data }) => setStatistics(data.statistics))
      .catch((err) => setError(err.message || 'Could not load placement statistics.'))
      .finally(() => setLoading(false));
  }, []);

  const chartMaximum = Math.max(statistics?.applications || 0, statistics?.shortlisted || 0, statistics?.selected || 0, 1);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-slate-900">Placement Overview</h1>
      <p className="mt-1 text-sm text-slate-500">Live counts from the placement database.</p>
      {error && <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ key, label, icon: Icon, color }) => (
          <section key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className={`rounded-lg p-2 ${color}`}><Icon size={20} /></div>
              <p className="text-2xl font-bold text-slate-900">{loading ? '…' : statistics ? statistics[key] : '—'}</p>
            </div>
            <p className="mt-4 text-sm font-medium text-slate-500">{label}</p>
          </section>
        ))}
      </div>

      <section className="mt-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">Placement pipeline</h2>
        {loading ? <p className="mt-5 text-sm text-slate-500">Loading statistics...</p> : (
          <div className="mt-6 space-y-5">
            {[
              ['Applications', statistics.applications, 'bg-indigo-600'],
              ['Shortlisted / interviewing', statistics.shortlisted, 'bg-emerald-600'],
              ['Selected', statistics.selected, 'bg-amber-500'],
            ].map(([label, value, color]) => (
              <div key={label}>
                <div className="mb-2 flex justify-between text-sm"><span className="text-slate-600">{label}</span><strong>{value}</strong></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${value ? Math.max((value / chartMaximum) * 100, 2) : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
