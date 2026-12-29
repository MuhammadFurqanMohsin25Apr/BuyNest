import { NavLink, Outlet } from 'react-router';
import { useDashboardBase } from '../../features/sellers/useDashboardBase.js';

export default function AdminLayout() {
  const base = useDashboardBase();
  const admin = base === '/admin';
  const tabs = admin
    ? [['sellers', 'Sellers'], ['orders', 'Deliveries'], ['feedback', 'Feedback']]
    : [['products', 'Products'], ['orders', 'Orders']];
  const name = admin ? 'Admin' : 'My shop';

  return (
    <>
      <nav aria-label={name} className="mb-8 flex items-center gap-6 border-b border-line">
        <span className="pb-3 text-sm uppercase tracking-widest text-moss">{name}</span>
        {tabs.map(([to, label]) => (
          <NavLink key={to} to={`${base}/${to}`} className={({ isActive }) => `border-b-2 pb-3 ${isActive ? 'border-bark font-semibold' : 'border-transparent'}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
}
