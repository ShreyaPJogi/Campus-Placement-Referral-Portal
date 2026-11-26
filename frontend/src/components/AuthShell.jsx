import { ArrowLeft, Check, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

const highlights = [
  'Build a profile that reflects your strengths',
  'Explore opportunities that fit your goals',
  'Follow applications from submission to outcome',
];

export default function AuthShell({ title, description, children }) {
  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div aria-hidden="true" className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl" />
        <Link to="/" className="relative inline-flex w-fit items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-500 text-white">
            <GraduationCap size={24} />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-wide">Campus Portal</span>
            <span className="mt-0.5 block text-xs text-slate-400">Placement, in focus</span>
          </span>
        </Link>

        <div className="relative max-w-xl py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">Your next chapter starts here</p>
          <p className="mt-5 text-4xl font-semibold leading-tight xl:text-5xl">
            Bring your campus journey into focus.
          </p>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
            A connected space for students, recruiters, and placement teams to move opportunities forward.
          </p>
          <ul className="mt-9 space-y-4">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-3 text-sm text-slate-200">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-400/20 text-indigo-200">
                  <Check size={13} strokeWidth={3} />
                </span>
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">A clearer path from campus talent to career opportunity.</p>
      </aside>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg text-sm font-bold text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 lg:hidden">
            <GraduationCap size={21} className="text-indigo-600" />
            Campus Portal
          </Link>
          <span className="lg:hidden" />
          <Link to="/" className="ml-auto inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 transition hover:text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
            <ArrowLeft size={16} />
            Back to home
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-10">
          <div className="mb-7">
            <span className="inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              CAMPUS PLACEMENT PORTAL
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">{description}</p>
          </div>
          {children}
        </div>

        <p className="text-center text-xs text-slate-400">Campus opportunities, all in one place.</p>
      </section>
    </main>
  );
}
