import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import ReporterLayout from './components/layout/ReporterLayout';
import ReporterDashboard from './pages/reporter/ReporterDashboard';
import SubmitHint from './pages/reporter/SubmitHint';
import MyHints from './pages/reporter/MyHints';
import TrackHint from './pages/reporter/TrackHint';

import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHints from './pages/admin/AdminHints';
import AdminHintDetail from './pages/admin/AdminHintDetail';
import AdminUsers from './pages/admin/AdminUsers';
import HintDetail from './pages/reporter/HintDetail';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const isAdmin = useAuthStore((s) => s.isAdmin);
  return isAdmin() ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      

      {/* Reporter */}
      <Route path="/" element={<ProtectedRoute><ReporterLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="hints/:id" element={<HintDetail />} />
        <Route path="dashboard" element={<ReporterDashboard />} />
        <Route path="submit" element={<SubmitHint />} />
        <Route path="my-hints" element={<MyHints />} />
        <Route path="/track" element={<TrackHint />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute><AdminRoute><AdminLayout /></AdminRoute></ProtectedRoute>}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="hints" element={<AdminHints />} />
        <Route path="hints/:id" element={<AdminHintDetail />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}