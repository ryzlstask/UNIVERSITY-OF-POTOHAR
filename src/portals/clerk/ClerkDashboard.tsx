import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import {
  Users,
  RotateCcw,
  Calculator,
  BookMarked,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const ClerkDashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    students,
    courses,
    courseEnrollmentRequests,
    examSchedule,
    onlineExams,
    getComputedTranscript
  } = useUniversityData();

  const dept = user?.department || 'Computer Science';
  const deptStudents = students.filter(s => s.department === dept || dept.includes('General'));
  const activeStudentsList = deptStudents.length > 0 ? deptStudents : students;

  const deptRequests = courseEnrollmentRequests.filter(
    r => r.department === dept || activeStudentsList.some(s => s.rollNo === r.studentRollNo)
  );
  const pendingRequests = deptRequests.filter(r => r.status === 'Pending Clerk Approval');
  const improvementCount = deptRequests.filter(r => r.enrollmentType === 'Improvement' || r.enrollmentType === 'Repeat').length;

  const chartData = [
    { name: 'Regular', count: courses.filter(c => c.department === dept).length * 18 || 42 },
    { name: 'Improvement', count: improvementCount + 8 },
    { name: 'Repeat', count: 6 },
    { name: 'Summer', count: 11 },
    { name: 'Deficiency', count: 4 }
  ];

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* 3D Royal Amber & Midnight Navy Departmental Banner */}
      <div
        className="relative overflow-hidden rounded-2xl text-white p-6 sm:p-8 shadow-[0_20px_45px_-12px_rgba(69,26,3,0.45)] border border-amber-400/25"
        style={{
          background: 'linear-gradient(125deg, #102B46 0%, #3b1d0a 52%, #92400e 100%)'
        }}
      >
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-black uppercase tracking-widest">
                Department Clerk Office &bull; {dept}
              </span>
              <span className="text-[11px] text-amber-100/80 font-mono">
                ID: {user?.identifier || 'UOP-CLK-01'}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight drop-shadow-sm">
              Welcome, {user?.name || 'Department Academic Clerk'}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 max-w-2xl">
              Manage course enrollments &amp; grade improvements, auto-calculate student GPAs &amp; transcripts, and coordinate {dept} examination schedules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/clerk/teacher-allocation"
              className="px-4 py-2.5 rounded-xl bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <BookMarked className="w-4 h-4" /> Assign Course to Teacher
            </Link>
            <Link
              to="/clerk/improvements"
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Add Course / Improvement
            </Link>
            <Link
              to="/clerk/transcripts"
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs backdrop-blur transition-all flex items-center gap-1.5"
            >
              <Calculator className="w-4 h-4" /> Auto Transcript Engine
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Department Students"
          value={activeStudentsList.length}
          subtitle={`Enrolled in ${dept}`}
          icon={Users}
          accentColor="#b45309"
        />
        <StatsCard
          title="Pending Course Requests"
          value={pendingRequests.length}
          subtitle="Improvement / Repeat / Regular"
          icon={Clock}
          accentColor={pendingRequests.length > 0 ? '#dc2626' : '#059669'}
          badge={pendingRequests.length > 0 ? 'Action Needed' : 'Cleared'}
        />
        <StatsCard
          title="Auto Transcripts Synced"
          value={activeStudentsList.length}
          subtitle="HEC Credit-Weighted CGPA Engine"
          icon={Calculator}
          accentColor="#0f766e"
          trend={{ value: 'Real-Time Active', isPositive: true }}
        />
        <StatsCard
          title="Exam Sessions & Quizzes"
          value={examSchedule.length + onlineExams.length}
          subtitle="Datesheets & Online CBT"
          icon={BookMarked}
          accentColor="#1e40af"
        />
      </div>

      {/* Interactive Analytics + Quick Student Transcript Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">
                Course Registrations &amp; Improvement Distribution ({dept})
              </h3>
              <p className="text-xs text-slate-500">Breakdown by enrollment category handled by Department Clerk</p>
            </div>
            <Link to="/clerk/improvements" className="text-xs font-bold text-amber-800 hover:underline flex items-center gap-1">
              Manage Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#102B46', color: '#fff', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#b45309" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Departmental Student CGPA Live Leaderboard */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <h3 className="font-serif font-bold text-base text-slate-900">Live Department Transcripts</h3>
              <Award className="w-5 h-5 text-amber-600" />
            </div>
            <div className="space-y-2.5 text-xs">
              {activeStudentsList.slice(0, 5).map(stu => {
                const tr = getComputedTranscript(stu.rollNo);
                const liveCgpa = tr.semesters.length > 0 ? tr.cumulativeCgpa.toFixed(2) : stu.cgpa.toFixed(2);
                return (
                  <div key={stu.id} className="p-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between">
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900 block truncate">{stu.name}</span>
                      <span className="font-mono text-[11px] text-amber-800 font-semibold">{stu.rollNo}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono font-black text-sm text-teal-800 block">{liveCgpa}</span>
                      <span className="text-[10px] text-slate-500">CGPA</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to="/clerk/transcripts"
            className="mt-4 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-400" /> Open Auto Transcript Calculator
          </Link>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/clerk/improvements"
          className="group p-5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <RotateCcw className="w-6 h-6 text-amber-700" />
            <CheckCircle2 className="w-4 h-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <h4 className="font-serif font-bold text-sm text-slate-900">Course &amp; Improvement Additions</h4>
          <p className="text-xs text-slate-600 mt-1">
            Enroll students into Improvement, Repeat, Summer, or Deficiency courses and process pending requests.
          </p>
        </Link>

        <Link
          to="/clerk/transcripts"
          className="group p-5 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <Calculator className="w-6 h-6 text-teal-700" />
            <CheckCircle2 className="w-4 h-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <h4 className="font-serif font-bold text-sm text-slate-900">Automatic Transcript Generator</h4>
          <p className="text-xs text-slate-600 mt-1">
            Compute Semester GPA, Cumulative CGPA, Quality Points &amp; automatic Improvement grade replacements.
          </p>
        </Link>

        <Link
          to="/clerk/exams"
          className="group p-5 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <BookMarked className="w-6 h-6 text-indigo-700" />
            <CheckCircle2 className="w-4 h-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <h4 className="font-serif font-bold text-sm text-slate-900">Department Examination Office</h4>
          <p className="text-xs text-slate-600 mt-1">
            Manage datesheets, room/seat allocations, student admit card eligibility, and exam gazettes.
          </p>
        </Link>
      </div>
    </div>
  );
};
