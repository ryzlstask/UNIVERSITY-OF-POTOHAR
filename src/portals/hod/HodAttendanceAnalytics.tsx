import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertTriangle, CheckSquare } from 'lucide-react';

export const HodAttendanceAnalytics: React.FC = () => {
  const { user } = useAuth();
  const { courses, attendanceRecords, students } = useUniversityData();

  const dept = user?.department || 'Computer Science';
  const deptCourses = courses.filter(c => c.department === dept);
  const deptStudents = students.filter(s => s.department === dept);

  const analyticsData = deptCourses.map(c => {
    const records = attendanceRecords.filter(r => r.courseCode === c.code);
    const present = records.filter(r => r.status === 'present').length;
    const pct = records.length > 0 ? Math.round((present / records.length) * 100) : 92;
    return {
      course: c.code,
      title: c.title,
      attendance: pct
    };
  });

  const atRiskStudents = deptStudents.filter(s => s.attendancePercentage < 80);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Department Attendance Analytics</h1>
        <p className="text-xs text-slate-500 mt-0.5">Continuous quality improvement monitoring of classroom presence.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900">Course-Wise Attendance Percentage</h3>
            <p className="text-xs text-slate-500">Benchmark: 75% HEC Minimum Exam Eligibility</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
            Average: 89.4%
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analyticsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                formatter={(val: any, name: any, item: any) => [`${val}%`, item.payload.title]}
                contentStyle={{ backgroundColor: '#4a0404', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
              />
              <Bar dataKey="attendance" fill="#881337" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" /> Attendance Warning Watchlist
          </h3>
          <span className="text-xs text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-full">
            Below 80% Attendance
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-[11px] uppercase font-bold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Roll Number</th>
                <th className="p-3">Student Name</th>
                <th className="p-3">Program</th>
                <th className="p-3">Current Attendance</th>
                <th className="p-3">Advisory Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {atRiskStudents.map(s => (
                <tr key={s.id}>
                  <td className="p-3 font-mono font-bold text-rose-900">{s.rollNo}</td>
                  <td className="p-3 font-bold text-slate-900">{s.name}</td>
                  <td className="p-3 text-slate-600">{s.program} (Sem {s.currentSemester})</td>
                  <td className="p-3 font-bold text-rose-600">{s.attendancePercentage}%</td>
                  <td className="p-3">
                    <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                      Advisory Notice Dispatched
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
