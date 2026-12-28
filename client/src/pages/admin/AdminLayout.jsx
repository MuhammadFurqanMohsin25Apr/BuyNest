import { NavLink, Outlet } from 'react-router';

const TABS = [['/admin/products', 'Products'], ['/admin/orders', 'Orders']];

export default function AdminLayout() {
  return (
    <>
      <nav aria-label="Admin" className="mb-8 flex items-center gap-6 border-b border-line">
        <span className="pb-3 text-sm uppercase tracking-widest text-moss">Admin</span>
        {TABS.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `border-b-2 pb-3 ${isActive ? 'border-bark font-semibold' : 'border-transparent'}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
}
