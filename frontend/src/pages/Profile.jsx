import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { setUser } from '../redux/authSlice';
import { showToast } from '../redux/uiSlice';
import { errMsg } from '../utils';
import { Alert, PageHead } from '../components/Ui';

export default function Profile() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [p, setP] = useState({ name: user.name, email: user.email, bio: user.bio || '' });
  const [pw, setPw] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [e1, setE1] = useState('');
  const [e2, setE2] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault(); setE1('');
    try { const { data } = await api.put('/profile', p); dispatch(setUser(data.user)); dispatch(showToast({ text: 'Profile saved.' })); } catch (x) { setE1(errMsg(x)); }
  };
  const savePw = async (e) => {
    e.preventDefault(); setE2('');
    try { await api.put('/profile/password', pw); setPw({ current_password: '', password: '', password_confirmation: '' }); dispatch(showToast({ text: 'Password updated.' })); } catch (x) { setE2(errMsg(x)); }
  };

  return (
    <>
      <PageHead title="Profile and settings" sub="Manage how you appear in TimeNest." />
      <div className="row g-4">
        <div className="col-lg-6">
          <form className="panel" onSubmit={saveProfile}>
            <h2 className="h5 mb-3">Your details</h2><Alert>{e1}</Alert>
            <label className="form-label">Name</label><input className="form-control mb-3" required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} />
            <label className="form-label">Email</label><input type="email" className="form-control mb-3" required value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} />
            <label className="form-label">About you</label><textarea className="form-control mb-3" rows={3} value={p.bio} onChange={(e) => setP({ ...p, bio: e.target.value })} />
            <button className="btn btn-tn">Save changes</button>
          </form>
        </div>
        <div className="col-lg-6">
          <form className="panel" onSubmit={savePw}>
            <h2 className="h5 mb-3">Change password</h2><Alert>{e2}</Alert>
            <label className="form-label">Current password</label><input type="password" className="form-control mb-3" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
            <label className="form-label">New password</label><input type="password" className="form-control mb-3" required minLength={8} value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} />
            <label className="form-label">Confirm new password</label><input type="password" className="form-control mb-3" required value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} />
            <button className="btn btn-tn">Update password</button>
          </form>
        </div>
      </div>
    </>
  );
}
