import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarCheck, CircleCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';

export default function RecruiterDashboard() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const cards = [
    { key: 'activeJobs', label: 'Active jobs', icon: BriefcaseBusiness, color: 'bg-blue-50 text-blue-700' },
    { key: 'totalApplicants', label: 'Total applicants', icon: Users, color: 'bg-violet-50 text-violet-700' },
    { key: 'shortlisted', label: 'Shortlisted', icon: CircleCheck, color: 'bg-emerald-50 text-emerald-700' },
    { key: 'interviews', label: 'Interviews', icon: CalendarCheck, color: 'bg-amber-50 text-amber-700' },
  ];

  useEffect(() => {
    api.get('/recruiters/dashboard')
      .then(({ data }) => setStatistics(data.statistics))
      .catch((err) => setError(err.message || 'Could not load recruiter statistics.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <RecruiterLayout>
      <h1 className="text-2xl font-bold text-slate-900">Recruiter Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Overview of your placement activity.</p>

      {error && <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">Get started</h2>
        <p className="mt-2 text-sm text-slate-600">Complete your company profile before posting your first opportunity.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/recruiter/company" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Company profile</Link>
          <Link to="/recruiter/jobs/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Post a job</Link>
        </div>
      </section>
    </RecruiterLayout>
  );
}
