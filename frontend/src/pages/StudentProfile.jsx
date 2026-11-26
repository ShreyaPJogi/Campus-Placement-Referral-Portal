import { useEffect, useState } from 'react';
import StudentLayout from '../components/StudentLayout';
import api from '../services/api';

export default function StudentProfile() {
  const [form, setForm] = useState({
    name: '',
    college: '',
    branch: '',
    graduationYear: '',
    cgpa: '',
    skills: '',
    certifications: '',
    education: '',
    projects: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/students/profile')
      .then(({ data }) => {
        const profile = data.profile;
        setForm({
          name: profile.user?.name || '',
          college: profile.college || '',
          branch: profile.branch || '',
          graduationYear: profile.graduationYear || '',
          cgpa: profile.cgpa ?? '',
          skills: (profile.skills || []).join(', '),
          certifications: (profile.certifications || []).join(', '),
          education: JSON.stringify(profile.education || [], null, 2),
          projects: JSON.stringify(profile.projects || [], null, 2),
        });
      })
      .catch((err) => setError(err.message || 'Could not load profile.'))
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
      let education = [];
      let projects = [];
      if (form.education.trim()) education = JSON.parse(form.education);
      if (form.projects.trim()) projects = JSON.parse(form.projects);

      await api.put('/students/profile', {
        name: form.name,
        college: form.college,
        branch: form.branch,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
        cgpa: form.cgpa !== '' ? Number(form.cgpa) : undefined,
        skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean),
        certifications: form.certifications.split(',').map((item) => item.trim()).filter(Boolean),
        education,
        projects,
      });
      setMessage('Profile updated successfully.');
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError('Education or projects must be valid JSON arrays.');
      } else {
        setError(err.message || 'Could not update profile.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <StudentLayout>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Keep your details and skills current.</p>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Loading profile...</p>
      ) : (
        <form onSubmit={submit} className="mt-6 max-w-4xl space-y-6">
          {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">Personal and academic details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ['name', 'Full name', 'text'],
                ['college', 'College', 'text'],
                ['branch', 'Branch', 'text'],
                ['graduationYear', 'Graduation year', 'number'],
                ['cgpa', 'CGPA', 'number'],
              ].map(([field, label, type]) => (
                <label key={field} className="text-sm font-medium text-slate-700">
                  {label}
                  <input
                    type={type}
                    step={field === 'cgpa' ? '0.01' : undefined}
                    value={form[field]}
                    onChange={(event) => update(field, event.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">Skills and certifications</h2>
            <label className="mt-5 block text-sm font-medium text-slate-700">Skills, separated by commas
              <input value={form.skills} onChange={(event) => update('skills', event.target.value)} placeholder="React, JavaScript, Node.js" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">Certifications, separated by commas
              <input value={form.certifications} onChange={(event) => update('certifications', event.target.value)} placeholder="AWS Cloud Practitioner, MongoDB Basics" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">Education and projects</h2>
            <p className="mt-1 text-xs text-slate-500">Enter each section as a valid JSON array.</p>
            <label className="mt-4 block text-sm font-medium text-slate-700">Education
              <textarea rows="5" value={form.education} onChange={(event) => update('education', event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-xs" />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">Projects
              <textarea rows="6" value={form.projects} onChange={(event) => update('projects', event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-xs" />
            </label>
          </section>

          <button disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:opacity-60">
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      )}
    </StudentLayout>
  );
}
