import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CATS, errMsg } from '../utils';
import { Alert, Empty, PageHead, Spinner } from '../components/Ui';
import CapsuleCard from '../components/CapsuleCard';

export default function MyCapsules() {
  const [f, setF] = useState({ q: '', status: '', type: '', category: '', sort: 'created_at', dir: 'desc' });
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const t = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      api.get('/capsules', { params }).then((r) => setList(r.data)).catch((e) => setErr(errMsg(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  return (
    <>
      <PageHead title="My capsules" sub="Everything you have written for the future."><Link to="/capsules/new" className="btn btn-gold">New capsule</Link></PageHead>
      <div className="panel filters mb-4">
        <div className="row g-2">
          <div className="col-lg-3"><input className="form-control" placeholder="Search title or description" value={f.q} onChange={set('q')} /></div>
          <div className="col-6 col-lg-2"><select className="form-select" value={f.status} onChange={set('status')}><option value="">Any status</option><option value="draft">Draft</option><option value="locked">Locked</option><option value="unlocked">Unlocked</option></select></div>
          <div className="col-6 col-lg-2"><select className="form-select" value={f.type} onChange={set('type')}><option value="">Any type</option><option value="personal">Personal</option><option value="message">Message</option><option value="milestone">Milestone</option></select></div>
          <div className="col-6 col-lg-2"><select className="form-select" value={f.category} onChange={set('category')}><option value="">Any category</option>{Object.entries(CATS).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></div>
          <div className="col-6 col-lg-3">
            <select className="form-select" value={`${f.sort}:${f.dir}`} onChange={(e) => { const [sort, dir] = e.target.value.split(':'); setF({ ...f, sort, dir }); }}>
              <option value="created_at:desc">Newest first</option><option value="created_at:asc">Oldest first</option>
              <option value="unlock_at:asc">Unlocks soonest</option><option value="unlock_at:desc">Unlocks latest</option><option value="title:asc">Title A-Z</option>
            </select>
          </div>
        </div>
      </div>
      <Alert>{err}</Alert>
      {!list ? <Spinner /> : list.length === 0 ? <Empty title="No capsules match" text="Try different filters, or create a new capsule." /> : (
        <div className="row g-3">{list.map((c) => <div className="col-md-6 col-xl-4" key={c.id}><CapsuleCard capsule={c} /></div>)}</div>
      )}
    </>
  );
}
