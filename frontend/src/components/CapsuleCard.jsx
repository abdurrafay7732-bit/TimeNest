import { Link } from 'react-router-dom';
import Icon from './Icon';
import Countdown from './Countdown';
import { Pill } from './Ui';
import { CATS, fmtDate } from '../utils';

export default function CapsuleCard({ capsule: c }) {
  const cat = CATS[c.category] || CATS.other;
  return (
    <Link to={`/capsules/${c.id}`} className="capsule-card" style={{ '--hue': cat.hue }}>
      <div className="cc-top">
        <span className="cc-icon"><Icon name={cat.icon} size={22} /></span>
        <Pill status={c.status} />
      </div>
      <h3>{c.title}</h3>
      <p className="cc-cat">{cat.label}{c.type === 'message' && c.recipient ? ` for ${c.recipient.name}` : ''}</p>
      <div className="cc-foot">
        <span><Icon name={c.is_locked ? 'lock' : 'unlock'} size={15} /> {c.status === 'unlocked' ? `Opened ${fmtDate(c.unlocked_at)}` : fmtDate(c.unlock_at)}</span>
        {c.is_locked && <Countdown compact target={c.unlock_at} serverTime={c.server_time} />}
      </div>
    </Link>
  );
}
