import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';

const initialForm = {
  title: '',
  description: '',
  location: '',
  jobType: 'Full-time',
  salary: '',
  requiredSkills: '',
  minimumCGPA: '0',
  eligibleBranches: '',
  graduationYear: '',
  applicationDeadline: '',
  openings: '1',
};

function dateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 10);
}

export default function RecruiterJobForm() {
  const { jobId } = useParams();
  const editing = Boolean(jobId);
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editing) return;
    api.get('/recruiters/jobs')
      .then(({ data }) => {
        const job = data.jobs.find((item) => item._id === jobId);
        if (!job) {
          setError('Job not found.');
          return;
        }
        setForm({
          title: job.title || '',
          description: job.description || '',
          location: job.location || '',
          jobType: job.jobType || 'Full-time',
          salary: job.salary || '',
          requiredSkills: (job.requiredSkills || []).join(', '),
          minimumCGPA: String(job.minimumCGPA ?? 0),
          eligibleBranches: (job.eligibleBranches || []).join(', '),
          graduationYear: job.graduationYear ? String(job.graduationYear) : '',
          applicationDeadline: dateInputValue(job.applicationDeadline),
          openings: String(job.openings || 1),
        });
      })
      .catch((err) => setError(err.message || 'Could not load this job.'))
      .finally(() => setLoading(false));
  }, [editing, jobId]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      requiredSkills: form.requiredSkills.split(',').map((item) => item.trim()).filter(Boolean),
      eligibleBranches: form.eligibleBranches.split(',').map((item) => item.trim()).filter(Boolean),
      minimumCGPA: Number(form.minimumCGPA),
      graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
      openings: Number(form.openings),
      applicationDeadline: new Date(`${form.applicationDeadline}T23:59:59`).toISOString(),
    };

    try {
      if (editing) await api.put(`/jobs/${jobId}`, payload);
      else await api.post('/jobs', payload);
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(err.message || 'Could not save this job.');
      setSaving(false);
    }
  }

  const textFields = [
    ['title', 'Job title', 'text', true],
    ['location', 'Location', 'text', true],
    ['salary', 'Salary / package', 'text', false],
    ['requiredSkills', 'Required skills (comma separated)', 'text', false],
    ['eligibleBranches', 'Eligible branches (comma separated)', 'text', false],
    ['minimumCGPA', 'Minimum CGPA (0–10)', 'number', true],
    ['graduationYear', 'Eligible graduation year', 'number', false],
    ['applicationDeadline', 'Application deadline', 'date', true],
    ['openings', 'Number of openings', 'number', true],
  ];

  return (
    <RecruiterLayout>
      <div>
        <Link to="/recruiter/jobs" className="text-sm font-semibold text-indigo-600">← Back to jobs</Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">{editing ? 'Edit job' : 'Post a job'}</h1>
        <p className="mt-1 text-sm text-slate-500">Enter role details and eligibility requirements.</p>
      </div>
      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Loading job...</p>
      ) : (
        <form onSubmit={submit} className="mt-6 max-w-4xl space-y-6">
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">Position details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {textFields.map(([field, label, type, required]) => (
                <label key={field} className="text-sm font-medium text-slate-700">
                  {label}
                  <input required={required} min={field === 'minimumCGPA' ? 0 : field === 'openings' ? 1 : undefined} max={field === 'minimumCGPA' ? 10 : undefined} type={type} value={form[field]} onChange={(event) => update(field, event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
                </label>
              ))}
              <label className="text-sm font-medium text-slate-700">Job type
                <select value={form.jobType} onChange={(event) => update('jobType', event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5">
                  {['Full-time', 'Internship', 'Contract', 'Part-time'].map((type) => <option key={type}>{type}</option>)}
                </select>
              </label>
            </div>
            <label className="mt-4 block text-sm font-medium text-slate-700">Description
              <textarea required rows="7" value={form.description} onChange={(event) => update('description', event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
          </section>
          <div className="flex gap-3">
            <button disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Save changes' : 'Publish job'}</button>
            <Link to="/recruiter/jobs" className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-700">Cancel</Link>
          </div>
        </form>
      )}
    </RecruiterLayout>
  );
}
