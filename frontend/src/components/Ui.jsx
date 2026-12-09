import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearToast } from '../redux/uiSlice';

export const Spinner = () => <div className="text-center py-5"><div className="spinner-border text-info" role="status" /></div>;

export const Alert = ({ kind = 'danger', children }) => (children ? <div className={`alert alert-${kind} py-2`} role="alert">{children}</div> : null);

export const Empty = ({ title, text, children }) => (
  <div className="empty-state"><h5>{title}</h5><p>{text}</p>{children}</div>
);

export const Pill = ({ status }) => <span className={`pill pill-${status}`}>{status}</span>;

export const PageHead = ({ title, sub, children }) => (
  <div className="page-head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="d-flex gap-2 flex-wrap">{children}</div></div>
);

export function Toaster() {
  const toast = useSelector((s) => s.ui.toast);
  const dispatch = useDispatch();
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => dispatch(clearToast()), 3500);
    return () => clearTimeout(t);
  }, [toast, dispatch]);
  if (!toast) return null;
  return <div className={`tn-toast tn-toast-${toast.kind}`} role="status">{toast.text}</div>;
}
