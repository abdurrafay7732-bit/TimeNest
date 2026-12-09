import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import Logo from '../components/Logo';
import Icon from '../components/Icon';

const LINKS = [
  ['/dashboard', 'Dashboard'], ['/capsules', 'My capsules'], ['/messages', 'Messages'],
  ['/milestones', 'Milestones'], ['/upcoming', 'Upcoming'], ['/appeals', 'Appeals'],
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const signOut = async () => { await dispatch(logout()); navigate('/'); };

  return (
    <div className="app-shell starfield-soft min-vh-100">
      <nav className="topbar">
        <div className="container d-flex align-items-center gap-3">
          <Link to="/dashboard" className="brand"><Logo size={28} /></Link>
          <button className="btn btn-ghost d-lg-none ms-auto" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">Menu</button>
          <div className={`topbar-links ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
            {LINKS.map(([to, label]) => <NavLink key={to} to={to} end={to === '/capsules'} className="nav-item-tn">{label}</NavLink>)}
            <span className="ms-lg-auto d-flex gap-2 align-items-center flex-wrap">
              <Link to="/capsules/new" className="btn btn-gold btn-sm"><Icon name="plus" size={16} /> New capsule</Link>
              <NavLink to="/profile" className="nav-item-tn">{user?.name}</NavLink>
              <button className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button>
            </span>
          </div>
        </div>
      </nav>
      <main className="container py-4 page-enter"><Outlet /></main>
    </div>
  );
}
