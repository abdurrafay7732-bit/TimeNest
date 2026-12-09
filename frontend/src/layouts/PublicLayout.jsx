import { Link, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Logo from '../components/Logo';

export default function PublicLayout() {
  const user = useSelector((s) => s.auth.user);
  return (
    <div className="starfield min-vh-100 d-flex flex-column">
      <header className="container py-3 d-flex align-items-center justify-content-between">
        <Link to="/" className="brand"><Logo /></Link>
        <nav className="d-flex gap-2 align-items-center">
          {user ? (
            <Link className="btn btn-tn" to={user.role === 'admin' ? '/admin' : '/dashboard'}>Open dashboard</Link>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Sign in</Link>
              <Link className="btn btn-tn" to="/register">Create account</Link>
            </>
          )}
        </nav>
      </header>
      <main className="flex-grow-1"><Outlet /></main>
      <footer className="container py-4 text-center footer-note">
        TimeNest &middot; Preserve Today's Memories, Deliver Them in the Future.
      </footer>
    </div>
  );
}
