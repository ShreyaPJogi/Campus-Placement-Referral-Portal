import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

const pageConfig = {
  recruiters: {
    title: 'Recruiters',
    endpoint: '/admin/recruiters',
    key: 'recruiters',
    columns: [
      ['Recruiter', (row) => row.user?.name],
      ['Email', (row) => row.user?.email],
      ['Company', (row) => row.companyName],
      ['Designation', (row) => row.designation],
      ['Account', (row) => row.user?.isActive === false ? 'Disabled' : 'Active'],
    ],
  },
  companies: {
    title: 'Companies',
    endpoint: '/admin/companies',
    key: 'companies',
    columns: [
      ['Company', (row) => row.name],
      ['Location', (row) => row.location || '—'],
      ['Recruiter', (row) => row.recruiter?.name || '—'],
      ['Email', (row) => row.recruiter?.email || '—'],
      ['Verified', (row) => row.isVerified ? 'Verified' : 'Unverified'],
    ],
  },
  jobs: {
    title: 'Jobs',
    endpoint: '/admin/jobs',
    key: 'jobs',
    columns: [
      ['Position', (row) => row.title],
      ['Company', (row) => row.company?.name || '—'],
      ['Recruiter', (row) => row.recruiter?.name || '—'],
      ['Location', (row) => row.location],
      ['Type', (row) => row.jobType],
      ['Status', (row) => row.status],
    ],
  },
  applications: {
    title: 'Applications',
    endpoint: '/admin/applications',
    key: 'applications',
    columns: [
      ['Student', (row) => row.student?.user?.name || '—'],
      ['Email', (row) => row.student?.user?.email || '—'],
      ['Job', (row) => row.job?.title || '—'],
      ['ATS score', (row) => `${row.atsScore}%`],
      ['Status', (row) => row.status],
      ['Applied', (row) => new Date(row.createdAt).toLocaleDateString()],
    ],
  },
};

function statusStyle(status) {
  if (status === 'Active' || status === 'active' || status === 'Verified') return 'bg-emerald-50 text-emerald-700';
  if (status === 'Disabled' || status === 'deleted' || status === 'Unverified') return 'bg-slate-100 text-slate-600';
  return 'bg-blue-50 text-blue-700';
}

export default function AdminDataPage() {
  const { section } = useParams();
  const config = pageConfig[section];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadedSection, setLoadedSection] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (!config) return;
    api.get(config.endpoint)
      .then(({ data }) => {
        setRows(data[config.key]);
        setError('');
        setLoadedSection(section);
      })
      .catch((err) => {
        setError(err.message || `Could not load ${config.title.toLowerCase()}.`);
        setLoadedSection(section);
      })
      .finally(() => setLoading(false));
  }, [config, section]);

  async function toggleRecruiter(row) {
    const user = row.user;
    setBusyId(user._id);
    setError('');
    try {
      const { data } = await api.put(`/admin/users/${user._id}/status`, { isActive: user.isActive === false });
      setRows((current) => current.map((item) => item._id === row._id ? { ...item, user: { ...user, isActive: data.user.isActive } } : item));
    } catch (err) {
      setError(err.message || 'Could not update recruiter account.');
    } finally {
      setBusyId('');
    }
  }

  async function changeJobStatus(row, status) {
    setBusyId(row._id);
    setError('');
    try {
      const { data } = await api.put(`/admin/jobs/${row._id}/status`, { status });
      setRows((current) => current.map((item) => item._id === row._id ? { ...item, status: data.job.status } : item));
    } catch (err) {
      setError(err.message || 'Could not update job.');
    } finally {
      setBusyId('');
    }
  }

  if (!config) {
    return <AdminLayout><p className="text-sm text-slate-600">This admin section does not exist.</p></AdminLayout>;
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-slate-900">{config.title}</h1>
      <p className="mt-1 text-sm text-slate-500">Records loaded from MongoDB.</p>
      {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading || loadedSection !== section ? <p className="p-6 text-sm text-slate-500">Loading {config.title.toLowerCase()}...</p> : rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No {config.title.toLowerCase()} found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>{config.columns.map(([label]) => <th key={label} className="px-4 py-3 font-semibold">{label}</th>)}<th className="px-4 py-3 font-semibold">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row._id}>
                    {config.columns.map(([label, value]) => {
                      const cell = value(row);
                      const statusCell = label === 'Account' || label === 'Status' || label === 'Verified';
                      return <td key={label} className="px-4 py-3 text-slate-700">{statusCell ? <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(cell)}`}>{cell}</span> : cell}</td>;
                    })}
                    <td className="px-4 py-3">
                      {section === 'recruiters' && row.user && (
                        <button disabled={busyId === row.user._id} onClick={() => toggleRecruiter(row)} className="text-xs font-semibold text-indigo-600 disabled:opacity-50">{row.user.isActive === false ? 'Enable' : 'Disable'}</button>
                      )}
                      {section === 'jobs' && row.status !== 'deleted' && (
                        <div className="flex gap-2">
                          <button disabled={busyId === row._id} onClick={() => changeJobStatus(row, row.status === 'active' ? 'closed' : 'active')} className="text-xs font-semibold text-indigo-600 disabled:opacity-50">{row.status === 'active' ? 'Close' : 'Reopen'}</button>
                          <button disabled={busyId === row._id} onClick={() => changeJobStatus(row, 'deleted')} className="text-xs font-semibold text-red-600 disabled:opacity-50">Remove</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
