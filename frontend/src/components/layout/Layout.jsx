import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, FolderKanban, Users, LogOut,
  CheckSquare, ChevronRight, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const Sidebar = ({ mobile = false }) => (
    <aside className={`
      ${mobile ? 'fixed inset-0 z-50 flex' : 'hidden lg:flex'}
      flex-col
    `}>
      {mobile && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}
      <div className={`
        ${mobile ? 'relative z-10 w-64' : 'w-64'}
        flex flex-col h-full bg-white border-r border-surface-2 shadow-card
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-surface-2">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <CheckSquare className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-ink text-lg tracking-tight">TaskFlow</span>
          {mobile && (
            <button onClick={() => setSidebarOpen(false)} className="ml-auto btn-ghost p-1 rounded-md">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                 ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-muted hover:bg-surface-1 hover:text-ink'}`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
              {({ isActive }) => isActive && <ChevronRight className="w-3 h-3 ml-auto opacity-40" />}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/users" onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                 ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-muted hover:bg-surface-1 hover:text-ink'}`
              }
            >
              <Users className="w-4 h-4 flex-shrink-0" />
              Users
            </NavLink>
          )}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-surface-2">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-1">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
              <p className="text-xs text-ink-faint capitalize">{user?.role}</p>
            </div>
            <button onClick={handleLogout} title="Logout"
              className="p-1.5 rounded-md text-ink-faint hover:text-red-500 hover:bg-red-50 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      {sidebarOpen && <Sidebar mobile />}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-surface-2">
          <button onClick={() => setSidebarOpen(true)} className="btn-ghost p-1.5 rounded-md">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-600 rounded-md flex items-center justify-center">
              <CheckSquare className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-ink">TaskFlow</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
