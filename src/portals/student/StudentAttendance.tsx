import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { AttendanceRecord } from '../../types';
import { formatDate } from '../../utils/formatters';
import { CheckSquare, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export const StudentAttendance: React.FC = () => {
  const { user } = useAuth();
  const { attendanceRecords, courses, students } = useUniversityData();

  const currentStudent = students.find(s => s.rollNo === user?.identifier || s.email === user?.email) || students[0];
  const [selectedCourse, setSelectedCourse] = useState<string>('all');

  // Filter records for this student
  const studentRecords = attendanceRecords.filter(r => r.studentRollNo === currentStudent?.rollNo);
  const filteredRecords = selectedCourse === 'all'
    ? studentRecords
    : studentRecords.filter(r => r.courseCode === selectedCourse);

  // Compute breakdown per course
  const studentCourses = courses.slice(0, 5);
  const courseBreakdowns = studentCourses.map(course => {
    const records = studentRecords.filter(r => r.courseCode === course.code);
    const presents = records.filter(r => r.status === 'present').length;
    const absents = records.filter(r => r.status === 'absent').length;
    const leaves = records.filter(r => r.status === 'leave').length;
    const total = records.length;
    const pct = total > 0 ? Math.round((presents / total) * 100 * 10) / 10 : 90;

    return {
      course,
      presents,
      absents,
      leaves,
      total,
      percentage: pct
    };
  });

  const columns: Column<AttendanceRecord>[] = [
    {
      key: 'date',
      header: 'Lecture Date',
      sortable: true,
      render: (r) => <span className="font-semibold text-slate-800">{formatDate(r.date)}</span>
    },
    {
      key: 'courseCode',
      header: 'Course',
      sortable: true,
      render: (r) => (
        <span className="font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
          {r.courseCode}
        </span>
      )
    },
    {
      key: 'courseTitle',
      header: 'Course Title',
      render: (r) => <span className="text-slate-800 font-medium">{r.courseTitle}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => {
        if (r.status === 'present') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Present
            </span>
          );
        }
        if (r.status === 'leave') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              Approved Leave
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
            <XCircle className="w-3.5 h-3.5" /> Absent
          </span>
        );
      }
    },
    {
      key: 'markedBy',
      header: 'Marked By Faculty',
      render: (r) => <span className="text-slate-600">{r.markedBy}</span>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Attendance Log &amp; Compliance</h1>
          <p className="text-xs text-slate-500 mt-0.5">Real-time attendance tracked by course professors. Minimum 75% required for examination entry.</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none"
          >
            <option value="all">All Courses</option>
            {studentCourses.map(c => (
              <option key={c.id} value={c.code}>{c.code} - {c.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {courseBreakdowns.map(({ course, presents, absents, leaves, total, percentage }) => {
          const isAtRisk = percentage < 75;
          return (
            <div key={course.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
                  {course.code}
                </span>
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                  isAtRisk ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {percentage}%
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{course.title}</h4>
                <p className="text-[11px] text-slate-500">{course.instructorName}</p>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isAtRisk ? 'bg-rose-600' : 'bg-teal-600'
                  }`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>Present: <strong className="text-emerald-700">{presents}</strong></span>
                <span>Absent: <strong className="text-rose-600">{absents}</strong></span>
                <span>Leave: <strong className="text-amber-600">{leaves}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Attendance Records Table */}
      <DataTable
        title="Lecture-by-Lecture Verification Records"
        subtitle="Individual lecture mark stamps recorded by authorized instructors (Connected to Workflow 2)"
        data={filteredRecords}
        columns={columns}
        searchPlaceholder="Search lecture date or marked faculty..."
        searchKeys={['date', 'courseCode', 'courseTitle', 'markedBy']}
        exportFilename={`attendance_${currentStudent?.rollNo}`}
      />
    </div>
  );
};
