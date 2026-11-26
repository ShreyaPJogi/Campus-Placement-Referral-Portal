import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StudentLayout from '../components/StudentLayout';
import api from '../services/api';

export default function StudentJobDetails() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [application, setApplication] = useState(null);

  useEffect(() => {
    api.get(`/jobs/${jobId}`)
      .then(({ data }) => setJob(data.job))
      .catch((err) => setError(err.message || 'Could not load this job.'))
      .finally(() => setLoading(false));
    api.get('/applications/my')
      .then(({ data }) => {
        const existing = data.applications.find((item) => item.job?._id === jobId);
        if (existing) setApplication(existing);
      })
      .catch((err) => setError(err.message || 'Could not check your application status.'));
  }, [jobId]);

  async function apply() {
    setApplying(true);
    setError('');
    try {
      const { data } = await api.post('/applications', { jobId });
      setApplication(data.application);
    } catch (err) {
      setError(err.message || 'Could not apply for this job.');
    } finally {
      setApplying(false);
    }
  }

  return (
    <StudentLayout>
      <Link to="/student/jobs" className="text-sm font-semibold text-indigo-600">← Back to jobs</Link>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error} {error.includes('resume') && <Link className="font-semibold underline" to="/student/resume">Upload a resume</Link>}</div>}
      {loading ? <p className="mt-6 text-sm text-slate-500">Loading job details...</p> : job ? (
        <article className="mt-5 max-w-4xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="font-semibold text-indigo-600">{job.company?.name}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{job.title}</h1>
          <p className="mt-3 text-sm text-slate-500">{job.location} · {job.jobType}{job.salary ? ` · ${job.salary}` : ''}</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-4"><p className="text-xs uppercase text-slate-400">Minimum CGPA</p><p className="mt-1 font-semibold">{job.minimumCGPA || 0}</p></div>
            <div className="rounded-lg bg-slate-50 p-4"><p className="text-xs uppercase text-slate-400">Graduation year</p><p className="mt-1 font-semibold">{job.graduationYear || 'Not specified'}</p></div>
            <div className="rounded-lg bg-slate-50 p-4"><p className="text-xs uppercase text-slate-400">Application deadline</p><p className="mt-1 font-semibold">{new Date(job.applicationDeadline).toLocaleDateString()}</p></div>
          </div>
          <section className="mt-7">
            <h2 className="font-bold text-slate-900">About the role</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{job.description}</p>
          </section>
          <section className="mt-7">
            <h2 className="font-bold text-slate-900">Required skills</h2>
            <div className="mt-3 flex flex-wrap gap-2">{job.requiredSkills?.length ? job.requiredSkills.map((skill) => <span key={skill} className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">{skill}</span>) : <p className="text-sm text-slate-500">No required skills listed; ATS score will be 0 because there are no keywords to compare.</p>}</div>
          </section>
          <section className="mt-7">
            <h2 className="font-bold text-slate-900">Eligibility</h2>
            <p className="mt-2 text-sm text-slate-600">Minimum CGPA {job.minimumCGPA || 0}{job.eligibleBranches?.length ? ` · Eligible branches: ${job.eligibleBranches.join(', ')}` : ' · All branches'}{job.graduationYear ? ` · Graduation year ${job.graduationYear}` : ''}</p>
          </section>

          {application ? (
            <section className="mt-8 rounded-xl border border-indigo-100 bg-indigo-50/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-sm font-semibold text-slate-700">Application submitted</p><p className="mt-1 text-sm text-slate-500">Status: {application.status}</p></div>
                <p className="text-3xl font-bold text-indigo-700">{application.atsScore}%</p>
              </div>
              <p className="mt-2 text-xs text-slate-500">Keyword match score: matched required skills divided by total required skills.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><p className="text-xs font-bold uppercase text-emerald-700">Matched</p><p className="mt-2 text-sm text-slate-700">{application.matchedSkills?.length ? application.matchedSkills.join(', ') : 'None'}</p></div>
                <div><p className="text-xs font-bold uppercase text-rose-700">Missing</p><p className="mt-2 text-sm text-slate-700">{application.missingSkills?.length ? application.missingSkills.join(', ') : 'None'}</p></div>
              </div>
              <Link to="/student/applications" className="mt-4 inline-flex text-sm font-semibold text-indigo-600">View my applications →</Link>
            </section>
          ) : (
            <button onClick={apply} disabled={applying} className="mt-8 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white disabled:opacity-60">{applying ? 'Calculating match...' : 'Apply with my resume'}</button>
          )}
        </article>
      ) : null}
    </StudentLayout>
  );
}
