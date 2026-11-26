import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  FileCheck2,
  GraduationCap,
  Sparkles,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: GraduationCap,
    title: 'One place to get ready',
    description: 'Bring your profile, skills, education, and resume together in a placement-ready workspace.',
    color: 'bg-indigo-50 text-indigo-700',
  },
  {
    icon: Target,
    title: 'Relevant opportunities',
    description: 'Explore open roles, review eligibility, and see how your resume skills match each opportunity.',
    color: 'bg-cyan-50 text-cyan-700',
  },
  {
    icon: BriefcaseBusiness,
    title: 'A clearer application journey',
    description: 'Keep applications and recruiter updates organized as you move through the hiring process.',
    color: 'bg-emerald-50 text-emerald-700',
  },
];

export default function Landing() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-950">
      <header className="relative z-10 border-b border-slate-200/70 bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={23} />
            </span>
            <span>
              <span className="block text-sm font-bold tracking-wide">Campus Portal</span>
              <span className="hidden text-xs text-slate-500 sm:block">Placement, in focus</span>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
            <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:px-4">
              Sign in
            </Link>
            <Link to="/register" className="rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:px-5">
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative isolate">
        <div aria-hidden="true" className="absolute -right-40 top-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-sm sm:text-sm">
              <Sparkles size={15} />
              A shared space for campus hiring
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Your next opportunity starts with a <span className="text-indigo-600">clearer path.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Connect student profiles, relevant jobs, and application updates in one focused campus placement portal.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                Get started
                <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                Sign in to your account
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm">
              {['Student-ready profiles', 'Resume skill matching', 'Application tracking'].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check size={15} className="text-emerald-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div aria-hidden="true" className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-indigo-200/60 via-white to-cyan-100/70 blur-xl" />
            <section aria-label="Portal features preview" className="relative rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-slate-300/50 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Your placement workspace</p>
                  <h2 className="mt-2 text-xl font-bold text-slate-950 sm:text-2xl">Everything moves together.</h2>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
                  <Building2 size={22} />
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-700">
                    <GraduationCap size={21} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">Student profiles</p>
                    <p className="mt-1 text-sm text-slate-500">Skills, education, and resume in one view</p>
                  </div>
                  <Check size={18} className="ml-auto shrink-0 text-emerald-600" />
                </div>
                <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-100 text-cyan-700">
                    <FileCheck2 size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">Resume skill matching</p>
                    <p className="mt-1 text-sm text-slate-500">Compare resume skills with job requirements</p>
                  </div>
                  <Check size={18} className="ml-auto shrink-0 text-emerald-600" />
                </div>
                <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                    <BriefcaseBusiness size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">Application tracking</p>
                    <p className="mt-1 text-sm text-slate-500">Keep updates and next steps easy to find</p>
                  </div>
                  <Check size={18} className="ml-auto shrink-0 text-emerald-600" />
                </div>
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-950 px-4 py-3.5 text-white">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-indigo-200">
                  <Sparkles size={18} />
                </span>
                <p className="text-sm leading-5 text-slate-200">A more connected experience for every part of campus hiring.</p>
              </div>
            </section>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">Made for the whole journey</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">From preparation to placement.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">The tools students and placement teams need, brought into one connected workflow.</p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description, color }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/60 sm:p-7">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}>
                  <Icon size={23} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-3xl bg-slate-950 px-6 py-9 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-indigo-300">Ready when you are</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Take the next step in your placement journey.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">Create an account to build your profile and explore the portal.</p>
          </div>
          <Link to="/register" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Create an account
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-8">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
            <GraduationCap size={19} className="text-indigo-600" />
            Campus Portal
          </span>
          <span>Helping campus talent and opportunity meet.</span>
        </div>
      </footer>
    </main>
  );
}
