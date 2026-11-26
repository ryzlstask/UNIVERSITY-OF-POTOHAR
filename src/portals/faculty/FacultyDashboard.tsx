import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import { formatDate } from '../../utils/formatters';
import {
  BookOpen,
  Users,
  CheckSquare,
  Award,
  Calendar,
  Clock,
  ArrowRight,
  ClipboardList,
  AlertCircle
} from 'lucide-react';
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

export const FacultyDashboard: React.FC = () => {
  const { user } = useAuth();
  const { courses, students, assessmentMarks, timetable, assignments, examSchedule } = useUniversityData();

  // Dynamically match courses assigned to this faculty member (including Clerk-allocated courses!)
  const explicitlyAssigned = courses.filter(
    c => c.instructorId === user?.identifier || c.instructorName === user?.name
  );
  const deptFallback = courses.filter(c => c.department === (user?.department || 'Computer Science')).slice(0, 3);
  const myCourses = explicitlyAssigned.length > 0 ? explicitlyAssigned : deptFallback;
  const myCourseCodes = myCourses.map(c => c.code);

  // Total enrolled students across faculty courses
  const totalStudentsCount = myCourses.reduce((sum, c) => sum + c.enrolledStudents, 0);

  // Marks pending submission/review
  const facultyMarks = assessmentMarks.filter(m => myCourseCodes.includes(m.courseCode));
  const pendingHodApproval = facultyMarks.filter(m => m.status === 'submitted').length;

  // Today's classes mock
  const todayClasses = timetable.filter(t => t.day === 'Monday' || t.day === 'Tuesday').slice(0, 3);

  // Attendance overview chart data
  const attendanceData = myCourses.map(c => ({
    course: c.code,
    attendance: c.code === 'CS-201' ? 91 : c.code === 'CS-101' ? 88 : 94
  }));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#3730a3] text-white p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#DDAD65]">
              UOP Faculty Workspace &bull; Department of {user?.department || 'Computer Science'}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Faculty Member'}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 font-light">
              Faculty Portal &bull; ID: <span className="font-mono font-bold text-white">{user?.identifier || 'UOP-FAC-001'}</span> &bull; {myCourses.length} Active Lecture Section(s)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/faculty/online-exams"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-sm"
            >
              Online Exams &amp; MCQ Upload
            </Link>
            <Link
              to="/faculty/attendance"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-500/30 hover:bg-indigo-500/50 text-white border border-indigo-400/30 transition-all backdrop-blur"
            >
              Mark Today's Attendance
            </Link>
            <Link
              to="/faculty/marks-entry"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#C8A66A] hover:bg-[#d9be8b] text-slate-900 transition-all shadow-sm"
            >
              Submit Marks (OBE)
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Assigned Courses"
          value={myCourses.length}
          subtitle="11 Credit Hours / Week"
          icon={BookOpen}
          accentColor="#4f46e5"
        />
        <StatsCard
          title="Total Students"
          value={totalStudentsCount}
          subtitle="Enrolled Across 3 Sections"
          icon={Users}
          accentColor="#0284c7"
        />
        <StatsCard
          title="Today's Classes"
          value={todayClasses.length}
          subtitle="Next: 11:00 AM in Hall A"
          icon={Clock}
          accentColor="#047857"
        />
        <StatsCard
          title="Marks Status"
          value={pendingHodApproval > 0 ? `${pendingHodApproval} Pending` : 'Up to Date'}
          subtitle="Awaiting HOD Endorsement"
          icon={Award}
          accentColor={pendingHodApproval > 0 ? '#b91c1c' : '#4f46e5'}
          badge={pendingHodApproval > 0 ? 'Workflow 3' : 'Endorsed'}
        />
      </div>

      {/* Course Attendance Chart & Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Lecture Attendance Overview (%)</h3>
              <p className="text-xs text-slate-500">Average student presence across assigned lecture sections</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
              Spring 2026
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, 'Attendance Average']}
                  contentStyle={{ backgroundColor: '#1e1b4b', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="attendance" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Teaching Schedule */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">Today's Lectures</h3>
              <span className="text-xs font-semibold text-slate-500">Monday</span>
            </div>
            <div className="space-y-3">
              {todayClasses.map(slot => (
                <div key={slot.id} className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-indigo-900 text-xs">{slot.courseCode}</span>
                    <span className="text-[11px] font-bold text-indigo-700">{slot.time}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{slot.courseTitle}</h4>
                  <p className="text-[11px] text-slate-500">{slot.room} &bull; Section {slot.section}</p>
                </div>
              ))}
            </div>
          </div>

          <Link
            to="/faculty/timetable"
            className="w-full mt-4 py-2 text-center text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors block"
          >
            Full Weekly Timetable
          </Link>
        </div>
      </div>

      {/* Assigned Courses Cards */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900">Active Course Allocations</h3>
            <p className="text-xs text-slate-500">Assigned by Head of Department for Fall/Spring 2026</p>
          </div>
          <Link to="/faculty/courses" className="text-xs font-semibold text-indigo-700 hover:underline flex items-center gap-1">
            Course Management <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {myCourses.map(course => (
            <div key={course.id} className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition-colors bg-white space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded">
                    {course.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{course.creditHours} Credits</span>
                </div>
                <h4 className="font-serif text-sm font-bold text-slate-900 mt-2">{course.title}</h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{course.syllabusOverview}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">{course.enrolledStudents} Students</span>
                <div className="flex items-center gap-2">
                  <Link
                    to="/faculty/attendance"
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Attendance
                  </Link>
                  <span className="text-slate-300">&bull;</span>
                  <Link
                    to="/faculty/marks-entry"
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Marks
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
