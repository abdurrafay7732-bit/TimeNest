import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CATS, errMsg, fmtDate } from '../utils';
import { Alert, Empty, PageHead, Spinner } from '../components/Ui';
import Countdown from '../components/Countdown';
import Icon from '../components/Icon';

export default function UpcomingUnlocks() {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/capsules', { params: { status: 'locked', sort: 'unlock_at', dir: 'asc' } }).then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <PageHead title="Upcoming unlocks" sub="Sealed capsules, soonest first." />
      <Alert>{err}</Alert>
      {!list ? <Spinner /> : list.length === 0 ? <Empty title="Nothing waiting" text="Sealed capsules appear here with a live countdown." /> : (
        <ol className="timeline">
          {list.map((c) => (
            <li key={c.id} style={{ '--hue': (CATS[c.category] || CATS.other).hue }}>
              <span className="tl-dot"><Icon name={(CATS[c.category] || CATS.other).icon} size={16} /></span>
              <Link to={`/capsules/${c.id}`} className="tl-card">
                <div><h3>{c.title}</h3><small className="text-muted-tn">{fmtDate(c.unlock_at)}</small></div>
                <Countdown target={c.unlock_at} serverTime={c.server_time} onDone={load} />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
