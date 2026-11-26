import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowRight, CircleAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';

function roleDashboard(role) {
  return role === 'student' ? '/student' : role === 'recruiter' ? '/recruiter' : '/admin';
}

const inputClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 aria-[invalid=true]:border-red-300 aria-[invalid=true]:focus:border-red-500 aria-[invalid=true]:focus:ring-red-100';

export default function Login() {
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm();
  const { login, sessionError } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  async function submit(values) {
    setError('');
    try {
      const user = await login(values.email, values.password);
      navigate(roleDashboard(user.role));
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    }
  }

  return (
    <AuthShell title="Welcome back" description="Sign in to continue to your placement workspace.">
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        {(error || sessionError) && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error || sessionError}</span>
          </div>
        )}
        <label className="block text-sm font-semibold text-slate-700">
          Email address
          <input
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            aria-invalid={Boolean(errors.email)}
            className={inputClass}
            placeholder="you@college.edu"
            {...register('email', { required: 'Enter your email address.' })}
          />
          {errors.email && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.email.message}</span>}
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Password
          <input
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            className={inputClass}
            placeholder="Enter your password"
            {...register('password', { required: 'Enter your password.' })}
          />
          {errors.password && <span className="mt-1.5 block text-xs font-medium text-red-600">{errors.password.message}</span>}
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Signing in...' : 'Sign in'}
          {!isSubmitting && <ArrowRight size={17} />}
        </button>
        <p className="border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          New to the portal? <Link className="font-semibold text-indigo-700 hover:text-indigo-800" to="/register">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
