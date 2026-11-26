import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';

export const StudentSemesters: React.FC = () => {
  const { user } = useAuth();
  const { students, getComputedTranscript } = useUniversityData();

  const roll = user?.identifier || 'S24-0151';
  const studentRec = students.find(s => s.rollNo === roll) || students[0];
  const transcript = getComputedTranscript(roll);

  const liveCgpa = transcript.semesters.length > 0 ? transcript.cumulativeCgpa : (studentRec?.cgpa || 3.74);

  const semesters = [
    { sem: '6th', term: 'Spring 2026', coursesCount: 7, credits: 21, status: 'Active Registered', cgpa: liveCgpa },
    { sem: '5th', term: 'Fall 2025', coursesCount: 5, credits: 17, status: 'Completed', cgpa: 3.74 },
    { sem: '4th', term: 'Spring 2025', coursesCount: 6, credits: 19, status: 'Completed', cgpa: 3.80 },
    { sem: '3rd', term: 'Fall 2024', coursesCount: 5, credits: 16, status: 'Completed', cgpa: 3.72 },
    { sem: '2nd', term: 'Spring 2024', coursesCount: 6, credits: 18, status: 'Completed', cgpa: 3.68 },
    { sem: '1st', term: 'Fall 2023', coursesCount: 5, credits: 15, status: 'Completed', cgpa: 3.55 },
  ];

  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <div className="rounded-sm border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div
          className="py-2.5 px-4 text-white font-bold text-sm tracking-wide flex items-center justify-between"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span>Semester Academic Progression &amp; History</span>
          <span className="text-xs font-mono text-[#DDAD65]">Cumulative CGPA: {liveCgpa.toFixed(2)}</span>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 border-r border-slate-200">Semester</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Academic Term</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Registered Courses</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Credits</th>
                <th className="py-2.5 px-3 border-r border-slate-200">GPA</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {semesters.map(s => (
                <tr key={s.sem} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 border-r border-slate-200 font-bold text-[#1E2E47]">Semester {s.sem}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200">{s.term}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200">{s.coursesCount} Courses</td>
                  <td className="py-2.5 px-3 border-r border-slate-200">{s.credits} Cr.</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-mono font-bold">{s.cgpa.toFixed(2)}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      s.status.includes('Active') ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <Link
                      to="/student/results"
                      className="text-[#13408B] font-bold hover:underline"
                    >
                      View Results
                    </Link>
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
