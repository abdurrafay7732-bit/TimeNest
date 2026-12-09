import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { fmtDate } from '../utils';
import { Spinner } from '../components/Ui';

export default function SharedCapsule() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get(`/shared-capsules/${token}`).then(({ data: result }) => setData(result))
      .catch(() => setError('This capsule link is invalid or unavailable.'));
  }, [token]);

  return <main className="container py-5" style={{ maxWidth: 760 }}>
    <div className="panel p-4 p-md-5">
      <div className="text-center mb-4"><div className="h3" style={{ color: '#8b6b2e' }}>TimeNest</div><p className="text-muted-tn">A memory delivered through time</p></div>
      {!data && !error && <Spinner />}
      {error && <div className="text-center"><h2>Capsule unavailable</h2><p>{error}</p><Link to="/" className="btn btn-gold">Go to TimeNest</Link></div>}
      {data?.locked && <div className="text-center"><div className="display-5 mb-3">🔒</div><h1>{data.title}</h1><p>This capsule is still sealed. Come back when it unlocks.</p><p className="text-muted-tn">Unlocks on {fmtDate(data.unlock_at)}</p></div>}
      {data && !data.locked && <article><div className="text-center mb-4"><div className="display-5">✉️</div><h1 className="mt-3">{data.title}</h1><p className="text-muted-tn">From {data.sender || 'Someone'} · Opened {fmtDate(data.unlocked_at)}</p></div>
        {data.description && <p className="text-muted-tn">{data.description}</p>}
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: '1.08rem' }}>{data.content}</div>
        {data.attachments?.length > 0 && <div className="mt-4"><h3 className="h5">Attachments</h3><ul>{data.attachments.map(a => <li key={a.id}><a href={a.download_url}>{a.name}</a> <span className="text-muted-tn">({a.kind})</span></li>)}</ul><small className="text-muted-tn">These files are available because this capsule has unlocked.</small></div>}
      </article>}
    </div>
  </main>;
}
