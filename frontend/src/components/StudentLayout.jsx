import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BriefcaseBusiness, FileText, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function StudentLayout({ children }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const links = [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'My Profile', icon: UserRound },
    { to: '/student/resume', label: 'My Resume', icon: FileText },
    { to: '/student/jobs', label: 'Find Jobs', icon: BriefcaseBusiness },
    { to: '/student/applications', label: 'My Applications', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-950 p-5 text-white transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">Campus Portal</p>
            <p className="mt-1 font-semibold">Student Hub</p>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="mt-8 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${pathname === to || (to === '/student/jobs' && pathname.startsWith('/student/jobs/')) ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-white/10'}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10">
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b bg-white px-5">
          <button className="rounded-lg border p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="ml-auto text-right">
            <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="text-xs capitalize text-slate-500">{user?.role}</p>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
