import { Navigate, Outlet, useLocation } from 'react-router';
import NotFound from '../../pages/NotFound.jsx';
import { useAuthStore } from '../../stores/authStore.js';

// A convenience for visitors, not security: the API checks every request on its own.
export default function RequireAuth({ role }) {
  const { status, user, fetchMe } = useAuthStore();
  const location = useLocation();

  if (status === 'loading') return <p role="status">Checking your session…</p>;
  if (status === 'error') {
    return (
      <p role="alert">
        Could not check your session.{' '}
        <button type="button" className="underline" onClick={fetchMe}>Try again</button>
      </p>
    );
  }
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <NotFound />; // don't advertise admin pages
  return <Outlet />;
}
