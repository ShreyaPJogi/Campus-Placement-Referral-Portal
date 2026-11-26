import { useEffect, useState } from 'react';
import { ExternalLink, Users } from 'lucide-react';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';

const statuses = ['Applied', 'ATS Shortlisted', 'Interview Scheduled', 'Offer Extended', 'Accepted', 'Rejected'];

export default function RecruiterApplicants() {
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState('');
  const [applications, setApplications] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/recruiters/jobs')
      .then(({ data }) => setJobs(data.jobs))
      .catch((err) => setError(err.message || 'Could not load your jobs.'))
      .finally(() => setLoadingJobs(false));
  }, []);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function loadApplicants(selectedJobId) {
    setJobId(selectedJobId);
    setApplications([]);
    setError('');
    if (!selectedJobId) return;
    setLoadingApplicants(true);
    try {
      const { data } = await api.get(`/jobs/${selectedJobId}/applicants`);
      setApplications(data.applications);
    } catch (err) {
      setError(err.message || 'Could not load applicants.');
    } finally {
      setLoadingApplicants(false);
    }
  }

  async function updateStatus(application, status) {
    setBusyId(application._id);
    setError('');
    try {
      const { data } = await api.put(`/applications/${application._id}/status`, { status });
      setApplications((current) => current.map((item) => item._id === application._id
        ? { ...item, status: data.application.status }
        : item));
    } catch (err) {
      setError(err.message || 'Could not update application status.');
    } finally {
      setBusyId('');
    }
  }

  async function viewResume(application) {
    setError('');
    try {
      const { data } = await api.get(`/applications/${application._id}/resume`, { responseType: 'blob' });
      setPreviewUrl(URL.createObjectURL(data));
    } catch (err) {
      setError(err.message || 'Could not open candidate resume.');
    }
  }

  return (
    <RecruiterLayout>
      <h1 className="text-2xl font-bold text-slate-900">Applicants</h1>
      <p className="mt-1 text-sm text-slate-500">Candidates are sorted by ATS match score, highest first.</p>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <label className="block max-w-xl text-sm font-semibold text-slate-700">Select one of your jobs
          <select disabled={loadingJobs} value={jobId} onChange={(event) => loadApplicants(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal">
            <option value="">{loadingJobs ? 'Loading jobs...' : 'Choose a job'}</option>
            {jobs.map((job) => <option key={job._id} value={job._id}>{job.title} · {job.company?.name}</option>)}
          </select>
        </label>
      </section>

      {jobId && (
        <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {loadingApplicants ? <p className="p-6 text-sm text-slate-500">Loading applicants...</p> : applications.length === 0 ? (
            <div className="p-10 text-center"><Users className="mx-auto text-slate-400" size={26} /><p className="mt-3 font-semibold text-slate-800">No applicants yet</p><p className="mt-1 text-sm text-slate-500">Applications will appear here when students apply.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>{['Candidate', 'College / Branch', 'CGPA', 'ATS', 'Matched skills', 'Missing skills', 'Status', 'Resume'].map((column) => <th key={column} className="px-4 py-3 font-semibold">{column}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((application) => {
                    const student = application.student;
                    return (
                      <tr key={application._id} className="align-top">
                        <td className="px-4 py-4"><p className="font-semibold text-slate-900">{student?.user?.name || 'Unknown'}</p><p className="text-xs text-slate-500">{student?.user?.email}</p></td>
                        <td className="px-4 py-4"><p>{student?.college || '—'}</p><p className="text-xs text-slate-500">{student?.branch || '—'}</p></td>
                        <td className="px-4 py-4">{student?.cgpa ?? '—'}</td>
                        <td className="px-4 py-4"><span className="font-bold text-indigo-700">{application.atsScore}%</span></td>
                        <td className="max-w-48 px-4 py-4 text-emerald-700">{application.matchedSkills?.length ? application.matchedSkills.join(', ') : 'None'}</td>
                        <td className="max-w-48 px-4 py-4 text-rose-700">{application.missingSkills?.length ? application.missingSkills.join(', ') : 'None'}</td>
                        <td className="px-4 py-4">
                          <select disabled={busyId === application._id} value={application.status} onChange={(event) => updateStatus(application, event.target.value)} className="rounded-md border border-slate-300 px-2 py-1.5 text-xs">
                            {statuses.map((status) => <option key={status}>{status}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          {application.resume && <button onClick={() => viewResume(application)} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"><ExternalLink size={14} /> View</button>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Candidate resume">
          <div className="flex h-[90vh] w-full max-w-5xl flex-col rounded-xl bg-white p-3">
            <div className="flex justify-end"><button onClick={() => setPreviewUrl('')} className="rounded-lg border px-3 py-1.5 text-sm font-semibold text-slate-700">Close</button></div>
            <iframe title="Candidate resume PDF" src={previewUrl} className="mt-2 min-h-0 flex-1 rounded-lg border" />
          </div>
        </div>
      )}
    </RecruiterLayout>
  );
}
