import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './redux/authSlice';
import { GuestOnly, RequireAuth } from './routes/Guards';
import { Toaster } from './components/Ui';
import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';
import AdminLayout from './layouts/AdminLayout';
import Landing from './pages/Landing';
import SharedCapsule from './pages/SharedCapsule';
import { Login, Register } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import CreateCapsule from './pages/CreateCapsule';
import MyCapsules from './pages/MyCapsules';
import CapsuleDetails from './pages/CapsuleDetails';
import FutureMessages from './pages/FutureMessages';
import Milestones from './pages/Milestones';
import UpcomingUnlocks from './pages/UpcomingUnlocks';
import Profile from './pages/Profile';
import AppealRequest from './pages/AppealRequest';
import { AdminDashboard, AdminUsers, AdminAppeals } from './pages/AdminPages';

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.auth.token);
  useEffect(() => { if (token) dispatch(fetchMe()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/shared/:token" element={<SharedCapsule />} />
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/capsules" element={<MyCapsules />} />
            <Route path="/capsules/new" element={<CreateCapsule />} />
            <Route path="/capsules/:id" element={<CapsuleDetails />} />
            <Route path="/capsules/:id/edit" element={<CreateCapsule />} />
            <Route path="/messages" element={<FutureMessages />} />
            <Route path="/milestones" element={<Milestones />} />
            <Route path="/upcoming" element={<UpcomingUnlocks />} />
            <Route path="/appeals" element={<AppealRequest />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<RequireAuth admin />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/appeals" element={<AdminAppeals />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}
