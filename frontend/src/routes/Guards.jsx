import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Spinner } from '../components/Ui';

export function RequireAuth({ admin = false }) {
  const { user, ready } = useSelector((s) => s.auth);
  if (!ready) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (!admin && user.role === 'admin') return <Navigate to="/admin" replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { user, ready } = useSelector((s) => s.auth);
  if (!ready) return <Spinner />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}
