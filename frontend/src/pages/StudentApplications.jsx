import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StudentLayout from '../components/StudentLayout';
import api from '../services/api';

function statusStyle(status) {
  if (status === 'Accepted' || status === 'Offer Extended') return 'bg-emerald-50 text-emerald-700';
  if (status === 'Rejected') return 'bg-rose-50 text-rose-700';
  if (status === 'Interview Scheduled' || status === 'ATS Shortlisted') return 'bg-indigo-50 text-indigo-700';
  return 'bg-slate-100 text-slate-600';
}

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/applications/my')
      .then(({ data }) => setApplications(data.applications))
      .catch((err) => setError(err.message || 'Could not load your applications.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <StudentLayout>
      <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
      <p className="mt-1 text-sm text-slate-500">Review application status and ATS skill matches.</p>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {loading ? <p className="mt-8 text-sm text-slate-500">Loading applications...</p> : applications.length ? (
        <div className="mt-6 space-y-4">
          {applications.map((application) => (
            <article key={application._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-indigo-600">{application.job?.company?.name || 'Company'}</p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">{application.job?.title || 'Job removed'}</h2>
                  <p className="mt-1 text-xs text-slate-500">Applied {new Date(application.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-indigo-700">{application.atsScore}%</p>
                  <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(application.status)}`}>{application.status}</span>
                </div>
              </div>
              <div className="mt-5 grid gap-4 border-t pt-4 sm:grid-cols-2">
                <div><p className="text-xs font-bold uppercase text-emerald-700">Matched skills</p><p className="mt-1 text-sm text-slate-600">{application.matchedSkills?.length ? application.matchedSkills.join(', ') : 'None'}</p></div>
                <div><p className="text-xs font-bold uppercase text-rose-700">Missing skills</p><p className="mt-1 text-sm text-slate-600">{application.missingSkills?.length ? application.missingSkills.join(', ') : 'None'}</p></div>
              </div>
              {application.job?._id && <Link to={`/student/jobs/${application.job._id}`} className="mt-4 inline-flex text-sm font-semibold text-indigo-600">View job →</Link>}
            </article>
          ))}
        </div>
      ) : (
        <section className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-800">No applications yet</p>
          <p className="mt-2 text-sm text-slate-500">Explore opportunities and apply with your uploaded PDF resume.</p>
          <Link to="/student/jobs" className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Browse jobs</Link>
        </section>
      )}
    </StudentLayout>
  );
}
