import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';
import { errMsg, fmtDate, toLocalInput } from '../utils';
import { Alert, Empty, PageHead, Pill } from '../components/Ui';

export default function AppealRequest() {
  const [sp] = useSearchParams();
  const dispatch = useDispatch();
  const [locked, setLocked] = useState([]);
  const [history, setHistory] = useState([]);
  const [f, setF] = useState({ capsule_id: sp.get('capsule') || '', requested_unlock_at: '', reason: '' });
  const [err, setErr] = useState('');

  const load = () => {
    api.get('/capsules', { params: { status: 'locked' } }).then((r) => setLocked(r.data)).catch(() => {});
    api.get('/appeals').then((r) => setHistory(r.data)).catch(() => {});
  };
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      await api.post('/appeals', { ...f, requested_unlock_at: new Date(f.requested_unlock_at).toISOString() });
      dispatch(showToast({ text: 'Appeal submitted. An admin will review it.' }));
      setF({ capsule_id: '', requested_unlock_at: '', reason: '' }); load();
    } catch (x) { setErr(errMsg(x)); }
  };

  return (
    <>
      <PageHead title="Date correction appeal" sub="Picked the wrong unlock date by accident? Ask an admin to change it." />
      <div className="row g-4">
        <div className="col-lg-5">
          <form className="panel" onSubmit={submit}>
            <Alert>{err}</Alert>
            <label className="form-label">Locked capsule</label>
            <select className="form-select mb-3" required value={f.capsule_id} onChange={(e) => setF({ ...f, capsule_id: e.target.value })}>
              <option value="">Choose a capsule</option>
              {locked.map((c) => <option key={c.id} value={c.id}>{c.title} (opens {fmtDate(c.unlock_at)})</option>)}
            </select>
            <label className="form-label">Correct unlock date and time</label>
            <input type="datetime-local" required className="form-control mb-3" min={toLocalInput(new Date(Date.now() + 3 * 60000).toISOString())} value={f.requested_unlock_at} onChange={(e) => setF({ ...f, requested_unlock_at: e.target.value })} />
            <label className="form-label">Why does it need to change?</label>
            <textarea className="form-control mb-3" rows={4} required minLength={10} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} />
            <button className="btn btn-gold">Submit appeal</button>
          </form>
        </div>
        <div className="col-lg-7">
          <h2 className="h5 mb-3">Your appeals</h2>
          {history.length === 0 ? <Empty title="No appeals yet" text="Appeals you submit will show their status here." /> : (
            <div className="d-grid gap-3">{history.map((a) => (
              <div className="panel" key={a.id}>
                <div className="d-flex justify-content-between gap-2"><strong>{a.capsule_title}</strong><Pill status={a.status} /></div>
                <small className="text-muted-tn">{fmtDate(a.current_unlock_at)} &rarr; {fmtDate(a.requested_unlock_at)}</small>
                <p className="mb-1 mt-2">{a.reason}</p>
                {a.admin_note && <p className="mb-0 text-muted-tn">Admin note: {a.admin_note}</p>}
              </div>
            ))}</div>
          )}
        </div>
      </div>
    </>
  );
}
