import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/recruiters/jobs')
      .then(({ data }) => setJobs(data.jobs))
      .catch((err) => setError(err.message || 'Could not load jobs.'))
      .finally(() => setLoading(false));
  }, []);

  async function toggleStatus(job) {
    setError('');
    try {
      const status = job.status === 'active' ? 'closed' : 'active';
      const { data } = await api.put(`/jobs/${job._id}`, { status });
      setJobs((current) => current.map((item) => item._id === job._id ? data.job : item));
    } catch (err) {
      setError(err.message || 'Could not update job status.');
    }
  }

  async function removeJob(job) {
    if (!window.confirm(`Remove "${job.title}" from your listings?`)) return;
    setError('');
    try {
      await api.delete(`/jobs/${job._id}`);
      setJobs((current) => current.filter((item) => item._id !== job._id));
    } catch (err) {
      setError(err.message || 'Could not remove job.');
    }
  }

  return (
    <RecruiterLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Jobs</h1>
          <p className="mt-1 text-sm text-slate-500">Create, edit, close, and remove your job listings.</p>
        </div>
        <Link to="/recruiter/jobs/new" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={17} /> Post a job</Link>
      </div>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Loading your job listings...</p>
      ) : jobs.length === 0 ? (
        <section className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">No jobs posted yet</h2>
          <p className="mt-2 text-sm text-slate-500">Create a job listing to start receiving applications.</p>
          <Link to="/recruiter/jobs/new" className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Create your first job</Link>
        </section>
      ) : (
        <div className="mt-6 space-y-4">
          {jobs.map((job) => (
            <article key={job._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${job.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{job.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{job.company?.name} · {job.jobType}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/recruiter/jobs/${job._id}/edit`} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium"><Pencil size={15} /> Edit</Link>
                  <button onClick={() => toggleStatus(job)} className="rounded-lg border px-3 py-2 text-sm font-medium">{job.status === 'active' ? 'Close job' : 'Reopen'}</button>
                  <button onClick={() => removeJob(job)} aria-label={`Remove ${job.title}`} className="rounded-lg border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{job.location}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} />Deadline {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                {job.salary && <span>{job.salary}</span>}
              </div>
              {!!job.requiredSkills?.length && <div className="mt-4 flex flex-wrap gap-2">{job.requiredSkills.map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{skill}</span>)}</div>}
            </article>
          ))}
        </div>
      )}
    </RecruiterLayout>
  );
}
