import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, MapPin, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import StudentLayout from '../components/StudentLayout';
import api from '../services/api';

const emptyFilters = { search: '', location: '', company: '', jobType: '', skill: '' };

export default function StudentJobs() {
  const [filters, setFilters] = useState(emptyFilters);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadJobs(searchFilters = emptyFilters) {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(searchFilters).filter(([, value]) => value));
      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs);
    } catch (err) {
      setError(err.message || 'Could not load jobs.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    api.get('/jobs')
      .then(({ data }) => setJobs(data.jobs))
      .catch((err) => setError(err.message || 'Could not load jobs.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <StudentLayout>
      <h1 className="text-2xl font-bold text-slate-900">Find Jobs</h1>
      <p className="mt-1 text-sm text-slate-500">Explore active opportunities posted by recruiters.</p>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={(event) => { event.preventDefault(); loadJobs(filters); }} className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['search', 'Role or keyword'],
            ['location', 'Location'],
            ['company', 'Company'],
            ['skill', 'Required skill'],
          ].map(([field, label]) => (
            <label key={field} className="text-xs font-semibold text-slate-600">{label}
              <input value={filters[field]} onChange={(event) => setFilters((current) => ({ ...current, [field]: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
            </label>
          ))}
          <label className="text-xs font-semibold text-slate-600">Job type
            <select value={filters.jobType} onChange={(event) => setFilters((current) => ({ ...current, jobType: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal">
              <option value="">All types</option>
              {['Full-time', 'Internship', 'Contract', 'Part-time'].map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"><Search size={16} /> Search jobs</button>
          <button type="button" onClick={() => { setFilters(emptyFilters); loadJobs(emptyFilters); }} className="rounded-lg border px-4 py-2 text-sm font-semibold text-slate-700">Clear</button>
        </div>
      </form>

      {loading ? <p className="mt-8 text-sm text-slate-500">Loading active jobs...</p> : jobs.length === 0 ? (
        <section className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BriefcaseBusiness className="mx-auto text-slate-400" size={26} />
          <p className="mt-3 text-sm font-semibold text-slate-700">No active jobs match your search.</p>
        </section>
      ) : (
        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {jobs.map((job) => (
            <article key={job._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-indigo-600">{job.company?.name}</p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">{job.title}</h2>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{job.jobType}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{job.location}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} />Deadline {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                {job.salary && <span>{job.salary}</span>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(job.requiredSkills || []).slice(0, 6).map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{skill}</span>)}
                {!job.requiredSkills?.length && <span className="text-xs text-slate-400">No skills specified</span>}
              </div>
              <div className="mt-5 border-t pt-4 text-xs text-slate-500">
                Eligibility: CGPA {job.minimumCGPA || 0}+{job.eligibleBranches?.length ? ` · ${job.eligibleBranches.join(', ')}` : ''}{job.graduationYear ? ` · Class of ${job.graduationYear}` : ''}
              </div>
              <Link to={`/student/jobs/${job._id}`} className="mt-4 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">View details</Link>
            </article>
          ))}
        </div>
      )}
    </StudentLayout>
  );
}
