import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import Logo from '../components/Logo';

export default function AdminLayout() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return (
    <div className="app-shell starfield-soft min-vh-100">
      <nav className="topbar">
        <div className="container d-flex align-items-center gap-3 flex-wrap">
          <Link to="/admin" className="brand"><Logo size={28} /></Link>
          <span className="admin-badge">Admin</span>
          <div className="topbar-links open d-flex">
            <NavLink to="/admin" end className="nav-item-tn">Overview</NavLink>
            <NavLink to="/admin/users" className="nav-item-tn">Users</NavLink>
            <NavLink to="/admin/appeals" className="nav-item-tn">Appeals</NavLink>
          </div>
          <span className="ms-auto d-flex gap-2 align-items-center">
            <small className="text-muted-tn d-none d-md-inline">{user?.email}</small>
            <button className="btn btn-ghost btn-sm" onClick={async () => { await dispatch(logout()); navigate('/'); }}>Sign out</button>
          </span>
        </div>
      </nav>
      <main className="container py-4 page-enter"><Outlet /></main>
    </div>
  );
}
