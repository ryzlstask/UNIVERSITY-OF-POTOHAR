import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';

export const FacultyWorkload: React.FC = () => {
  const { user } = useAuth();
  const { courses } = useUniversityData();
  const assigned = courses.filter(c => c.instructorId === user?.identifier || c.instructorName === user?.name);
  const myCourses = assigned.length > 0 ? assigned : courses.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Teaching Workload Matrix</h1>
        <p className="text-xs text-slate-500 mt-0.5">Weekly contact hours, lab practical supervisions, and HEC faculty workload compliance.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Contact Hours</span>
          <p className="font-serif text-3xl font-extrabold text-slate-900 mt-1">11 Hrs / Wk</p>
          <span className="text-xs text-emerald-700 font-semibold">HEC Standard Met (9–12 Hrs)</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Enrolled Students</span>
          <p className="font-serif text-3xl font-extrabold text-slate-900 mt-1">165</p>
          <span className="text-xs text-slate-500 font-medium">Across 3 lecture sections</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Office Consultation Hours</span>
          <p className="font-serif text-3xl font-extrabold text-slate-900 mt-1">6 Hrs / Wk</p>
          <span className="text-xs text-indigo-700 font-medium">Tue &amp; Thu 14:00 - 17:00</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900">Section-Wise Allocation Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-[11px] uppercase font-bold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Course</th>
                <th className="p-3">Title</th>
                <th className="p-3">Credit Hours</th>
                <th className="p-3">Lecture Hours</th>
                <th className="p-3">Lab Hours</th>
                <th className="p-3">Enrolled</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myCourses.map(c => (
                <tr key={c.id}>
                  <td className="p-3 font-mono font-bold text-indigo-900">{c.code}</td>
                  <td className="p-3 font-bold text-slate-800">{c.title}</td>
                  <td className="p-3 font-semibold">{c.creditHours} Cr.</td>
                  <td className="p-3">3.0 Hrs</td>
                  <td className="p-3">{c.code.includes('201') ? '3.0 Hrs' : '0.0 Hrs'}</td>
                  <td className="p-3 font-bold">{c.enrolledStudents}</td>
                  <td className="p-3 text-emerald-700 font-semibold">Active Teaching</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
