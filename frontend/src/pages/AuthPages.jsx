import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearError, login, register } from '../redux/authSlice';
import { Alert } from '../components/Ui';
import { SealedArt } from '../components/Illustrations';

function AuthShell({ title, sub, children, footer }) {
  return (
    <div className="container py-4">
      <div className="auth-card row g-0">
        <div className="col-md-5 auth-side d-none d-md-flex"><SealedArt className="w-75" /><p>Some words are better opened later.</p></div>
        <div className="col-md-7 p-4 p-lg-5">
          <h1 className="h3 mb-1">{title}</h1><p className="text-muted-tn mb-4">{sub}</p>
          {children}<div className="mt-4 text-muted-tn">{footer}</div>
        </div>
      </div>
    </div>
  );
}

function useAuthForm(action, initial) {
  const [form, setForm] = useState(initial);
  const { loading, error } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => { dispatch(clearError()); }, [dispatch]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const res = await dispatch(action(form));
    if (res.meta.requestStatus === 'fulfilled') navigate(res.payload.user.role === 'admin' ? '/admin' : '/dashboard');
  };
  return { form, set, submit, loading, error };
}

export function Login() {
  const { form, set, submit, loading, error } = useAuthForm(login, { email: '', password: '' });
  return (
    <AuthShell title="Welcome back" sub="Sign in to your capsules." footer={<>New here? <Link to="/register">Create an account</Link></>}>
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        <label className="form-label">Email</label>
        <input className="form-control mb-3" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
        <label className="form-label">Password</label>
        <input className="form-control mb-4" type="password" required value={form.password} onChange={set('password')} autoComplete="current-password" />
        <button className="btn btn-gold w-100" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { form, set, submit, loading, error } = useAuthForm(register, { name: '', email: '', password: '', password_confirmation: '' });
  return (
    <AuthShell title="Create your account" sub="It takes a minute. Your first capsule takes two." footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        <label className="form-label">Name</label>
        <input className="form-control mb-3" required value={form.name} onChange={set('name')} autoComplete="name" />
        <label className="form-label">Email</label>
        <input className="form-control mb-3" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
        <label className="form-label">Password (8+ characters)</label>
        <input className="form-control mb-3" type="password" required minLength={8} value={form.password} onChange={set('password')} autoComplete="new-password" />
        <label className="form-label">Confirm password</label>
        <input className="form-control mb-4" type="password" required value={form.password_confirmation} onChange={set('password_confirmation')} autoComplete="new-password" />
        <button className="btn btn-gold w-100" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
