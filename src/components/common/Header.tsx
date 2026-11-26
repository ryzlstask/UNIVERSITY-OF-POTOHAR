import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, LogOut, Bell, Shield, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getRoleTheme } from '../../utils/formatters';

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // If Student, render website-matched UOP Deep Navy (#1E2E47) -> Royal Blue (#13408B) header with Gold (#DDAD65)
  if (user.role === 'student') {
    return (
      <header
        className="sticky top-0 z-30 flex h-14 w-full items-center justify-between px-4 sm:px-6 shadow-[0_4px_16px_rgba(30,46,71,0.35)] border-b-2 border-[#DDAD65]/60 transition-all no-print select-none backdrop-blur-md"
        style={{
          background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
        }}
      >
        {/* Left: Hamburger menu and Welcome Roll No */}
        <div className="flex items-center gap-3.5">
          <button
            onClick={onToggleSidebar}
            className="p-1.5 text-white/90 hover:text-[#DDAD65] rounded transition-colors"
            aria-label="Toggle navigation"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="text-white font-display font-bold text-base sm:text-lg tracking-wide">
            Welcome <span className="text-[#DDAD65]">{user.identifier || 'S24-0151'}</span>
          </span>
        </div>

        {/* Right: Logout Link */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleLogout}
            className="px-3 py-1 rounded bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-bold text-xs transition-all cursor-pointer shadow-xs"
          >
            Logout
          </button>
        </div>
      </header>
    );
  }

  // Other portals (Faculty, Admin, Finance, HOD, Superadmin)
  const theme = getRoleTheme(user.role);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 md:px-6 backdrop-blur transition-all no-print">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg lg:hidden"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div
          className="flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold shadow-xs"
          style={{ backgroundColor: `${theme.colorHex}15`, borderColor: `${theme.colorHex}35`, color: theme.colorHex }}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>{theme.name}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <span className="text-xs font-bold text-slate-800 block">{user.name}</span>
          <span className="text-[10px] text-slate-400 font-mono">{user.identifier}</span>
        </div>

        <button
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};
