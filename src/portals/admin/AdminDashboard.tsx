import React from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import {
  Users,
  GraduationCap,
  Building,
  FolderKanban,
  FileCheck,
  Send,
  Calendar,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { students, faculty, departments, programs, applications, courses } = useUniversityData();

  const pendingApps = applications.filter(a => a.status === 'pending');
  const activeStudentsCount = students.filter(s => s.status === 'active').length;

  // Enrollment by Department chart data
  const deptEnrollment = departments.map(d => ({
    name: d.code,
    fullName: d.name,
    students: d.studentCount
  }));

  const COLORS = ['#102B46', '#244E73', '#C8A66A', '#0f766e', '#881337', '#334155'];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-uop-navy via-slate-800 to-uop-blue text-white p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C8A66A]">
              Office of the Registrar &bull; Central Administration
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight">
              Institutional Administration Portal
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 font-light">
              Overseeing 6 Academic Faculties &bull; Current Session: 2025–2026 &bull; Master University Registry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/administration/students"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#C8A66A] hover:bg-[#d9be8b] text-slate-900 transition-all shadow-sm"
            >
              + Enroll New Student
            </Link>
            <Link
              to="/administration/applications"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all backdrop-blur"
            >
              Review Applications ({pendingApps.length})
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={students.length}
          subtitle={`${activeStudentsCount} Active Enrollment`}
          icon={Users}
          accentColor="#102B46"
          trend={{ value: '+8.4%', isPositive: true }}
        />
        <StatsCard
          title="Faculty Members"
          value={faculty.length}
          subtitle="4 Professors &bull; 8 PhDs"
          icon={GraduationCap}
          accentColor="#244E73"
        />
        <StatsCard
          title="Academic Departments"
          value={departments.length}
          subtitle="CS, SE, EE, BA, MATH, ENG"
          icon={Building}
          accentColor="#C8A66A"
        />
        <StatsCard
          title="Pending Requests"
          value={pendingApps.length}
          subtitle="Awaiting Registrar Action"
          icon={Send}
          accentColor={pendingApps.length > 0 ? '#b91c1c' : '#047857'}
          badge={pendingApps.length > 0 ? 'Workflow 5' : 'Clear'}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Student Enrollment by Department</h3>
              <p className="text-xs text-slate-500">Distribution across active degree faculties</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              Session 2025–26
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptEnrollment} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any, name: any, item: any) => [val, item.payload.fullName]}
                  contentStyle={{ backgroundColor: '#102B46', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="students" fill="#102B46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Academic Registry Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Active Degree Programs</h3>
              <p className="text-xs text-slate-500">HEC recognized undergraduate and graduate curricula</p>
            </div>
            <Link to="/administration/programs" className="text-xs font-semibold text-uop-blue hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {programs.slice(0, 4).map(prog => (
              <div key={prog.id} className="p-3 rounded-lg border border-slate-100 hover:bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-uop-navy bg-slate-100 px-2 py-0.5 rounded">
                    {prog.code}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 mt-1">{prog.name}</h4>
                  <p className="text-[11px] text-slate-500">{prog.department} &bull; {prog.durationYears} Years ({prog.totalCredits} Cr.)</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-800">{prog.activeStudents}</span>
                  <span className="block text-[10px] text-slate-400">Enrolled</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
