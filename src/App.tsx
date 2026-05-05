import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './components/auth/Login';
import AppLayout from './components/layout/AppLayout';
import TransactionsPage from './pages/TransactionsPage';
import AdminDashboard from './components/admin/AdminDashboard';
import UserManagement from './components/admin/UserManagement';
import AuditTrail from './components/admin/AuditTrail';
import type { AppRole } from './types';

function Protected({ children, roles }: { children: React.ReactNode; roles?: AppRole[] }) {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(currentUser.role as AppRole)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RoleHome() {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'admin')   return <Navigate to="/admin/dashboard" replace />;
  if (currentUser.role === 'banking') return <Navigate to="/banking/transactions" replace />;
  return <Navigate to="/business/transactions" replace />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<Protected><AppLayout /></Protected>}>
        <Route index element={<RoleHome />} />

        <Route path="admin/dashboard"    element={<Protected roles={['admin']}><AdminDashboard /></Protected>} />
        <Route path="admin/transactions" element={<Protected roles={['admin']}><TransactionsPage /></Protected>} />
        <Route path="admin/users"        element={<Protected roles={['admin']}><UserManagement /></Protected>} />
        <Route path="admin/audit"        element={<Protected roles={['admin']}><AuditTrail /></Protected>} />

        <Route path="banking/transactions"  element={<Protected roles={['banking']}><TransactionsPage /></Protected>} />
        <Route path="business/transactions" element={<Protected roles={['business']}><TransactionsPage /></Protected>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
