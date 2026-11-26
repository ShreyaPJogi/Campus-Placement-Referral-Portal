import { useEffect, useState } from 'react';
import RecruiterLayout from '../components/RecruiterLayout';
import api from '../services/api';

export default function RecruiterCompany() {
  const [form, setForm] = useState({
    name: '',
    designation: '',
    description: '',
    location: '',
    website: '',
    logoUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api.get('/recruiters/company'), api.get('/recruiters/profile')])
      .then(([companyResponse, profileResponse]) => {
        const { company } = companyResponse.data;
        const { profile } = profileResponse.data;
        setForm({
          name: company.name || '',
          designation: profile.designation || '',
          description: company.description || '',
          location: company.location || '',
          website: company.website || '',
          logoUrl: company.logoUrl || '',
        });
      })
      .catch((err) => setError(err.message || 'Could not load company profile.'))
      .finally(() => setLoading(false));
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api.put('/recruiters/profile', { designation: form.designation });
      await api.put('/recruiters/company', {
        name: form.name,
        description: form.description,
        location: form.location,
        website: form.website,
        logoUrl: form.logoUrl,
      });
      setMessage('Company profile saved.');
    } catch (err) {
      setError(err.message || 'Could not save company profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <RecruiterLayout>
      <h1 className="text-2xl font-bold text-slate-900">Company Profile</h1>
      <p className="mt-1 text-sm text-slate-500">Manage the company information attached to your job listings.</p>
      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Loading company profile...</p>
      ) : (
        <form onSubmit={submit} className="mt-6 max-w-3xl space-y-6">
          {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">Organization</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ['name', 'Company name', 'text'],
                ['designation', 'Your designation', 'text'],
                ['location', 'Location', 'text'],
                ['website', 'Website URL', 'url'],
                ['logoUrl', 'Logo URL', 'url'],
              ].map(([field, label, type]) => (
                <label key={field} className="text-sm font-medium text-slate-700">
                  {label}
                  <input required={field === 'name' || field === 'designation'} type={type} value={form[field]} onChange={(event) => update(field, event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
                </label>
              ))}
            </div>
            <label className="mt-4 block text-sm font-medium text-slate-700">Company description
              <textarea rows="5" value={form.description} onChange={(event) => update('description', event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
          </section>
          <button disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60">{saving ? 'Saving...' : 'Save company profile'}</button>
        </form>
      )}
    </RecruiterLayout>
  );
}
