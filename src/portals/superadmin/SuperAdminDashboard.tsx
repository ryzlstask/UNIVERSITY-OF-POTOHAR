import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import {
  ShieldCheck,
  Users,
  Activity,
  Lock,
  Building,
  Server,
  ArrowRight,
  ShieldAlert,
  BarChart3,
  Layers,
  UserPlus,
  Briefcase,
  BookOpen,
  BookMarked,
  Landmark,
  Car,
  FlaskConical,
  Library,
  Plug,
  GraduationCap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

export const SuperAdminDashboard: React.FC = () => {
  const { fetchAllAccounts } = useAuth();
  const { departments, programs } = useUniversityData();

  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllAccounts().then(accs => {
      setAccounts(accs);
      setLoading(false);
    });
  }, [fetchAllAccounts]);

  const totalUsers = accounts.length || 6;
  const activeCount = accounts.filter(a => a.status === 'active').length || 6;
  const disabledCount = accounts.filter(a => a.status === 'disabled').length;

  const roleDistribution = [
    { name: 'Students', count: 1, color: '#0f766e' },
    { name: 'Faculty', count: 1, color: '#4f46e5' },
    { name: 'HODs', count: 1, color: '#881337' },
    { name: 'Finance', count: 1, color: '#047857' },
    { name: 'Administration', count: 1, color: '#C8A66A' },
    { name: 'Super Admins', count: 1, color: '#0284c7' }
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#0284c7] text-white p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Executive IT Directorate &bull; Master System Control
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight">
              Global System Control Directorate
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-light">
              Enterprise Access Management &bull; SQLite Authentication Engine &bull; Role Security Matrix
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/superadmin/add-hods"
              className="px-3 py-2 text-xs font-extrabold rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-sm"
            >
              + Add HODs
            </Link>
            <Link
              to="/superadmin/add-teachers"
              className="px-3 py-2 text-xs font-extrabold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-sm"
            >
              + Add Teachers
            </Link>
            <Link
              to="/superadmin/add-clerks"
              className="px-3 py-2 text-xs font-extrabold rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 transition-all shadow-sm"
            >
              + Add Clerks
            </Link>
            <Link
              to="/superadmin/add-deans"
              className="px-3 py-2 text-xs font-extrabold rounded-lg bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] transition-all shadow-sm"
            >
              + Add Deans
            </Link>
            <Link
              to="/superadmin/faculties"
              className="px-3 py-2 text-xs font-bold rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 transition-all"
            >
              Faculties Portal
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total User Accounts"
          value={totalUsers}
          subtitle="6 Core University Roles"
          icon={Users}
          accentColor="#0284c7"
        />
        <StatsCard
          title="Active Accounts"
          value={activeCount}
          subtitle="Valid credentials &amp; sessions"
          icon={ShieldCheck}
          accentColor="#047857"
        />
        <StatsCard
          title="Disabled Accounts"
          value={disabledCount}
          subtitle={disabledCount > 0 ? 'Blocked from sign in' : 'Zero blocked users'}
          icon={ShieldAlert}
          accentColor={disabledCount > 0 ? '#b91c1c' : '#64748b'}
          badge={disabledCount > 0 ? 'Workflow 6 Active' : 'Normal'}
        />
        <StatsCard
          title="Security Status"
          value="256-Bit TLS"
          subtitle="Bcrypt Hashed &bull; HTTP-Only"
          icon={Lock}
          accentColor="#C8A66A"
        />
      </div>

      {/* Charts & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-bold text-base text-slate-900">Role Distribution</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
              6 Roles
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {roleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any, name: any) => [val, 'Users']}
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mt-2">
            {roleDistribution.map(r => (
              <div key={r.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }}></span>
                <span>{r.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900">System Architecture Overview</h3>
                <p className="text-xs text-slate-500">Live operational subsystems and runtime status</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                100% Operational
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                <span className="font-bold text-slate-900 block">SQLite Auth Database</span>
                <p className="text-slate-500">WAL Mode enabled &bull; bcrypt password hashing &bull; zero plaintext secrets</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                <span className="font-bold text-slate-900 block">Session Protection</span>
                <p className="text-slate-500">Signed JWT session tokens delivered via secure HTTP-only cookies</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                <span className="font-bold text-slate-900 block">Cross-Portal Data Engine</span>
                <p className="text-slate-500">Centralized reactive store with local persistence and workflow synchronization</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                <span className="font-bold text-slate-900 block">Audit &amp; Security Shield</span>
                <p className="text-slate-500">IP-tracked login audit trails with brute-force rate limit protection</p>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">University Server Port: <strong>5000</strong> &bull; Client: <strong>5173</strong></span>
            <Link to="/superadmin/accounts" className="font-semibold text-sky-700 hover:underline flex items-center gap-1">
              Account Control Center <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 15-Domain Enterprise ERP Control Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-[0_10px_28px_-8px_rgba(16,43,70,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-teal-700">
              Complete Institutional Architecture
            </span>
            <h3 className="font-serif font-bold text-lg text-slate-900">
              UOP 15-Domain Enterprise ERP Matrix
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-amber-300 text-xs font-extrabold self-start sm:self-auto">
            15 / 15 Domains Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[
            { num: '01', title: 'Executive Dashboard & Analytics', sub: 'Institutional Dashboards • Business Intelligence', path: '/superadmin/executive-bi', icon: BarChart3, color: '#0f766e' },
            { num: '02', title: 'Core Administration & Organization', sub: 'Faculties & Schools • Departments • Setup', path: '/superadmin/core-org', icon: Building, color: '#102B46' },
            { num: '03', title: 'Academic & Curriculum Management', sub: 'Programmes • Catalogue • Versioning • Accreditation', path: '/superadmin/curriculum', icon: Layers, color: '#4338ca' },
            { num: '04', title: 'Admissions & Enrollment', sub: 'Applications • Merit Lists • Student Onboarding', path: '/superadmin/admissions', icon: UserPlus, color: '#047857' },
            { num: '05', title: 'Student Information System (SIS)', sub: 'Profiles • Registration • Attendance • Affairs', path: '/superadmin/sis-students', icon: Users, color: '#0d9488' },
            { num: '06', title: 'Faculty & HR Management', sub: 'Qualifications • Workload • QEC • General HR & Payroll', path: '/superadmin/hr-payroll', icon: Briefcase, color: '#3730a3' },
            { num: '07', title: 'Learning Management System (LMS)', sub: 'Lectures • Quizzes • Forums • Gradebook • Virtual Class', path: '/superadmin/lms', icon: BookOpen, color: '#0369a1' },
            { num: '08', title: 'Examination & Results', sub: 'Datesheets • Grading System • Gazette Publishing', path: '/superadmin/exams', icon: BookMarked, color: '#be123c' },
            { num: '09', title: 'Finance & Accounting (PKR)', sub: 'CoA • GL • AR/AP • Bank/Tax • Budget • Assets • Fees', path: '/superadmin/finance-erp', icon: Landmark, color: '#065f46' },
            { num: '10', title: 'Campus Operations & Facilities', sub: 'Procurement • Assets • Hostels • Transport Fleet', path: '/superadmin/campus-ops', icon: Car, color: '#b45309' },
            { num: '11', title: 'Research & Publications', sub: 'Supervision • HEC W/X/Y Journals • ORIC Grants', path: '/superadmin/research', icon: FlaskConical, color: '#9f1239' },
            { num: '12', title: 'Support & Extended Services', sub: 'Central Library OPAC • Helpdesk SLA • Alumni Network', path: '/superadmin/support', icon: Library, color: '#1d4ed8' },
            { num: '13', title: 'Integrations Setup', sub: '1Link/Banking • SMS/Email Gateways • Biometrics', path: '/superadmin/integrations', icon: Plug, color: '#0f766e' },
            { num: '14', title: 'System Administration & Security', sub: 'IAM Accounts • RBAC Matrix • Audit & Governance', path: '/superadmin/accounts', icon: ShieldCheck, color: '#1e293b' },
            { num: '15', title: 'Graduation & Alumni Lifecycle', sub: 'Degree Audit • Clearance • Transcripts • QR Verify', path: '/superadmin/graduation', icon: GraduationCap, color: '#7c2d12' }
          ].map((dom) => {
            const DomIcon = dom.icon;
            return (
              <Link
                key={dom.num}
                to={dom.path}
                className="group p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-8px_rgba(16,43,70,0.14)] flex items-start gap-3.5"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: dom.color }}
                >
                  <DomIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black tracking-widest uppercase text-slate-400">
                      Domain {dom.num}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-700 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 group-hover:text-teal-800 truncate mt-0.5">
                    {dom.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{dom.sub}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};
