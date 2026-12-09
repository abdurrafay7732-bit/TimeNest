import { Link } from 'react-router-dom';
import { CapsuleArt, EnvelopeArt } from '../components/Illustrations';
import Icon from '../components/Icon';

const FEATURES = [
  ['lock', 'Sealed by the server clock', 'Once you seal a capsule, nobody can open it early, including you and including us. The lock lives on the server.'],
  ['envelope', 'Messages that arrive on time', 'Write to a friend or a parent. On the day you picked, TimeNest emails them your words.'],
  ['photo', 'Photos, voice and video', 'Attach pictures, recordings, clips and PDFs. They are stored privately and stay hidden until opening day.'],
  ['shield', 'Private by design', 'Administrators can manage accounts but can never read a capsule or download an attachment.'],
];

const MILESTONES = [
  ['cap', 'Graduation Day', '#c9a24d'], ['cake', '18th & 21st Birthdays', '#e6a8c8'],
  ['ring', 'Wedding Anniversary', '#e8c872'], ['briefcase', 'Career Achievements', '#8fd0c8'],
];

const STEPS = [
  ['Write it', 'A letter, a goal, a prediction, or a memory with photos.'],
  ['Pick the day', 'Choose the exact date and time it should open.'],
  ['Seal it', 'Confirm once. The capsule locks and a live countdown begins.'],
  ['It opens', 'On time, the capsule unlocks and the recipient gets an email.'],
];

export default function Landing() {
  return (
    <>
      <section className="container hero">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <h1 className="hero-title">Preserve today&rsquo;s memories, deliver them in the future.</h1>
            <p className="hero-sub">TimeNest keeps your letters, goals, photos and voice notes sealed until the moment you choose, then delivers them to you, or to someone you love.</p>
            <div className="d-flex gap-3 flex-wrap mt-4">
              <Link to="/register" className="btn btn-gold btn-lg">Create your first capsule</Link>
              <Link to="/login" className="btn btn-ghost btn-lg">Sign in</Link>
            </div>
          </div>
          <div className="col-lg-5"><CapsuleArt className="hero-art" /></div>
        </div>
      </section>

      <section className="container section">
        <div className="row g-3">
          {FEATURES.map(([icon, title, text]) => (
            <div className="col-md-6 col-lg-3" key={title}>
              <div className="feature"><Icon name={icon} size={26} /><h3>{title}</h3><p>{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="row align-items-center g-4">
          <div className="col-lg-5 text-center"><EnvelopeArt className="env-art" /></div>
          <div className="col-lg-7">
            <h2 className="section-title">Mark the days that matter</h2>
            <p className="text-muted-tn">Milestone capsules have their own look and categories, so a graduation letter feels different from a wedding anniversary note.</p>
            <div className="row g-2 mt-2">
              {MILESTONES.map(([icon, label, hue]) => (
                <div className="col-6" key={label}><div className="mini-ms" style={{ '--hue': hue }}><Icon name={icon} size={22} /><span>{label}</span></div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title text-center mb-4">How a capsule travels</h2>
        <div className="row g-3">
          {STEPS.map(([t, d], i) => (
            <div className="col-md-6 col-lg-3" key={t}>
              <div className="step"><span className="step-n">{i + 1}</span><h4>{t}</h4><p>{d}</p></div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
