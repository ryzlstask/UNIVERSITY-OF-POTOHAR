import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export const HodWorkload: React.FC = () => {
  const { user } = useAuth();
  const { faculty, courses } = useUniversityData();

  const dept = user?.department || 'Computer Science';
  const deptFaculty = faculty.filter(f => f.department === dept);
  const deptCourses = courses.filter(c => c.department === dept);

  const workloadChartData = deptFaculty.map(f => ({
    name: f.name.split(' ')[1] || f.name,
    fullName: f.name,
    contactHours: f.coursesAssigned.length * 4
  }));

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Department Faculty Workload Matrix</h1>
        <p className="text-xs text-slate-500 mt-0.5">HEC contact hours monitoring, course allocations, and teaching quotas.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Weekly Contact Hours by Faculty</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workloadChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any, name: any, item: any) => [`${val} Hours / Week`, item.payload.fullName]}
                  contentStyle={{ backgroundColor: '#4a0404', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="contactHours" fill="#881337" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">Course Allocation Overview</h3>
          <div className="space-y-3">
            {(deptCourses.length > 0 ? deptCourses : courses).slice(0, 6).map(c => (
              <div key={c.id} className="p-3 rounded-lg border border-slate-100 hover:bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-rose-900 bg-rose-50 px-2 py-0.5 rounded">
                    {c.code}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 mt-1">{c.title}</h4>
                  <p className="text-[11px] text-slate-500">Instructor: {c.instructorName}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-xs text-slate-800">{c.creditHours} Credits</span>
                  <span className="block text-[10px] text-slate-400">{c.enrolledStudents} Enrolled</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
