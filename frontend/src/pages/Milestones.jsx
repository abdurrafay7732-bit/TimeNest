import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CATS, TYPE_CATS } from '../utils';
import { PageHead } from '../components/Ui';
import CapsuleCard from '../components/CapsuleCard';
import Icon from '../components/Icon';

const BLURB = {
  graduation: 'Tell your graduate self what this chapter meant.',
  birthday_18: 'A letter for the day you become an adult.',
  birthday_21: 'Advice, hopes and a few jokes for twenty-one.',
  anniversary: 'Seal a note for your next anniversary.',
  career: 'Record today\'s win so you remember how it felt.',
  future_goal: 'Where do you want to be? Check back and see.',
  other: 'Any special occasion that deserves its own capsule.',
};

export default function Milestones() {
  const [mine, setMine] = useState([]);
  useEffect(() => { api.get('/capsules', { params: { type: 'milestone', sort: 'unlock_at', dir: 'asc' } }).then((r) => setMine(r.data)).catch(() => {}); }, []);

  return (
    <>
      <PageHead title="Milestone capsules" sub="Pick an occasion and we will set the scene." />
      <div className="row g-3 mb-5">
        {TYPE_CATS.milestone.map((k) => (
          <div className="col-md-6 col-lg-4" key={k}>
            <Link to={`/capsules/new?type=milestone&category=${k}`} className="milestone-tile" style={{ '--hue': CATS[k].hue }}>
              <Icon name={CATS[k].icon} size={34} /><h3>{CATS[k].label}</h3><p>{BLURB[k]}</p>
            </Link>
          </div>
        ))}
      </div>
      <h2 className="h5 mb-3">Your milestone capsules</h2>
      {mine.length === 0 ? <p className="text-muted-tn">None yet. Choose an occasion above.</p> : (
        <div className="row g-3">{mine.map((c) => <div className="col-md-6 col-xl-4" key={c.id}><CapsuleCard capsule={c} /></div>)}</div>
      )}
    </>
  );
}
