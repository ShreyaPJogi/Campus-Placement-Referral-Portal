import { useEffect, useState } from 'react';
import { Briefcase, CircleCheck, FileText, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import StudentLayout from '../components/StudentLayout';
import api from '../services/api';

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [applicationStats, setApplicationStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/students/profile')
      .then(({ data }) => setProfile(data.profile))
      .catch((err) => setError(err.message || 'Could not load profile.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    api.get('/applications/my')
      .then(({ data }) => {
        const applications = data.applications;
        setApplicationStats({
          total: applications.length,
          shortlisted: applications.filter((item) => item.status === 'ATS Shortlisted').length,
          interviews: applications.filter((item) => item.status === 'Interview Scheduled').length,
          offers: applications.filter((item) => ['Offer Extended', 'Accepted'].includes(item.status)).length,
        });
      })
      .catch((err) => setError(err.message || 'Could not load application statistics.'));
  }, []);

  const cards = [
    { label: 'Applications', value: applicationStats?.total, icon: Briefcase, color: 'bg-blue-50 text-blue-700' },
    { label: 'Shortlisted', value: applicationStats?.shortlisted, icon: CircleCheck, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Interviews', value: applicationStats?.interviews, icon: FileText, color: 'bg-violet-50 text-violet-700' },
    { label: 'Offers', value: applicationStats?.offers, icon: Trophy, color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <StudentLayout>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Track your placement journey.</p>
      </div>

      {error && <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <section key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className={`rounded-lg p-2 ${color}`}><Icon size={20} /></div>
              <p className="text-2xl font-bold text-slate-900">{value ?? '—'}</p>
            </div>
            <p className="mt-4 text-sm font-medium text-slate-500">{label}</p>
          </section>
        ))}
      </div>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Profile overview</h2>
          <Link to="/student/profile" className="text-sm font-semibold text-indigo-600">Edit profile</Link>
        </div>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading profile...</p>
        ) : profile ? (
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div><dt className="text-xs uppercase text-slate-400">College</dt><dd className="mt-1 font-medium">{profile.college || 'Not added'}</dd></div>
            <div><dt className="text-xs uppercase text-slate-400">Branch</dt><dd className="mt-1 font-medium">{profile.branch || 'Not added'}</dd></div>
            <div><dt className="text-xs uppercase text-slate-400">CGPA</dt><dd className="mt-1 font-medium">{profile.cgpa ?? 'Not added'}</dd></div>
            <div><dt className="text-xs uppercase text-slate-400">Skills</dt><dd className="mt-1 font-medium">{profile.skills?.length ? profile.skills.join(', ') : 'Not added'}</dd></div>
          </dl>
        ) : null}
      </section>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link to="/student/jobs" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Browse jobs</Link>
        <Link to="/student/applications" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">My applications</Link>
      </div>
    </StudentLayout>
  );
}
