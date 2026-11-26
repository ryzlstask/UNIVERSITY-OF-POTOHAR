import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import { Award, Users, BookOpen, Activity, CheckSquare, Clock, ArrowRight, Building } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const HodDashboard: React.FC = () => {
  const { user } = useAuth();
  const { faculty, students, courses, assessmentMarks, attendanceRecords } = useUniversityData();

  // Dynamically scope to logged-in HOD's concerned department!
  const dept = user?.department || 'Computer Science';
  const deptFaculty = faculty.filter(f => f.department === dept);
  const deptStudents = students.filter(s => s.department === dept);
  const deptCourses = courses.filter(c => c.department === dept);

  // Pending result approvals for this department's courses
  const deptCourseCodes = deptCourses.map(c => c.code);
  const pendingApprovals = assessmentMarks.filter(
    m => m.status === 'submitted' && (deptCourseCodes.length === 0 || deptCourseCodes.includes(m.courseCode))
  );

  // Attendance by Course in Department
  const attendanceAnalyticsData = deptCourses.map(c => {
    const records = attendanceRecords.filter(r => r.courseCode === c.code);
    const present = records.filter(r => r.status === 'present').length;
    const pct = records.length > 0 ? Math.round((present / records.length) * 100) : 91;
    return {
      course: c.code,
      attendance: pct
    };
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#4a0404] via-[#701a1e] to-[#881337] text-white p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#DDAD65]">
              Office of the Head of Department &bull; {dept}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              {user?.name || 'Head of Department'}, HOD
            </h1>
            <p className="text-xs sm:text-sm text-rose-100 font-light">
              Department of {dept} &bull; Identifier: <span className="font-mono font-bold text-white">{user?.identifier || 'UOP-HOD-001'}</span> &bull; Executive Academic Moderation
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/hod/result-approvals"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#C8A66A] hover:bg-[#d9be8b] text-slate-900 transition-all shadow-sm"
            >
              Result Approvals ({pendingApprovals.length})
            </Link>
            <Link
              to="/hod/attendance-analytics"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all backdrop-blur"
            >
              Attendance Analytics
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Department Students"
          value={deptStudents.length}
          subtitle="Enrolled in BSCS &amp; MSCS"
          icon={Users}
          accentColor="#881337"
        />
        <StatsCard
          title="Faculty Members"
          value={deptFaculty.length}
          subtitle="18 Sanctioned Posts"
          icon={Building}
          accentColor="#4a0404"
        />
        <StatsCard
          title="Active CS Courses"
          value={deptCourses.length}
          subtitle="Curriculum Modules Active"
          icon={BookOpen}
          accentColor="#C8A66A"
        />
        <StatsCard
          title="Pending Results"
          value={pendingApprovals.length}
          subtitle="Faculty Marks Awaiting Approval"
          icon={Award}
          accentColor={pendingApprovals.length > 0 ? '#b91c1c' : '#047857'}
          badge={pendingApprovals.length > 0 ? 'Workflow 3' : 'Endorsed'}
        />
      </div>

      {/* Attendance Analytics & Pending Endorsements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Departmental Attendance Analytics (%)</h3>
              <p className="text-xs text-slate-500">Average lecture presence across Computer Science courses</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
              Departmental Quality Check
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceAnalyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Attendance Average']}
                  contentStyle={{ backgroundColor: '#4a0404', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="attendance" fill="#881337" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Pending Actions Widget */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">Result Moderation Queue</h3>
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                {pendingApprovals.length} Pending
              </span>
            </div>

            <div className="space-y-3">
              {pendingApprovals.length > 0 ? (
                pendingApprovals.slice(0, 3).map(m => (
                  <div key={m.id} className="p-3 rounded-lg bg-rose-50/50 border border-rose-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-rose-900">{m.courseCode}</span>
                      <span className="text-xs font-extrabold text-slate-800">{m.totalScore}/100</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900">{m.studentName}</p>
                    <p className="text-[11px] text-slate-500">Submitted by {m.submittedBy}</p>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-slate-400 italic">
                  All submitted marks currently endorsed.
                </div>
              )}
            </div>
          </div>

          <Link
            to="/hod/result-approvals"
            className="w-full mt-4 py-2 text-center text-xs font-semibold text-rose-900 bg-rose-100 hover:bg-rose-200 rounded-lg transition-colors block"
          >
            Open Approval Console (Workflow 3)
          </Link>
        </div>
      </div>

      {/* Concerned Department Enrolled Students Roster */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display font-bold text-base text-[#1E2E47]">
              Students in {dept} ({deptStudents.length})
            </h3>
            <p className="text-xs text-slate-500">Live roster scoped specifically to your concerned department</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#1E2E47] text-[#DDAD65] font-bold text-[11px]">
            {dept}
          </span>
        </div>
        {deptStudents.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No students enrolled under {dept} yet. Provision students in Super Admin or Registrar Admissions.
          </p>
        ) : (
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2 px-3">Roll No</th>
                <th className="py-2 px-3">Student Name</th>
                <th className="py-2 px-3">Degree Programme</th>
                <th className="py-2 px-3 text-center">Semester</th>
                <th className="py-2 px-3 text-center">CGPA</th>
                <th className="py-2 px-3 text-center">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {deptStudents.map(s => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-mono font-bold text-[#13408B]">{s.rollNo}</td>
                  <td className="py-2 px-3 font-bold text-slate-900">{s.name}</td>
                  <td className="py-2 px-3">{s.program}</td>
                  <td className="py-2 px-3 text-center">Sem {s.currentSemester}</td>
                  <td className="py-2 px-3 text-center font-mono font-bold">{s.cgpa.toFixed(2)}</td>
                  <td className="py-2 px-3 text-center font-bold text-emerald-700">{s.attendancePercentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
