import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UOPLogo } from './UOPLogo';
import { getRoleTheme } from '../../utils/formatters';
import {
  Home,
  User,
  Calendar,
  BookOpen,
  Monitor,
  DollarSign,
  Clock,
  BookMarked,
  CheckCircle,
  Car,
  GraduationCap,
  ChevronDown,
  ChevronRight,
  FileText,
  LogOut,
  LayoutDashboard,
  Users,
  Building,
  Activity,
  Receipt,
  Award,
  Send,
  ShieldCheck,
  Settings,
  BarChart3,
  Layers,
  UserPlus,
  Briefcase,
  Landmark,
  FlaskConical,
  Library,
  Plug
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Accordion state for expandable menus in Student Portal
  const [coursesOpen, setCoursesOpen] = useState(true);
  const [examOpen, setExamOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [qecOpen, setQecOpen] = useState(false);

  if (!user) return null;

  const role = user.role;
  const theme = getRoleTheme(role);

  // If role is student, render dedicated UOP Student Information System (SIS) sidebar
  if (role === 'student') {
    return (
      <>
        {/* Mobile Backdrop */}
        {isOpen && (
          <div
            onClick={onClose}
            className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs transition-opacity lg:hidden"
          />
        )}

        <aside
          className={`fixed top-0 bottom-0 left-0 z-40 flex w-[250px] shrink-0 flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 border-r border-[#DDAD65]/25 ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{
            background: 'linear-gradient(180deg, #1E2E47 0%, #172742 55%, #13408B 100%)'
          }}
        >
          {/* Top Logo matching Image 2 */}
          <div className="pt-4 pb-3 px-4 flex items-center justify-center border-b border-white/10">
            <UOPLogo size="sm" variant="white" showSisText={true} />
          </div>

          {/* Student Profile Box with Avatar matching Image 2 */}
          <div className="px-4 py-3 flex items-center gap-3 border-b border-white/10 bg-black/15">
            <div className="w-10 h-10 rounded-md bg-white/10 overflow-hidden border border-white/20 shrink-0 shadow-xs flex items-center justify-center">
              {/* Photo representation of student */}
              <div className="w-full h-full bg-gradient-to-tr from-sky-800 to-indigo-900 flex items-center justify-center text-white text-xs font-bold">
                TK
              </div>
            </div>
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-sm font-semibold text-white tracking-wide truncate">
                {user.name || 'Talha khan'}
              </span>
              <span className="text-[10px] text-teal-200/80 font-mono">
                {user.identifier || 'S24-0151'}
              </span>
            </div>
          </div>

          {/* Menu Items matching exact screenshot */}
          <div className="flex-1 overflow-y-auto py-2 text-xs text-white/90 space-y-0.5 select-none custom-scroll">
            {/* 1. Dashboard */}
            <NavLink
              to="/student/dashboard"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Home className="w-4 h-4 text-white" />
              <span>Dashboard</span>
            </NavLink>

            {/* 2. Profile (Expandable) */}
            <div>
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-full flex items-center justify-between mx-2 px-3 py-2.5 rounded-sm text-white/90 hover:bg-white/10 transition-all font-medium"
              >
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-white" />
                  <span>Profile</span>
                </div>
                {profileOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {profileOpen && (
                <div className="pl-9 pr-3 py-1 space-y-1 bg-black/15">
                  <NavLink
                    to="/student/profile"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Profile</span>
                  </NavLink>
                  <NavLink
                    to="/student/id-card"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Student Smart ID</span>
                  </NavLink>
                </div>
              )}
            </div>

            {/* 3. Semesters */}
            <NavLink
              to="/student/semesters"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Calendar className="w-4 h-4 text-white" />
              <span>Semesters</span>
            </NavLink>

            {/* 4. Courses (Expandable matching Image 3) */}
            <div>
              <button
                type="button"
                onClick={() => setCoursesOpen(!coursesOpen)}
                className="w-full flex items-center justify-between mx-2 px-3 py-2.5 rounded-sm text-white/90 hover:bg-white/10 transition-all font-medium"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-4 h-4 text-white" />
                  <span>Courses</span>
                </div>
                {coursesOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {coursesOpen && (
                <div className="pl-9 pr-3 py-1 space-y-1 bg-black/15">
                  <NavLink
                    to="/student/courses"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Regular</span>
                  </NavLink>
                  <NavLink
                    to="/student/courses?type=repeat"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Repeat/Improve</span>
                  </NavLink>
                  <NavLink
                    to="/student/courses?type=summer"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Summer</span>
                  </NavLink>
                  <NavLink
                    to="/student/courses?type=deficiency"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Deficiency Courses</span>
                  </NavLink>
                  <NavLink
                    to="/student/courses?type=request"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Request Courses</span>
                  </NavLink>
                </div>
              )}
            </div>

            {/* 5. Online Classes */}
            <NavLink
              to="/student/online-classes"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Monitor className="w-4 h-4 text-white" />
              <span>Online Classes</span>
            </NavLink>

            {/* 6. Fee */}
            <NavLink
              to="/student/fees"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <DollarSign className="w-4 h-4 text-white" />
              <span>Fee</span>
            </NavLink>

            {/* 7. Attendance */}
            <NavLink
              to="/student/attendance"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Clock className="w-4 h-4 text-white" />
              <span>Attendance</span>
            </NavLink>

            {/* 8. Examination (Expandable matching Image 4) */}
            <div>
              <button
                type="button"
                onClick={() => setExamOpen(!examOpen)}
                className="w-full flex items-center justify-between mx-2 px-3 py-2.5 rounded-sm text-white/90 hover:bg-white/10 transition-all font-medium"
              >
                <div className="flex items-center gap-3">
                  <BookMarked className="w-4 h-4 text-white" />
                  <span>Examination</span>
                </div>
                {examOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {examOpen && (
                <div className="pl-9 pr-3 py-1 space-y-1 bg-black/15">
                  <NavLink
                    to="/student/results"
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-2 py-1.5 text-[11px] ${
                        isActive ? 'text-white font-bold' : 'text-white/80 hover:text-white'
                      }`
                    }
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Examination Results</span>
                  </NavLink>
                  <NavLink
                    to="/student/exam-card"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Examination Card</span>
                  </NavLink>
                  <NavLink
                    to="/student/online-exams"
                    onClick={onClose}
                    className="flex items-center justify-between py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Online Exams</span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded-sm text-[9px] font-bold bg-[#ea580c] text-white">
                      New
                    </span>
                  </NavLink>
                </div>
              )}
            </div>

            {/* 9. QEC (Quality Enhancement Cell) */}
            <div>
              <button
                type="button"
                onClick={() => setQecOpen(!qecOpen)}
                className="w-full flex items-center justify-between mx-2 px-3 py-2.5 rounded-sm text-white/90 hover:bg-white/10 transition-all font-medium"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span>QEC</span>
                </div>
                {qecOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
              {qecOpen && (
                <div className="pl-9 pr-3 py-1 space-y-1 bg-black/15">
                  <NavLink
                    to="/student/qec"
                    onClick={onClose}
                    className="flex items-center gap-2 py-1.5 text-[11px] text-white/80 hover:text-white"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Teacher Evaluation</span>
                  </NavLink>
                </div>
              )}
            </div>

            {/* 10. Transport */}
            <NavLink
              to="/student/transport"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Car className="w-4 h-4 text-white" />
              <span>Transport</span>
            </NavLink>

            {/* 11. Scholarships */}
            <NavLink
              to="/student/scholarships"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#357361] text-white shadow-xs font-semibold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <GraduationCap className="w-4 h-4 text-white" />
                <span>Scholarships</span>
              </div>
              <span className="px-1.5 py-0.2 rounded-sm text-[9px] font-bold bg-[#ea580c] text-white">
                New
              </span>
            </NavLink>

            {/* 12. LMS, Forums & Virtual Class */}
            <NavLink
              to="/student/lms"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <BookOpen className="w-4 h-4 text-white" />
              <span>LMS Hub &amp; Gradebook</span>
            </NavLink>

            {/* 13. Library, Helpdesk & Alumni */}
            <NavLink
              to="/student/support"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Library className="w-4 h-4 text-white" />
              <span>Library &amp; Helpdesk</span>
            </NavLink>

            {/* 14. Student Affairs & Clubs */}
            <NavLink
              to="/student/affairs"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Users className="w-4 h-4 text-white" />
              <span>Student Affairs &amp; Clubs</span>
            </NavLink>

            {/* 15. Degree Audit & Graduation */}
            <NavLink
              to="/student/graduation"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-sm transition-all font-medium ${
                  isActive
                    ? 'bg-[#DDAD65] text-[#1E2E47] shadow-xs font-bold'
                    : 'text-white/90 hover:bg-white/10'
                }`
              }
            >
              <Award className="w-4 h-4 text-white" />
              <span>Degree Audit &amp; Clearance</span>
            </NavLink>
          </div>

          {/* Footer with Logout */}
          <div className="p-3 border-t border-white/10 bg-black/20">
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-rose-300 hover:text-white hover:bg-white/10 rounded transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </aside>
      </>
    );
  }

  // Other portals (Faculty, Admin, Finance, HOD, Superadmin) use their dedicated enterprise 15-Domain ERP navigation
  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs transition-opacity lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-5 bg-slate-50/50">
          <UOPLogo size="sm" variant="dark" showSisText={false} />
        </div>

        <div className="px-4 py-3 mx-3 my-2 rounded-xl border bg-slate-50/70" style={{ borderColor: `${theme.colorHex}30` }}>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.colorHex }}></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">{theme.name}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 truncate">User: {user.name}</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Enterprise ERP Workspace
            </p>
            <div className="space-y-0.5">
              <NavLink
                to={`/${role}/dashboard`}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive ? 'text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
                style={({ isActive }) => (isActive ? { backgroundColor: theme.colorHex } : {})}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Portal Dashboard</span>
              </NavLink>

              {role === 'faculty' && (
                <>
                  <NavLink to="/faculty/attendance" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Clock className="w-4 h-4" />
                    <span>Mark Attendance (SIS)</span>
                  </NavLink>
                  <NavLink to="/faculty/marks-entry" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Award className="w-4 h-4" />
                    <span>Marks Entry &amp; Grading</span>
                  </NavLink>
                  <NavLink to="/faculty/online-exams" onClick={onClose} className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100">
                    <div className="flex items-center gap-2.5">
                      <BookMarked className="w-4 h-4" />
                      <span>Online Exams &amp; MCQ Bank</span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500 text-white">New</span>
                  </NavLink>
                  <NavLink to="/faculty/lms" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <BookOpen className="w-4 h-4" />
                    <span>LMS Hub &amp; Gradebook</span>
                  </NavLink>
                  <NavLink to="/faculty/research" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <FlaskConical className="w-4 h-4" />
                    <span>Research &amp; Publications</span>
                  </NavLink>
                  <NavLink to="/faculty/hr-payroll" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Briefcase className="w-4 h-4" />
                    <span>Qualifications &amp; Payroll</span>
                  </NavLink>
                  <NavLink to="/faculty/exams" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <BookMarked className="w-4 h-4" />
                    <span>Examination Controller</span>
                  </NavLink>
                  <NavLink to="/faculty/students" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Users className="w-4 h-4" />
                    <span>Student Directory</span>
                  </NavLink>
                  <NavLink to="/faculty/workload" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Activity className="w-4 h-4" />
                    <span>Teaching Workload</span>
                  </NavLink>
                  <NavLink to="/faculty/leaves" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Send className="w-4 h-4" />
                    <span>Leave Applications</span>
                  </NavLink>
                  <NavLink to="/faculty/support" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Library className="w-4 h-4" />
                    <span>Library &amp; Helpdesk</span>
                  </NavLink>
                </>
              )}

              {role === 'administration' && (
                <>
                  <NavLink to="/administration/executive-bi" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <BarChart3 className="w-4 h-4" />
                    <span>1. Executive BI &amp; Analytics</span>
                  </NavLink>
                  <NavLink to="/administration/core-org" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Building className="w-4 h-4" />
                    <span>2. Faculties, Depts &amp; Setup</span>
                  </NavLink>
                  <NavLink to="/administration/faculties" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#1E2E47] bg-[#DDAD65]/20 border border-[#DDAD65]/40 hover:bg-[#DDAD65]/30">
                    <GraduationCap className="w-4 h-4 text-[#9F6E23]" />
                    <span>Faculties &amp; IT Governance</span>
                  </NavLink>
                  <NavLink to="/administration/curriculum" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Layers className="w-4 h-4" />
                    <span>3. Curriculum &amp; Accreditation</span>
                  </NavLink>
                  <NavLink to="/administration/admissions" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <UserPlus className="w-4 h-4" />
                    <span>4. Admissions &amp; Merit Lists</span>
                  </NavLink>
                  <NavLink to="/administration/students" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Users className="w-4 h-4" />
                    <span>5. SIS Student Records</span>
                  </NavLink>
                  <NavLink to="/administration/hr-payroll" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Briefcase className="w-4 h-4" />
                    <span>6. Faculty &amp; HR Payroll</span>
                  </NavLink>
                  <NavLink to="/administration/exams" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <BookMarked className="w-4 h-4" />
                    <span>8. Exam Controller &amp; Gazette</span>
                  </NavLink>
                  <NavLink to="/administration/campus-ops" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Car className="w-4 h-4" />
                    <span>10. Campus Ops, Hostel &amp; Fleet</span>
                  </NavLink>
                  <NavLink to="/administration/support" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Library className="w-4 h-4" />
                    <span>12. Library, Helpdesk &amp; Alumni</span>
                  </NavLink>
                  <NavLink to="/administration/graduation" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <GraduationCap className="w-4 h-4" />
                    <span>15. Graduation &amp; Degrees</span>
                  </NavLink>
                  <NavLink to="/administration/applications" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Send className="w-4 h-4" />
                    <span>Student Requests</span>
                  </NavLink>
                  <NavLink to="/administration/announcements" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <FileText className="w-4 h-4" />
                    <span>University Notices</span>
                  </NavLink>
                </>
              )}

              {role === 'finance' && (
                <>
                  <NavLink to="/finance/erp" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100">
                    <Landmark className="w-4 h-4" />
                    <span>Full Accounting ERP (GL/AR/AP)</span>
                  </NavLink>
                  <NavLink to="/finance/generate-vouchers" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Receipt className="w-4 h-4" />
                    <span>Fee Structures &amp; Vouchers</span>
                  </NavLink>
                  <NavLink to="/finance/defaulters" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Receipt className="w-4 h-4" />
                    <span>Outstanding Defaulters</span>
                  </NavLink>
                  <NavLink to="/finance/scholarships" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Award className="w-4 h-4" />
                    <span>Scholarships &amp; Aid</span>
                  </NavLink>
                  <NavLink to="/finance/hr-payroll" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Briefcase className="w-4 h-4" />
                    <span>Faculty &amp; Staff Payroll</span>
                  </NavLink>
                  <NavLink to="/finance/revenue-reports" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <FileText className="w-4 h-4" />
                    <span>Revenue &amp; Statements (PKR)</span>
                  </NavLink>
                </>
              )}

              {role === 'hod' && (
                <>
                  <NavLink to="/hod/result-approvals" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Award className="w-4 h-4" />
                    <span>Result Approvals (Workflow 3)</span>
                  </NavLink>
                  <NavLink to="/hod/curriculum" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Layers className="w-4 h-4" />
                    <span>Curriculum &amp; Accreditation</span>
                  </NavLink>
                  <NavLink to="/hod/research" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <FlaskConical className="w-4 h-4" />
                    <span>Research Supervision &amp; Grants</span>
                  </NavLink>
                  <NavLink to="/hod/hr-eval" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Briefcase className="w-4 h-4" />
                    <span>QEC Evaluation &amp; HR</span>
                  </NavLink>
                  <NavLink to="/hod/attendance-analytics" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Activity className="w-4 h-4" />
                    <span>Attendance Analytics</span>
                  </NavLink>
                  <NavLink to="/hod/faculty" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Users className="w-4 h-4" />
                    <span>CS Faculty Directory</span>
                  </NavLink>
                  <NavLink to="/hod/faculty-leaves" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Send className="w-4 h-4" />
                    <span>Faculty Leave Approvals</span>
                  </NavLink>
                  <NavLink to="/hod/graduation" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <GraduationCap className="w-4 h-4" />
                    <span>Degree Audit &amp; Clearance</span>
                  </NavLink>
                </>
              )}

              {role === 'clerk' && (
                <>
                  <NavLink to="/clerk/improvements" onClick={onClose} className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100">
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-4 h-4" />
                      <span>Course &amp; Improvement Add</span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-600 text-white">Live</span>
                  </NavLink>
                  <NavLink to="/clerk/teacher-allocation" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#1E2E47] bg-[#DDAD65]/20 border border-[#DDAD65]/40 hover:bg-[#DDAD65]/30">
                    <UserPlus className="w-4 h-4 text-[#9F6E23]" />
                    <span>Assign Courses to Teachers</span>
                  </NavLink>
                  <NavLink to="/clerk/transcripts" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Award className="w-4 h-4" />
                    <span>Auto Transcript Calculator</span>
                  </NavLink>
                  <NavLink to="/clerk/exams" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <BookMarked className="w-4 h-4" />
                    <span>Department Exam Cell</span>
                  </NavLink>
                  <NavLink to="/clerk/students" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Users className="w-4 h-4" />
                    <span>Department Student Roster</span>
                  </NavLink>
                  <NavLink to="/clerk/announcements" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <FileText className="w-4 h-4" />
                    <span>University Notices</span>
                  </NavLink>
                  <NavLink to="/clerk/settings" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Settings className="w-4 h-4" />
                    <span>Account Settings</span>
                  </NavLink>
                </>
              )}

              {role === 'dean' && (
                <>
                  <NavLink to="/dean/faculties" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#1E2E47] bg-[#DDAD65]/25 border border-[#DDAD65]/50 hover:bg-[#DDAD65]/35">
                    <Building className="w-4 h-4 text-[#9F6E23]" />
                    <span>Faculty Schools &amp; Departments</span>
                  </NavLink>
                  <NavLink to="/dean/curriculum" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Layers className="w-4 h-4" />
                    <span>Curriculum &amp; OBE Accreditation</span>
                  </NavLink>
                  <NavLink to="/dean/exams" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <BookMarked className="w-4 h-4" />
                    <span>Faculty Examination Gazette</span>
                  </NavLink>
                  <NavLink to="/dean/research" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <FlaskConical className="w-4 h-4" />
                    <span>ORIC Research &amp; Grants</span>
                  </NavLink>
                  <NavLink to="/dean/hr-eval" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <Briefcase className="w-4 h-4" />
                    <span>Faculty QEC &amp; Payroll</span>
                  </NavLink>
                  <NavLink to="/dean/graduation" onClick={onClose} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100">
                    <GraduationCap className="w-4 h-4" />
                    <span>Graduation &amp; Degree Clearance</span>
                  </NavLink>
                </>
              )}

              {role === 'superadmin' && (
                <>
                  <p className="px-3 pt-1 pb-1 text-[10px] font-black uppercase tracking-widest text-[#9F6E23]">
                    Account &amp; Portal Creation
                  </p>
                  <NavLink to="/superadmin/add-hods" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-900 bg-rose-50/70 hover:bg-rose-100">
                    <UserPlus className="w-3.5 h-3.5 text-rose-700" />
                    <span>Add / Manage HODs</span>
                  </NavLink>
                  <NavLink to="/superadmin/add-teachers" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-900 bg-indigo-50/70 hover:bg-indigo-100">
                    <UserPlus className="w-3.5 h-3.5 text-indigo-700" />
                    <span>Add / Manage Teachers</span>
                  </NavLink>
                  <NavLink to="/superadmin/add-clerks" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-amber-900 bg-amber-50/80 hover:bg-amber-100">
                    <UserPlus className="w-3.5 h-3.5 text-amber-700" />
                    <span>Add / Manage Dept Clerks</span>
                  </NavLink>
                  <NavLink to="/superadmin/add-deans" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1E2E47] bg-[#DDAD65]/25 hover:bg-[#DDAD65]/40">
                    <GraduationCap className="w-3.5 h-3.5 text-[#9F6E23]" />
                    <span>Add / Manage Faculty Deans</span>
                  </NavLink>
                  <NavLink to="/superadmin/add-students" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-teal-900 bg-teal-50/70 hover:bg-teal-100">
                    <Users className="w-3.5 h-3.5 text-teal-700" />
                    <span>Add / Manage Students</span>
                  </NavLink>
                  <NavLink to="/superadmin/admissions" onClick={onClose} className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-bold text-cyan-950 bg-cyan-50 border border-cyan-200 hover:bg-cyan-100">
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-3.5 h-3.5 text-cyan-700" />
                      <span>Admissions &amp; Merit Queue</span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#1E2E47] text-[#DDAD65]">Live</span>
                  </NavLink>

                  <p className="px-3 pt-3 pb-1 text-[10px] font-black uppercase tracking-widest text-teal-700">
                    All 15 ERP Domains
                  </p>
                  <NavLink to="/superadmin/executive-bi" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <BarChart3 className="w-3.5 h-3.5 text-teal-700" />
                    <span>1. Executive BI &amp; Analytics</span>
                  </NavLink>
                  <NavLink to="/superadmin/core-org" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Building className="w-3.5 h-3.5 text-slate-600" />
                    <span>2a. Core Admin &amp; Organization</span>
                  </NavLink>
                  <NavLink to="/superadmin/faculties" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1E2E47] bg-[#DDAD65]/20 border border-[#DDAD65]/50 hover:bg-[#DDAD65]/30">
                    <GraduationCap className="w-3.5 h-3.5 text-[#9F6E23]" />
                    <span>2b. Faculties &amp; IT Control Portal</span>
                  </NavLink>
                  <NavLink to="/superadmin/curriculum" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Layers className="w-3.5 h-3.5 text-indigo-700" />
                    <span>3. Academic &amp; Curriculum</span>
                  </NavLink>
                  <NavLink to="/superadmin/admissions" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <UserPlus className="w-3.5 h-3.5 text-emerald-700" />
                    <span>4. Admissions &amp; Enrollment</span>
                  </NavLink>
                  <NavLink to="/superadmin/sis-students" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Users className="w-3.5 h-3.5 text-teal-700" />
                    <span>5a. SIS Profiles &amp; Records</span>
                  </NavLink>
                  <NavLink to="/superadmin/sis-affairs" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Award className="w-3.5 h-3.5 text-teal-700" />
                    <span>5b. SIS Student Affairs</span>
                  </NavLink>
                  <NavLink to="/superadmin/hr-payroll" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-700" />
                    <span>6. Faculty, HR &amp; Payroll</span>
                  </NavLink>
                  <NavLink to="/superadmin/lms" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <BookOpen className="w-3.5 h-3.5 text-sky-700" />
                    <span>7. LMS &amp; Virtual Classrooms</span>
                  </NavLink>
                  <NavLink to="/superadmin/exams" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <BookMarked className="w-3.5 h-3.5 text-rose-700" />
                    <span>8. Examination &amp; Results</span>
                  </NavLink>
                  <NavLink to="/superadmin/finance-erp" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Landmark className="w-3.5 h-3.5 text-emerald-700" />
                    <span>9. Finance &amp; Accounting (PKR)</span>
                  </NavLink>
                  <NavLink to="/superadmin/campus-ops" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Car className="w-3.5 h-3.5 text-amber-700" />
                    <span>10. Campus Ops, Hostel &amp; Fleet</span>
                  </NavLink>
                  <NavLink to="/superadmin/research" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <FlaskConical className="w-3.5 h-3.5 text-rose-700" />
                    <span>11. Research &amp; Publications</span>
                  </NavLink>
                  <NavLink to="/superadmin/support" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Library className="w-3.5 h-3.5 text-blue-700" />
                    <span>12. Library, Helpdesk &amp; Alumni</span>
                  </NavLink>
                  <NavLink to="/superadmin/integrations" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Plug className="w-3.5 h-3.5 text-teal-700" />
                    <span>13. Integrations (1Link/Biometric)</span>
                  </NavLink>
                  <NavLink to="/superadmin/accounts" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
                    <span>14a. IAM User Accounts</span>
                  </NavLink>
                  <NavLink to="/superadmin/roles" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-700" />
                    <span>14b. Roles &amp; Permissions</span>
                  </NavLink>
                  <NavLink to="/superadmin/audit-logs" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Activity className="w-3.5 h-3.5 text-slate-700" />
                    <span>14c. Audit &amp; Governance Logs</span>
                  </NavLink>
                  <NavLink to="/superadmin/graduation" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
                    <span>15. Graduation &amp; Degree Audit</span>
                  </NavLink>
                  <NavLink to="/superadmin/settings" onClick={onClose} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    <span>Master System Settings</span>
                  </NavLink>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 p-3 bg-slate-50/50">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};
