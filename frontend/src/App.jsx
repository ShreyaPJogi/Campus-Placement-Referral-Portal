import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import StudentProfile from './pages/StudentProfile';
import StudentResume from './pages/StudentResume';
import RecruiterDashboard from './pages/RecruiterDashboard';
import RecruiterCompany from './pages/RecruiterCompany';
import RecruiterJobs from './pages/RecruiterJobs';
import RecruiterJobForm from './pages/RecruiterJobForm';
import AdminDashboard from './pages/AdminDashboard';
import AdminStudents from './pages/AdminStudents';
import AdminDataPage from './pages/AdminDataPage';
import StudentJobs from './pages/StudentJobs';
import StudentJobDetails from './pages/StudentJobDetails';
import StudentApplications from './pages/StudentApplications';
import RecruiterApplicants from './pages/RecruiterApplicants';

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'student' ? '/student' : user.role === 'recruiter' ? '/recruiter' : '/admin'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<RoleRedirect />} />
      <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute roles={['student']}><StudentProfile /></ProtectedRoute>} />
      <Route path="/student/resume" element={<ProtectedRoute roles={['student']}><StudentResume /></ProtectedRoute>} />
      <Route path="/student/jobs" element={<ProtectedRoute roles={['student']}><StudentJobs /></ProtectedRoute>} />
      <Route path="/student/jobs/:jobId" element={<ProtectedRoute roles={['student']}><StudentJobDetails /></ProtectedRoute>} />
      <Route path="/student/applications" element={<ProtectedRoute roles={['student']}><StudentApplications /></ProtectedRoute>} />
      <Route path="/recruiter" element={<ProtectedRoute roles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>} />
      <Route path="/recruiter/company" element={<ProtectedRoute roles={['recruiter']}><RecruiterCompany /></ProtectedRoute>} />
      <Route path="/recruiter/jobs" element={<ProtectedRoute roles={['recruiter']}><RecruiterJobs /></ProtectedRoute>} />
      <Route path="/recruiter/jobs/new" element={<ProtectedRoute roles={['recruiter']}><RecruiterJobForm /></ProtectedRoute>} />
      <Route path="/recruiter/jobs/:jobId/edit" element={<ProtectedRoute roles={['recruiter']}><RecruiterJobForm /></ProtectedRoute>} />
      <Route path="/recruiter/applicants" element={<ProtectedRoute roles={['recruiter']}><RecruiterApplicants /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/students" element={<ProtectedRoute roles={['admin']}><AdminStudents /></ProtectedRoute>} />
      <Route path="/admin/:section" element={<ProtectedRoute roles={['admin']}><AdminDataPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
