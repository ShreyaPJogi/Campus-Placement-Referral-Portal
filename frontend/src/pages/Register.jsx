import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowRight, CircleAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';

const inputClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 aria-[invalid=true]:border-red-300 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-100';

export default function Register() {
  const { register, handleSubmit, watch, formState: { isSubmitting, errors } } = useForm({ defaultValues: { role: 'student' } });
  const role = watch('role');
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  async function submit(values) {
    setError('');
    try {
      const user = await createAccount(values);
      navigate(user.role === 'student' ? '/student' : user.role === 'recruiter' ? '/recruiter' : '/admin');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    }
  }

  return (
    <AuthShell title="Create your account" description="Set up your space to explore campus opportunities and manage your placement journey.">
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Name
            <input autoComplete="name" aria-invalid={Boolean(errors.name)} className={inputClass} placeholder="Your full name" {...register('name', { required: 'Enter your name.' })} />
            {errors.name && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.name.message}</span>}
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Email address
            <input type="email" autoComplete="email" autoCapitalize="none" aria-invalid={Boolean(errors.email)} className={inputClass} placeholder="you@college.edu" {...register('email', { required: 'Enter your email address.' })} />
            {errors.email && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.email.message}</span>}
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Password
            <input type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} className={inputClass} placeholder="At least 8 characters" {...register('password', { required: 'Create a password.', minLength: { value: 8, message: 'Use at least 8 characters.' } })} />
            {errors.password && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.password.message}</span>}
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            I am joining as a
            <select className={inputClass} {...register('role')}>
              <option value="student">Student</option>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        </div>

        {role === 'student' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-900">Student details <span className="font-normal text-slate-400">(optional)</span></h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">You can complete or update these details later in your profile.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-slate-700">College<input className={inputClass} placeholder="College or university" {...register('college')} /></label>
              <label className="block text-sm font-semibold text-slate-700">Branch<input className={inputClass} placeholder="e.g. Computer Science" {...register('branch')} /></label>
              <label className="block text-sm font-semibold text-slate-700">Graduation year<input type="number" className={inputClass} placeholder="2027" {...register('graduationYear')} /></label>
              <label className="block text-sm font-semibold text-slate-700">CGPA<input type="number" step="0.01" className={inputClass} placeholder="e.g. 8.5" {...register('cgpa')} /></label>
            </div>
          </section>
        )}

        {role === 'recruiter' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-slate-900">Recruiter details <span className="font-normal text-slate-400">(required)</span></h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">You can add more company information from your profile after signing up.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-slate-700">
                Company name
                <input aria-invalid={Boolean(errors.companyName)} className={inputClass} placeholder="Organization name" {...register('companyName', { required: 'Enter your company name.' })} />
                {errors.companyName && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.companyName.message}</span>}
              </label>
              <label className="block text-sm font-semibold text-slate-700">
                Designation
                <input aria-invalid={Boolean(errors.designation)} className={inputClass} placeholder="Your role" {...register('designation', { required: 'Enter your designation.' })} />
                {errors.designation && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.designation.message}</span>}
              </label>
            </div>
          </section>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
          {!isSubmitting && <ArrowRight size={17} />}
        </button>
        <p className="border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          Already have an account? <Link className="font-semibold text-indigo-700 hover:text-indigo-800" to="/login">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
