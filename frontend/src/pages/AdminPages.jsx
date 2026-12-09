import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';
import { errMsg, fmtDate } from '../utils';
import { Alert, Empty, PageHead, Pill, Spinner } from '../components/Ui';

const Stat = ({ label, value }) => <div className="stat"><div><div className="stat-n">{value}</div><div className="stat-l">{label}</div></div></div>;

export function AdminDashboard() {
  const [s, setS] = useState(null);
  const [d, setD] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setErr(errMsg(e)));
    api.get('/admin/deliveries').then((r) => setD(r.data)).catch(() => {});
  }, []);
  if (err) return <Alert>{err}</Alert>;
  if (!s) return <Spinner />;
  return (
    <>
      <PageHead title="Admin overview" sub="System statistics. Capsule contents and attachments are never visible here." />
      <div className="row g-3 mb-4">
        {[['Users', s.users], ['Total capsules', s.capsules.total], ['Locked', s.capsules.locked], ['Unlocked', s.capsules.unlocked], ['Drafts', s.capsules.draft], ['Pending appeals', s.pending_appeals]].map(([l, v]) => (
          <div className="col-6 col-lg-2" key={l}><Stat label={l} value={v} /></div>
        ))}
      </div>
      <div className="row g-4">
        <div className="col-lg-7">
          <h2 className="h5 mb-3">Email delivery status</h2>
          <div className="panel table-responsive p-0">
            {d.length === 0 ? <p className="p-3 mb-0 text-muted-tn">No deliveries yet.</p> : (
              <table className="table tn-table mb-0"><thead><tr><th>Capsule</th><th>Recipient</th><th>Status</th><th>Sent</th></tr></thead>
                <tbody>{d.map((x) => <tr key={x.id}><td>{x.capsule_title}</td><td>{x.recipient_email}</td><td><Pill status={x.status} /></td><td>{fmtDate(x.sent_at)}</td></tr>)}</tbody></table>
            )}
          </div>
          <p className="text-muted-tn mt-2">Delivered: {s.deliveries.sent || 0} &middot; Failed: {s.deliveries.failed || 0} &middot; Pending: {s.deliveries.pending || 0}</p>
        </div>
        <div className="col-lg-5">
          <h2 className="h5 mb-3">Recent activity</h2>
          <div className="panel">
            {s.activity.map((a) => (
              <div className="activity" key={a.id}><strong>{a.action}</strong><span>{a.description}</span><small className="text-muted-tn">{a.user || 'system'} &middot; {fmtDate(a.at)}</small></div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export function AdminUsers() {
  const me = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [q, setQ] = useState('');
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/admin/users', { params: { q } }).then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))), [q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const toggle = async (u) => {
    try { await api.patch(`/admin/users/${u.id}`, { is_active: !u.is_active }); dispatch(showToast({ text: u.is_active ? 'User suspended.' : 'User reactivated.' })); load(); } catch (e) { setErr(errMsg(e)); }
  };
  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.email} and all their capsules?`)) return;
    try { await api.delete(`/admin/users/${u.id}`); dispatch(showToast({ text: 'User deleted.' })); load(); } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <>
      <PageHead title="User management" sub="Suspend or remove accounts. Capsule contents stay private.">
        <input className="form-control" style={{ minWidth: 240 }} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHead>
      <Alert>{err}</Alert>
      {!list ? <Spinner /> : (
        <div className="panel table-responsive p-0">
          <table className="table tn-table align-middle mb-0">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Capsules</th><th>Joined</th><th>Status</th><th /></tr></thead>
            <tbody>{list.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.capsules_count}</td><td>{fmtDate(u.created_at)}</td>
                <td><Pill status={u.is_active ? 'active' : 'suspended'} /></td>
                <td className="text-end">
                  {u.role !== 'admin' && u.id !== me.id && (
                    <div className="d-flex gap-2 justify-content-end">
                      <button className="btn btn-ghost btn-sm" onClick={() => toggle(u)}>{u.is_active ? 'Suspend' : 'Reactivate'}</button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => remove(u)}>Delete</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function AdminAppeals() {
  const dispatch = useDispatch();
  const [list, setList] = useState(null);
  const [notes, setNotes] = useState({});
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/admin/appeals').then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);

  const act = async (a, kind) => {
    setErr('');
    try {
      const { data } = await api.post(`/admin/appeals/${a.id}/${kind}`, { admin_note: notes[a.id] || '' });
      dispatch(showToast({ text: data.message })); load();
    } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <>
      <PageHead title="Date-correction appeals" sub="Approving an appeal moves the capsule's unlock date. Rejecting requires a note." />
      <Alert>{err}</Alert>
      {!list ? <Spinner /> : list.length === 0 ? <Empty title="No appeals" text="Appeals from users will appear here." /> : (
        <div className="d-grid gap-3">{list.map((a) => (
          <div className="panel" key={a.id}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div><strong>{a.capsule_title}</strong><div className="text-muted-tn">{a.user} ({a.user_email})</div></div>
              <Pill status={a.status} />
            </div>
            <p className="mt-2 mb-1">{a.reason}</p>
            <small className="text-muted-tn">Current: {fmtDate(a.current_unlock_at)} &rarr; Requested: {fmtDate(a.requested_unlock_at)}</small>
            {a.status === 'pending' ? (
              <div className="d-flex gap-2 flex-wrap mt-3">
                <input className="form-control flex-grow-1" style={{ minWidth: 200, width: 'auto' }} placeholder="Note to the user" value={notes[a.id] || ''} onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} />
                <button className="btn btn-gold" onClick={() => act(a, 'approve')}>Approve</button>
                <button className="btn btn-outline-danger" onClick={() => act(a, 'reject')}>Reject</button>
              </div>
            ) : a.admin_note && <p className="mt-2 mb-0 text-muted-tn">Note: {a.admin_note}</p>}
          </div>
        ))}</div>
      )}
    </>
  );
}
