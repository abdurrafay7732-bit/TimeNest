import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { errMsg, fmtDate } from '../utils';
import { Alert, Empty, PageHead, Pill, Spinner } from '../components/Ui';
import AttachmentList from '../components/Attachments';

export default function FutureMessages() {
  const [tab, setTab] = useState('sent');
  const [sent, setSent] = useState(null);
  const [received, setReceived] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/capsules', { params: { type: 'message', sort: 'unlock_at', dir: 'asc' } }).then((r) => setSent(r.data)).catch((e) => setErr(errMsg(e)));
    api.get('/capsules/received').then((r) => setReceived(r.data)).catch((e) => setErr(errMsg(e)));
  }, []);

  return (
    <>
      <PageHead title="Future messages" sub="Words for other people, delivered by email on the day you choose.">
        <Link to="/capsules/new?type=message" className="btn btn-gold">Write a message</Link>
      </PageHead>
      <div className="seg mb-4">
        <button className={tab === 'sent' ? 'active' : ''} onClick={() => setTab('sent')}>Scheduled by me</button>
        <button className={tab === 'received' ? 'active' : ''} onClick={() => setTab('received')}>Received{received?.length ? ` (${received.length})` : ''}</button>
      </div>
      <Alert>{err}</Alert>

      {tab === 'sent' && (!sent ? <Spinner /> : sent.length === 0 ? <Empty title="No messages yet" text="Write a message to a friend or family member and pick the day it arrives." /> : (
        <div className="panel table-responsive p-0">
          <table className="table tn-table align-middle mb-0">
            <thead><tr><th>Message</th><th>To</th><th>Delivery date</th><th>Capsule</th><th>Email status</th></tr></thead>
            <tbody>{sent.map((m) => (
              <tr key={m.id}>
                <td><Link to={`/capsules/${m.id}`}>{m.title}</Link></td>
                <td>{m.recipient?.name}<br /><small className="text-muted-tn">{m.recipient?.email}</small></td>
                <td>{fmtDate(m.unlock_at)}</td><td><Pill status={m.status} /></td>
                <td>{m.delivery_status ? <Pill status={m.delivery_status} /> : <span className="text-muted-tn">Waiting</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ))}

      {tab === 'received' && (!received ? <Spinner /> : received.length === 0 ? (
        <Empty title="Nothing received yet" text="Messages sent to your email address appear here once they unlock." />
      ) : received.map((m) => (
        <article className="letter mb-4" key={m.id}>
          <h2 className="h4">{m.title}</h2>
          <p className="text-muted-tn">From {m.sender} &middot; opened {fmtDate(m.unlocked_at)}</p>
          <div className="letter-body">{m.content}</div>
          {m.attachments?.length > 0 && <div className="mt-3"><AttachmentList items={m.attachments} /></div>}
        </article>
      )))}
    </>
  );
}
