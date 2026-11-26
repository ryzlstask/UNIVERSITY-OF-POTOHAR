import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { triggerPrint } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import { Printer, Calendar, Award } from 'lucide-react';

interface ExamResultRow {
  sr: number;
  courseName: string;
  teacher: string;
  mid: number;
  sessional: number;
  final: number;
  total: number;
}

export const StudentResults: React.FC = () => {
  const { user } = useAuth();
  const { getComputedTranscript, students } = useUniversityData();

  const roll = user?.identifier || 'S24-0151';
  const studentRecord = students.find(s => s.rollNo === roll) || students[0];
  const transcript = getComputedTranscript(roll);

  const [selectedSemester, setSelectedSemester] = useState<string>('6th');

  // Exact course marks table matching Image 4
  const semester6thResults: ExamResultRow[] = [
    { sr: 1, courseName: 'Database system', teacher: 'Rabia Khan', mid: 0, sessional: 0, final: 0, total: 0 },
    { sr: 2, courseName: 'Theory of Automata', teacher: 'Hamza Gul Shad', mid: 2, sessional: 0, final: 0, total: 2 },
    { sr: 3, courseName: 'Global Software Development', teacher: 'Dr. Gullelala Jadoon', mid: 0, sessional: 0, final: 0, total: 0 },
    { sr: 4, courseName: 'Software Requirement Engineering', teacher: 'Sonia Rafaqat', mid: 0, sessional: 0, final: 0, total: 0 },
    { sr: 5, courseName: 'Mobile Application Development', teacher: 'Farah Shaheen', mid: 0, sessional: 0, final: 0, total: 0 },
    { sr: 6, courseName: 'Software Design and architecture', teacher: 'Muhammad Waris', mid: 0, sessional: 0, final: 0, total: 0 },
    { sr: 7, courseName: 'Artificial Intelligence', teacher: 'Saif Ullah Khan', mid: 21, sessional: 0, final: 0, total: 21 },
  ];

  const semester5thResults: ExamResultRow[] = [
    { sr: 1, courseName: 'Data Structures & Algorithms', teacher: 'Dr. Ayesha Tariq', mid: 28, sessional: 28, final: 36, total: 92 },
    { sr: 2, courseName: 'Database Management Systems', teacher: 'Dr. Kamran Malik', mid: 26, sessional: 26, final: 34, total: 86 },
    { sr: 3, courseName: 'Computer Networks', teacher: 'Engr. Saqib Javed', mid: 24, sessional: 25, final: 33, total: 82 },
    { sr: 4, courseName: 'Numerical Computing', teacher: 'Dr. Farhana Siddiqui', mid: 25, sessional: 24, final: 35, total: 84 },
    { sr: 5, courseName: 'Technical & Business Writing', teacher: 'Dr. Rukhsana Kausar', mid: 27, sessional: 28, final: 37, total: 92 },
  ];

  const semester4thResults: ExamResultRow[] = [
    { sr: 1, courseName: 'Operating Systems', teacher: 'Dr. Saif Ullah Khan', mid: 27, sessional: 27, final: 35, total: 89 },
    { sr: 2, courseName: 'Design & Analysis of Algorithms', teacher: 'Dr. Ayesha Tariq', mid: 26, sessional: 28, final: 36, total: 90 },
    { sr: 3, courseName: 'Software Engineering Fundamentals', teacher: 'Muhammad Waris', mid: 25, sessional: 25, final: 34, total: 84 },
    { sr: 4, courseName: 'Linear Algebra & Differential Equations', teacher: 'Dr. Farhana Siddiqui', mid: 24, sessional: 26, final: 33, total: 83 },
    { sr: 5, courseName: 'Islamic & Pakistan Studies', teacher: 'Dr. Rukhsana Kausar', mid: 28, sessional: 27, final: 36, total: 91 },
  ];

  const currentDisplayResults =
    selectedSemester === '6th'
      ? semester6thResults
      : selectedSemester === '4th'
      ? semester4thResults
      : semester5thResults;

  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <PrintHeader
        documentTitle="University of Potohar — Official Semester Examination Result Gazette"
        referenceNo={`UOP/RES/${user?.identifier || 'S24-0151'}`}
        department="Office of the Controller of Examinations"
      />

      {/* Main Examination Result Card matching Image 4 */}
      <div className="rounded-xl border border-slate-300/80 bg-white shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.03)] overflow-hidden transition-all">
        {/* Forest Green to Navy 3D Gradient Header Bar */}
        <div
          className="py-3 px-4 sm:px-5 text-white font-bold text-sm tracking-wide flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-wide drop-shadow-xs">Semester - {selectedSemester}</span>
          </div>

          {/* Quick Semester Switcher & Print */}
          <div className="flex items-center gap-2 no-print">
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="bg-white/10 text-white font-bold text-xs border border-white/20 rounded px-2 py-1 focus:outline-none focus:bg-teal-900"
            >
              <option value="6th" className="text-slate-900">Semester - 6th (Spring 2026)</option>
              <option value="5th" className="text-slate-900">Semester - 5th (Fall 2025)</option>
              <option value="4th" className="text-slate-900">Semester - 4th (Spring 2025)</option>
            </select>

            <button
              onClick={triggerPrint}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-white/20 hover:bg-white/30 text-white flex items-center gap-1 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
          </div>
        </div>

        {/* Results Table matching Image 4 exact columns & layout */}
        <div className="overflow-x-auto p-4 sm:p-5">
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50/90 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 border-r border-slate-200 w-12 text-center">Sr#</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Course Name</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Teacher</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center w-16">Mid</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center w-20">Sessional</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center w-16">Final</th>
                <th className="py-2.5 px-3 text-center w-16">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {currentDisplayResults.map((row) => (
                <tr key={row.sr} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-2.5 px-3 border-r border-slate-200 text-center font-medium">{row.sr}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 font-medium text-slate-900">{row.courseName}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-slate-700">{row.teacher}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono">{row.mid}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono">{row.sessional}</td>
                  <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono">{row.final}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Academic Standings Box (Synced with Auto Transcript Engine) */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2">
            <span>
              Student: <strong>{user?.name || 'Talha khan'}</strong> &bull; Roll No: <strong className="font-mono text-teal-800">{roll}</strong>
            </span>
            <span>
              Auto-Calculated CGPA: <strong className="text-slate-900 font-bold">{transcript.semesters.length > 0 ? transcript.cumulativeCgpa.toFixed(2) : (studentRecord?.cgpa || 3.74).toFixed(2)} / 4.00</strong> &bull; Standing: <strong className="text-emerald-700">{transcript.standing}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Auto-Calculated Official Transcript Breakdown */}
      {transcript.semesters.length > 0 && (
        <div className="rounded-xl border border-slate-300/80 bg-white shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08)] overflow-hidden">
          <div
            className="py-3 px-4 sm:px-5 text-white font-bold text-sm tracking-wide flex items-center justify-between"
            style={{ background: 'linear-gradient(90deg, #102B46 0%, #1E2E47 100%)' }}
          >
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-300" />
              Official Auto-Calculated Transcript &amp; Improvement Summary
            </span>
            <span className="text-xs font-mono bg-white/15 px-2.5 py-0.5 rounded">
              Earned Credits: {transcript.totalCreditsEarned} &bull; QP: {transcript.totalQualityPoints.toFixed(2)}
            </span>
          </div>
          <div className="p-4 sm:p-5 space-y-4">
            {transcript.semesters.map(sem => (
              <div key={sem.semester} className="rounded-lg border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-3 py-2 flex items-center justify-between text-xs font-bold border-b border-slate-200">
                  <span>Semester {sem.semester}</span>
                  <span className="font-mono text-teal-800">SGPA: {sem.sgpa.toFixed(2)} ({sem.semesterCredits} Cr)</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-white text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="py-2 px-3">Code</th>
                        <th className="py-2 px-3">Course Title</th>
                        <th className="py-2 px-3 text-center">Credits</th>
                        <th className="py-2 px-3 text-center">Marks</th>
                        <th className="py-2 px-3 text-center">Grade</th>
                        <th className="py-2 px-3 text-center">GPA</th>
                        <th className="py-2 px-3">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sem.courses.map(c => (
                        <tr key={c.id} className={c.isReplacedByImprovement ? 'bg-amber-50/40 text-slate-400 line-through' : ''}>
                          <td className="py-2 px-3 font-mono font-bold text-teal-800">{c.courseCode}</td>
                          <td className="py-2 px-3 font-medium text-slate-900">{c.courseTitle}</td>
                          <td className="py-2 px-3 text-center font-mono">{c.creditHours}</td>
                          <td className="py-2 px-3 text-center font-mono">{c.totalScore}/100</td>
                          <td className="py-2 px-3 text-center font-bold">{c.letterGrade}</td>
                          <td className="py-2 px-3 text-center font-mono">{c.gpaPoint.toFixed(2)}</td>
                          <td className="py-2 px-3 no-underline">
                            {c.isReplacedByImprovement ? (
                              <span className="text-[10px] font-bold text-amber-700">Replaced by Improvement</span>
                            ) : c.isImprovement ? (
                              <span className="text-[10px] font-bold text-emerald-700">Improved ★</span>
                            ) : (
                              <span className="text-[10px] text-slate-400">Regular</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
