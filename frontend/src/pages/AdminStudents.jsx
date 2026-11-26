import { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

const initialFilters = { branch: '', graduationYear: '', minCGPA: '', maxCGPA: '', skill: '' };

function StudentTable({ students, onToggle, busyUser }) {
  if (!students.length) {
    return <p className="px-5 py-8 text-center text-sm text-slate-500">No students match these filters.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>{['Student', 'Branch', 'CGPA', 'Graduation', 'Skills', 'Account'].map((column) => <th key={column} className="px-4 py-3 font-semibold">{column}</th>)}<th className="px-4 py-3">Action</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {students.map((student) => (
            <tr key={student._id}>
              <td className="px-4 py-3"><p className="font-semibold text-slate-900">{student.user?.name || 'Unknown'}</p><p className="text-xs text-slate-500">{student.user?.email}</p></td>
              <td className="px-4 py-3">{student.branch || '—'}</td>
              <td className="px-4 py-3">{student.cgpa ?? '—'}</td>
              <td className="px-4 py-3">{student.graduationYear || '—'}</td>
              <td className="max-w-56 px-4 py-3">{student.skills?.length ? student.skills.join(', ') : '—'}</td>
              <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${student.user?.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{student.user?.isActive === false ? 'Disabled' : 'Active'}</span></td>
              <td className="px-4 py-3"><button disabled={busyUser === student.user?._id} onClick={() => onToggle(student)} className="text-xs font-semibold text-indigo-600 disabled:opacity-50">{student.user?.isActive === false ? 'Enable' : 'Disable'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminStudents() {
  const [filters, setFilters] = useState(initialFilters);
  const [students, setStudents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState('');
  const [eligibleStudents, setEligibleStudents] = useState(null);
  const [loading, setLoading] = useState(true);
  const [eligibleLoading, setEligibleLoading] = useState(false);
  const [busyUser, setBusyUser] = useState('');
  const [error, setError] = useState('');

  async function loadStudents(nextFilters = filters) {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(nextFilters).filter(([, value]) => value !== ''));
      const { data } = await api.get('/admin/students', { params });
      setStudents(data.students);
    } catch (err) {
      setError(err.message || 'Could not load students.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(initialFilters).filter(([, value]) => value !== ''));
    api.get('/admin/students', { params })
      .then(({ data }) => setStudents(data.students))
      .catch((err) => setError(err.message || 'Could not load students.'))
      .finally(() => setLoading(false));
    api.get('/admin/jobs')
      .then(({ data }) => setJobs(data.jobs.filter((job) => job.status !== 'deleted')))
      .catch((err) => setError(err.message || 'Could not load jobs for eligibility filtering.'));
  }, []);

  async function filterEligible(selectedJobId) {
    setJobId(selectedJobId);
    setEligibleStudents(null);
    if (!selectedJobId) return;
    setEligibleLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/students/eligible', { params: { jobId: selectedJobId } });
      setEligibleStudents(data.students);
    } catch (err) {
      setError(err.message || 'Could not determine eligible students.');
    } finally {
      setEligibleLoading(false);
    }
  }

  async function toggleUser(student) {
    const userId = student.user?._id;
    if (!userId) return;
    setBusyUser(userId);
    setError('');
    try {
      const { data } = await api.put(`/admin/users/${userId}/status`, { isActive: student.user.isActive === false });
      const update = (rows) => rows.map((row) => row.user?._id === userId ? { ...row, user: { ...row.user, isActive: data.user.isActive } } : row);
      setStudents(update);
      setEligibleStudents((current) => current
        ? data.user.isActive
          ? update(current)
          : current.filter((row) => row.user?._id !== userId)
        : current);
    } catch (err) {
      setError(err.message || 'Could not update user account.');
    } finally {
      setBusyUser('');
    }
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-slate-900">Students</h1>
      <p className="mt-1 text-sm text-slate-500">Search academic records and find students eligible for a job.</p>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={(event) => { event.preventDefault(); loadStudents(); }} className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['branch', 'Branch', 'text'],
            ['graduationYear', 'Graduation year', 'number'],
            ['minCGPA', 'Minimum CGPA', 'number'],
            ['maxCGPA', 'Maximum CGPA', 'number'],
            ['skill', 'Skill', 'text'],
          ].map(([field, label, type]) => (
            <label key={field} className="text-xs font-semibold text-slate-600">{label}
              <input type={type} step={field.includes('CGPA') ? '0.01' : undefined} value={filters[field]} onChange={(event) => setFilters((current) => ({ ...current, [field]: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
            </label>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Apply filters</button>
          <button type="button" onClick={() => { setFilters(initialFilters); loadStudents(initialFilters); }} className="rounded-lg border px-4 py-2 text-sm font-semibold text-slate-700">Clear</button>
        </div>
      </form>

      <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b px-5 py-4"><h2 className="font-bold text-slate-900">Student directory</h2></div>
        {loading ? <p className="p-5 text-sm text-slate-500">Loading students...</p> : <StudentTable students={students} onToggle={toggleUser} busyUser={busyUser} />}
      </section>

      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div><h2 className="font-bold text-slate-900">Job eligibility finder</h2><p className="mt-1 text-xs text-slate-500">Matches minimum CGPA, eligible branches, and graduation year.</p></div>
          <select value={jobId} onChange={(event) => filterEligible(event.target.value)} className="max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">Select a job</option>
            {jobs.map((job) => <option key={job._id} value={job._id}>{job.title} · {job.company?.name}</option>)}
          </select>
        </div>
        {eligibleLoading ? <p className="p-5 text-sm text-slate-500">Checking eligibility...</p> : eligibleStudents ? (
          <>
            <p className="px-5 pt-4 text-sm text-slate-600">{eligibleStudents.length} eligible student{eligibleStudents.length === 1 ? '' : 's'}</p>
            <StudentTable students={eligibleStudents} onToggle={toggleUser} busyUser={busyUser} />
          </>
        ) : <p className="p-5 text-sm text-slate-500">Select a job to view eligible students.</p>}
      </section>
    </AdminLayout>
  );
}
