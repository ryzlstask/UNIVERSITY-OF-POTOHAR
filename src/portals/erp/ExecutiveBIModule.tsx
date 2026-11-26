import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { StatsCard } from '../../components/common/StatsCard';
import { useUniversityData } from '../../context/UniversityDataContext';
import { formatPKR, exportToCsv } from '../../utils/formatters';
import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  Users,
  DollarSign,
  GraduationCap,
  Award,
  Download,
  Building2,
  BookOpen
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const ExecutiveBIModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('institutional');
  const [selectedCampus, setSelectedCampus] = useState<'all' | 'main' | 'city'>('all');
  const { students, faculty, departments, courses, feeVouchers } = useUniversityData();

  const tabs: ErpTab[] = [
    { id: 'institutional', label: 'Institutional Dashboards', icon: BarChart3 },
    { id: 'bi', label: 'Business Intelligence (BI)', icon: TrendingUp, badge: 'LIVE' }
  ];

  const totalCollectedPKR = feeVouchers
    .filter(v => v.status === 'paid')
    .reduce((acc, v) => acc + v.totalAmount, 0);

  const enrollmentTrend = [
    { year: '2022', undergraduates: 1850, postgraduates: 420, retention: 91 },
    { year: '2023', undergraduates: 2210, postgraduates: 510, retention: 92.5 },
    { year: '2024', undergraduates: 2640, postgraduates: 630, retention: 94.1 },
    { year: '2025', undergraduates: 2980, postgraduates: 720, retention: 95.4 },
    { year: '2026', undergraduates: 3260, postgraduates: 840, retention: 96.2 }
  ];

  const financialTrend = [
    { quarter: 'Q1 FY26', revenue: 68.5, expense: 49.2 },
    { quarter: 'Q2 FY26', revenue: 74.0, expense: 51.8 },
    { quarter: 'Q3 FY26', revenue: 82.4, expense: 54.0 },
    { quarter: 'Q4 FY26 (Proj)', revenue: 91.2, expense: 56.5 }
  ];

  const deptDistribution = [
    { name: 'Computer Science & SE', value: 1420, color: '#0f766e' },
    { name: 'Engineering', value: 890, color: '#1e40af' },
    { name: 'Management Sciences', value: 950, color: '#b45309' },
    { name: 'Basic & Applied Sci', value: 840, color: '#6d28d9' }
  ];

  const biMetrics = [
    { dept: 'Computer Science', enrollment: 1420, avgCgpa: 3.34, passRate: '94.8%', researchPapers: 48, revenueM: 'PKR 112.4M' },
    { dept: 'Software Engineering', enrollment: 860, avgCgpa: 3.41, passRate: '95.2%', researchPapers: 32, revenueM: 'PKR 74.2M' },
    { dept: 'Management Sciences', enrollment: 950, avgCgpa: 3.18, passRate: '92.1%', researchPapers: 21, revenueM: 'PKR 66.8M' },
    { dept: 'Electrical Engineering', enrollment: 510, avgCgpa: 3.09, passRate: '89.7%', researchPapers: 27, revenueM: 'PKR 48.0M' },
    { dept: 'Mathematics & Physics', enrollment: 360, avgCgpa: 3.26, passRate: '91.5%', researchPapers: 19, revenueM: 'PKR 24.5M' }
  ];

  const multiplier = selectedCampus === 'all' ? 1 : selectedCampus === 'main' ? 0.72 : 0.28;

  return (
    <ErpModuleShell
      domainNumber="01"
      title="Executive Dashboard & Business Intelligence"
      subtitle="Chancellor & Executive Council institutional KPI telemetry, predictive enrollment analytics, and multi-campus BI matrix."
      icon={BarChart3}
      accentColor="#0f766e"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        <div className="flex items-center gap-2">
          <select
            value={selectedCampus}
            onChange={(e) => setSelectedCampus(e.target.value as 'all' | 'main' | 'city')}
            className="px-3 py-1.5 rounded-lg bg-white/15 border border-white/25 text-xs font-bold text-white focus:outline-none"
          >
            <option value="all" className="text-slate-900">All UOP Campuses</option>
            <option value="main" className="text-slate-900">Main Campus (Potohar)</option>
            <option value="city" className="text-slate-900">City Executive Campus</option>
          </select>
          <button
            type="button"
            onClick={() => exportToCsv('UOP_Executive_BI_Report', biMetrics)}
            className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 hover:bg-amber-300 shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export BI Dataset
          </button>
        </div>
      }
    >
      {activeTab === 'institutional' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Active Institutional Headcount"
              value={Math.round((4100 + students.length) * multiplier).toLocaleString()}
              subtitle="Across 3 Faculties & 10 Depts"
              icon={Users}
              accentColor="#0f766e"
              trend={{ value: '+11.4% YoY', isPositive: true }}
            />
            <StatsCard
              title="Faculty & Academic Staff"
              value={Math.round((245 + faculty.length) * multiplier).toString()}
              subtitle={`${departments.length} Active Departments`}
              icon={Building2}
              accentColor="#1e40af"
              trend={{ value: '68% PhD Qualified', isPositive: true }}
            />
            <StatsCard
              title="Collected Tuition (YTD)"
              value={formatPKR(Math.round((198500000 + totalCollectedPKR) * multiplier))}
              subtitle="93.4% Collection Efficiency"
              icon={DollarSign}
              accentColor="#047857"
              trend={{ value: '+14.2% vs Budget', isPositive: true }}
            />
            <StatsCard
              title="Active Courses & Offerings"
              value={Math.round((142 + courses.length) * multiplier).toString()}
              subtitle="96.2% Student Retention Rate"
              icon={BookOpen}
              accentColor="#b45309"
              trend={{ value: 'OBE Accredited', isPositive: true }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif font-bold text-base text-slate-900">5-Year Enrollment &amp; Retention Trajectory</h3>
                  <p className="text-xs text-slate-500">Undergraduate vs Postgraduate intake across UOP faculties</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                  CAGR: +14.8%
                </span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={enrollmentTrend}>
                    <defs>
                      <linearGradient id="ugGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="pgGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1e40af" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#1e40af" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="undergraduates" name="Undergraduate" stroke="#0f766e" strokeWidth={2.5} fill="url(#ugGrad)" />
                    <Area type="monotone" dataKey="postgraduates" name="Postgraduate (MS/PhD)" stroke="#1e40af" strokeWidth={2.5} fill="url(#pgGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-serif font-bold text-base text-slate-900 mb-1">Student Share by Discipline</h3>
              <p className="text-xs text-slate-500 mb-3">Active degree enrollment split</p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={deptDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={84} paddingAngle={4}>
                      {deptDistribution.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {deptDistribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-700 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono font-bold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bi' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900">Quarterly Revenue vs Operating Expenditure (PKR Millions)</h3>
                <p className="text-xs text-slate-500">Executive fiscal sustainability &amp; surplus forecast</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Net Operating Margin: +28.4%
              </span>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="quarter" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" name="Total Revenue (M PKR)" fill="#059669" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Operating Expense (M PKR)" fill="#1e3a5f" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" /> Cross-Department Business Intelligence Matrix
            </h3>
            <table className="w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Academic Department</th>
                  <th className="py-3 px-4 text-center">Enrollment</th>
                  <th className="py-3 px-4 text-center">Mean CGPA</th>
                  <th className="py-3 px-4 text-center">Course Pass Rate</th>
                  <th className="py-3 px-4 text-center">HEC Publications</th>
                  <th className="py-3 px-4 text-right">Tuition Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {biMetrics.map((m) => (
                  <tr key={m.dept} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">{m.dept}</td>
                    <td className="py-3 px-4 text-center font-mono">{m.enrollment}</td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-teal-700">{m.avgCgpa}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold">{m.passRate}</span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono">{m.researchPapers}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{m.revenueM}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ErpModuleShell>
  );
};
