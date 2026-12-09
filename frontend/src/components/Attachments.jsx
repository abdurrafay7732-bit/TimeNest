import { useEffect, useState } from 'react';
import { downloadAttachment, fetchAttachmentBlob } from '../services/api';
import { fmtSize } from '../utils';
import Icon from './Icon';

function Media({ a }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let u; let alive = true;
    fetchAttachmentBlob(a.id).then((b) => { if (alive) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => {});
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [a.id]);
  if (!url) return <div className="media-ph">Loading {a.name}...</div>;
  if (a.kind === 'image') return <img src={url} alt={a.name} className="media-img" />;
  if (a.kind === 'video') return <video src={url} controls className="media-img" />;
  return <audio src={url} controls className="w-100" />;
}

export default function AttachmentList({ items, onRemove }) {
  if (!items?.length) return null;
  return (
    <div className="d-grid gap-3">
      {items.map((a) => (
        <div key={a.id} className="attach">
          {['image', 'video', 'audio'].includes(a.kind) && !onRemove && <Media a={a} />}
          <div className="attach-row">
            <span><Icon name={a.kind === 'document' ? 'doc' : a.kind === 'image' ? 'photo' : 'sparkle'} size={16} /> {a.name} <small className="text-muted-tn">({fmtSize(a.size)})</small></span>
            {onRemove
              ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => onRemove(a)}>Remove</button>
              : <button type="button" className="btn btn-ghost btn-sm" onClick={() => downloadAttachment(a.id, a.name)}>Download</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
