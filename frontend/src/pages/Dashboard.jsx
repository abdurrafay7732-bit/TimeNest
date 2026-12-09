import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { errMsg } from '../utils';
import { Alert, Empty, PageHead, Spinner } from '../components/Ui';
import CapsuleCard from '../components/CapsuleCard';
import Countdown from '../components/Countdown';
import Icon from '../components/Icon';

const Stat = ({ icon, label, value }) => (
  <div className="stat"><Icon name={icon} size={22} /><div><div className="stat-n">{value}</div><div className="stat-l">{label}</div></div></div>
);

export default function Dashboard() {
  const user = useSelector((s) => s.auth.user);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const load = () => api.get('/dashboard').then((r) => setData(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);

  if (err) return <Alert>{err}</Alert>;
  if (!data) return <Spinner />;
  const { stats, recent, upcoming, milestones } = data;
  const next = upcoming[0];

  return (
    <>
      <PageHead title={`Hello, ${user?.name?.split(' ')[0]}`} sub="Here is what you have sealed for the future.">
        <Link to="/capsules/new" className="btn btn-gold"><Icon name="plus" size={18} /> Create capsule</Link>
      </PageHead>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><Stat icon="sparkle" label="Total capsules" value={stats.total} /></div>
        <div className="col-6 col-lg-3"><Stat icon="lock" label="Locked" value={stats.locked} /></div>
        <div className="col-6 col-lg-3"><Stat icon="unlock" label="Unlocked" value={stats.unlocked} /></div>
        <div className="col-6 col-lg-3"><Stat icon="cap" label="Milestones" value={stats.milestones} /></div>
      </div>

      {next && (
        <div className="next-up mb-4">
          <div><div className="text-muted-tn">Next to open</div><h2 className="h4 mb-1">{next.title}</h2></div>
          <Countdown target={next.unlock_at} serverTime={next.server_time} onDone={load} />
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-6">
          <h2 className="h5 mb-3">Upcoming unlock dates</h2>
          {upcoming.length ? <div className="d-grid gap-3">{upcoming.map((c) => <CapsuleCard key={c.id} capsule={c} />)}</div>
            : <Empty title="Nothing sealed yet" text="Seal a capsule to see its countdown here."><Link to="/capsules/new" className="btn btn-tn">Create capsule</Link></Empty>}
        </div>
        <div className="col-lg-6">
          <h2 className="h5 mb-3">Upcoming milestones</h2>
          {milestones.length ? <div className="d-grid gap-3 mb-4">{milestones.map((c) => <CapsuleCard key={c.id} capsule={c} />)}</div>
            : <Empty title="No milestones yet" text="Graduations, birthdays and anniversaries deserve a capsule."><Link to="/milestones" className="btn btn-tn">Browse milestones</Link></Empty>}
          <h2 className="h5 mb-3 mt-4">Recent capsules</h2>
          <div className="d-grid gap-3">{recent.map((c) => <CapsuleCard key={c.id} capsule={c} />)}</div>
        </div>
      </div>
    </>
  );
}
