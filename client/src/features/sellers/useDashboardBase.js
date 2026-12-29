import { useLocation } from 'react-router';

// the product screens are shared by the admin and seller dashboards
export const useDashboardBase = () => (useLocation().pathname.startsWith('/seller') ? '/seller' : '/admin');
