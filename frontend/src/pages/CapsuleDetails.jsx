import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';
import { CATS, errMsg, fmtDate } from '../utils';
import { Alert, Pill, Spinner } from '../components/Ui';
import Countdown from '../components/Countdown';
import AttachmentList from '../components/Attachments';
import { SealedArt } from '../components/Illustrations';
import Icon from '../components/Icon';

export default function CapsuleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => api.get(`/capsules/${id}`).then((r) => setC(r.data)).catch((e) => setErr(errMsg(e))), [id]);
  useEffect(() => { load(); }, [load]);

  const lock = async () => {
    if (!window.confirm('Seal this capsule? It cannot be edited, deleted or opened until the unlock time.')) return;
    try { await api.post(`/capsules/${id}/lock`); dispatch(showToast({ text: 'Capsule sealed.' })); load(); } catch (e) { setErr(errMsg(e)); }
  };
  const remove = async () => {
    if (!window.confirm('Delete this draft permanently?')) return;
    try { await api.delete(`/capsules/${id}`); dispatch(showToast({ text: 'Draft deleted.' })); navigate('/capsules'); } catch (e) { setErr(errMsg(e)); }
  };

  if (err && !c) return <Alert>{err}</Alert>;
  if (!c) return <Spinner />;
  const cat = CATS[c.category] || CATS.other;

  return (
    <div className="mx-auto" style={{ maxWidth: 820 }}>
      <Link to="/capsules" className="back-link">&larr; All capsules</Link>
      <article className="letter mt-3" style={{ '--hue': cat.hue }}>
        <header className="letter-head">
          <span className="cc-icon"><Icon name={cat.icon} size={26} /></span>
          <div className="flex-grow-1">
            <h1 className="h3 mb-1">{c.title}</h1>
            <div className="text-muted-tn">{cat.label}{c.recipient && c.type === 'message' ? ` for ${c.recipient.name} (${c.recipient.email})` : ''}</div>
          </div>
          <Pill status={c.status} />
        </header>
        <Alert>{err}</Alert>
        {c.description && <p className="lead-text">{c.description}</p>}

        {c.is_locked && (
          <div className="sealed">
            <SealedArt className="sealed-art" />
            <h2 className="h4">Sealed until {fmtDate(c.unlock_at)}</h2>
            <p className="text-muted-tn">The content is hidden by the server until the unlock time.{c.attachments_count > 0 && ` ${c.attachments_count} attachment(s) inside.`}</p>
            <Countdown target={c.unlock_at} serverTime={c.server_time} onDone={load} />
            <Link to={`/appeals?capsule=${c.id}`} className="btn btn-ghost btn-sm mt-3">Picked the wrong date? Send an appeal</Link>
          </div>
        )}

        {!c.is_locked && (
          <>
            <div className="letter-body">{c.content}</div>
            {c.attachments?.length > 0 && <div className="mt-4"><h2 className="h6">Attachments</h2><AttachmentList items={c.attachments} /></div>}
          </>
        )}

        <footer className="letter-meta">
          <span><Icon name="calendar" size={15} /> Unlock: {fmtDate(c.unlock_at)}</span>
          {c.locked_at && <span>Sealed: {fmtDate(c.locked_at)}</span>}
          {c.unlocked_at && <span>Opened: {fmtDate(c.unlocked_at)}</span>}
          <span>Email delivery: {c.delivery_status || 'not yet due'}</span>
        </footer>

        {c.status === 'draft' && (
          <div className="d-flex gap-2 flex-wrap mt-3">
            <button className="btn btn-gold" onClick={lock}><Icon name="lock" size={18} /> Seal capsule</button>
            <Link className="btn btn-tn" to={`/capsules/${c.id}/edit`}>Edit</Link>
            <button className="btn btn-outline-danger" onClick={remove}>Delete</button>
          </div>
        )}
      </article>
    </div>
  );
}
