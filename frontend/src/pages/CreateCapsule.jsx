import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { showToast } from '../redux/uiSlice';
import { CATS, TYPES, TYPE_CATS, errMsg, toLocalInput } from '../utils';
import { Alert, PageHead, Spinner } from '../components/Ui';
import AttachmentList from '../components/Attachments';
import Icon from '../components/Icon';

export default function CreateCapsule() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const editing = Boolean(id);

  const type0 = TYPES[sp.get('type')] ? sp.get('type') : 'personal';
  const [form, setForm] = useState({
    type: type0, category: TYPE_CATS[type0].includes(sp.get('category')) ? sp.get('category') : TYPE_CATS[type0][0],
    title: '', description: '', content: '', unlock_at: '', recipient_name: '', recipient_email: '',
  });
  const [files, setFiles] = useState([]);
  const [existing, setExisting] = useState([]);
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    if (!editing) return;
    api.get(`/capsules/${id}`).then(({ data }) => {
      if (data.status !== 'draft') { navigate(`/capsules/${id}`, { replace: true }); return; }
      setForm({
        type: data.type, category: data.category, title: data.title, description: data.description || '',
        content: data.content || '', unlock_at: toLocalInput(data.unlock_at),
        recipient_name: data.recipient?.name || '', recipient_email: data.recipient?.email || '',
      });
      setExisting(data.attachments || []);
    }).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setType = (type) => setForm({ ...form, type, category: TYPE_CATS[type].includes(form.category) ? form.category : TYPE_CATS[type][0] });
  const minDate = toLocalInput(new Date(Date.now() + 3 * 60000).toISOString());

  const removeExisting = async (a) => {
    try { await api.delete(`/attachments/${a.id}`); setExisting(existing.filter((x) => x.id !== a.id)); } catch (e) { setErr(errMsg(e)); }
  };

  const submit = async (lock) => {
    setErr('');
    if (!form.title || !form.content || !form.unlock_at || !form.recipient_name || !form.recipient_email) { setErr('Title, content, unlock date, recipient name and recipient email are required.'); return; }
    if (lock && !agree) { setErr('Please confirm that you understand a sealed capsule cannot be changed or opened early.'); return; }
    const fd = new FormData();
    Object.entries({ ...form, unlock_at: new Date(form.unlock_at).toISOString() }).forEach(([k, v]) => {
      fd.append(k, v);
    });
    fd.append('lock', lock ? '1' : '0');
    files.forEach((f) => fd.append('files[]', f));
    if (editing) fd.append('_method', 'PUT');
    setBusy(true);
    try {
      const { data } = await api.post(editing ? `/capsules/${id}` : '/capsules', fd);
      dispatch(showToast({ text: lock ? 'Capsule sealed. The countdown has begun.' : 'Draft saved.' }));
      navigate(`/capsules/${data.id}`);
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHead title={editing ? 'Edit draft' : 'Create a capsule'} sub="Choose who receives it. We'll email them only when it unlocks." />
      <div className="row g-4">
        <div className="col-lg-8">
          <form className="panel" onSubmit={(e) => e.preventDefault()}>
            <Alert>{err}</Alert>
            <div className="type-tabs mb-4" role="tablist">
              {Object.entries(TYPES).map(([k, t]) => (
                <button key={k} type="button" role="tab" aria-selected={form.type === k} className={form.type === k ? 'active' : ''} onClick={() => setType(k)}>
                  <strong>{t.label}</strong><small>{t.hint}</small>
                </button>
              ))}
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={set('category')}>
                  {TYPE_CATS[form.type].map((c) => <option key={c} value={c}>{CATS[c].label}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Unlock date and time</label>
                <input type="datetime-local" className="form-control" min={minDate} value={form.unlock_at} onChange={set('unlock_at')} />
              </div>
              <div className="col-md-6"><label className="form-label">Friend's name</label><input required className="form-control" value={form.recipient_name} onChange={set('recipient_name')} placeholder="Who will receive this capsule?" /></div>
              <div className="col-md-6"><label className="form-label">Friend's email</label><input required type="email" className="form-control" value={form.recipient_email} onChange={set('recipient_email')} placeholder="friend@example.com" /></div>
              <div className="col-12"><label className="form-label">Title</label><input className="form-control" maxLength={150} value={form.title} onChange={set('title')} /></div>
              <div className="col-12"><label className="form-label">Short description (optional)</label><input className="form-control" maxLength={500} value={form.description} onChange={set('description')} /></div>
              <div className="col-12"><label className="form-label">{form.type === 'message' ? 'Your message' : 'Your letter'}</label><textarea className="form-control" rows={9} value={form.content} onChange={set('content')} /></div>
              <div className="col-12">
                <label className="form-label">Attachments</label>
                <input type="file" multiple className="form-control" accept=".jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.mov,.mp3,.wav,.ogg,.m4a,.pdf"
                  onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 5))} />
                <div className="form-text">Images, video, audio or PDF. Up to 5 files, 15 MB each. Stored privately.</div>
                {existing.length > 0 && <div className="mt-3"><AttachmentList items={existing} onRemove={removeExisting} /></div>}
              </div>
            </div>

            <div className="seal-box mt-4">
              <label className="d-flex gap-2 align-items-start">
                <input type="checkbox" className="form-check-input mt-1" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I understand that once sealed, this capsule cannot be edited, deleted or opened before the unlock time.</span>
              </label>
            </div>
            <div className="d-flex gap-2 flex-wrap mt-3">
              <button type="button" className="btn btn-gold" disabled={busy} onClick={() => submit(true)}><Icon name="lock" size={18} /> {busy ? 'Working...' : 'Seal capsule'}</button>
              <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => submit(false)}>Save as draft</button>
            </div>
          </form>
        </div>
        <div className="col-lg-4">
          <div className="panel preview" style={{ '--hue': CATS[form.category].hue }}>
            <span className="cc-icon"><Icon name={CATS[form.category].icon} size={26} /></span>
            <h3>{form.title || 'Your capsule title'}</h3>
            <p className="text-muted-tn">{CATS[form.category].label}</p>
            <p className="mb-0"><Icon name="calendar" size={16} /> {form.unlock_at ? new Date(form.unlock_at).toLocaleString() : 'Pick an unlock date'}</p>
          </div>
        </div>
      </div>
    </>
  );
}
