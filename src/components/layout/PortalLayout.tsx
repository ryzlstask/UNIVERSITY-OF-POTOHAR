import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../common/Header';
import { Sidebar } from '../common/Sidebar';
import { Role } from '../../types';
import { ChevronRight } from 'lucide-react';

interface PortalLayoutProps {
  allowedRole: Role;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({ allowedRole }) => {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#edf3f4]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-700/30 border-t-teal-700 rounded-full animate-spin"></div>
          <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
            Loading Student Information System...
          </p>
        </div>
      </div>
    );
  }

  // Route protection
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  const isStudent = user.role === 'student';
  const pathParts = location.pathname.split('/').filter(Boolean);

  return (
    <div className={`min-h-screen flex ${isStudent ? 'bg-[#edf3f4]' : 'bg-slate-50/70'}`}>
      {/* Sidebar Navigation */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
        />

        {/* Non-student breadcrumb */}
        {!isStudent && (
          <div className="bg-white/60 border-b border-slate-200/80 px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs text-slate-500 no-print">
            <span className="font-semibold text-slate-700 capitalize">{user.role} Portal</span>
            {pathParts.slice(1).map((part, index) => (
              <React.Fragment key={index}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                <span className="capitalize text-slate-800 font-medium">
                  {part.replace(/-/g, ' ')}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Page Content */}
        <main className={`flex-1 ${isStudent ? 'p-3.5 sm:p-5 lg:p-6 w-full' : 'p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto'}`}>
          <Outlet />
        </main>

        {/* Global Footer matching Image 4 */}
        <footer className={`border-t border-slate-300/80 py-3 px-6 text-xs text-slate-600 no-print ${isStudent ? 'text-right bg-transparent' : 'text-center bg-white'}`}>
          <p>
            Copyright &copy; 2026 <strong>The University of Potohar</strong>. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
};
