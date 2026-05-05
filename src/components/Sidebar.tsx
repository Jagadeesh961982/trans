import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home01, Users01, LogOut01,
  CreditCardCheck, FileSearch01, Shield01, Activity,
} from '@untitledui/icons';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

const NAV: Record<string, NavItem[]> = {
  admin: [
    { icon: Home01,          label: 'Dashboard',        path: '/admin/dashboard' },
    { icon: CreditCardCheck, label: 'All Transactions', path: '/admin/transactions' },
    { icon: Users01,         label: 'User Management',  path: '/admin/users' },
    { icon: FileSearch01,    label: 'Audit Trail',      path: '/admin/audit' },
  ],
  banking: [
    { icon: CreditCardCheck, label: 'Transactions',    path: '/banking/transactions' },
  ],
  business: [
    { icon: CreditCardCheck, label: 'My Transactions', path: '/business/transactions' },
  ],
};

const ROLE_LABEL: Record<string, string> = { admin: 'Admin', banking: 'Banking User', business: 'Business User' };
const ROLE_COLOR: Record<string, string> = {
  admin:    'bg-purple-100 text-purple-700',
  banking:  'bg-brand-100 text-brand-700',
  business: 'bg-emerald-100 text-emerald-700',
};

export default function Sidebar() {
  const { currentUser, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();

  const items = NAV[currentUser?.role ?? ''] ?? [];
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex flex-col w-60 bg-white border-r border-[#e3e6ea] mt-[52px]">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-[#e3e6ea]">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-600">
          <Shield01 className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">Aviva Recon</p>
          <p className="text-xs text-gray-500">Treasury Platform</p>
        </div>
      </div>

      {/* Role badge */}
      <div className="px-4 py-3 border-b border-[#e3e6ea]">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${ROLE_COLOR[currentUser?.role ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
          <Activity className="w-3 h-3" />
          {ROLE_LABEL[currentUser?.role ?? ''] ?? currentUser?.role}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {items.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path || location.pathname.startsWith(path + '/');
          return (
            <Link
              key={path}
              to={path}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-brand-600' : 'text-gray-400'}`} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-[#e3e6ea]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer">
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${ROLE_COLOR[currentUser?.role ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
            {currentUser?.avatar ?? '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{currentUser?.name}</p>
            <p className="text-xs text-gray-500 truncate">{currentUser?.email}</p>
          </div>
          <button onClick={handleLogout} title="Sign out" className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
            <LogOut01 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
