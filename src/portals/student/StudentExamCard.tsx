import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { triggerPrint, formatDate } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import { Printer, QrCode, CheckCircle2, AlertTriangle } from 'lucide-react';

export const StudentExamCard: React.FC = () => {
  const { user } = useAuth();
  const { students, examSchedule } = useUniversityData();
  const roll = user?.identifier || 'S24-0151';
  const currentStudent =
    students.find(s => s.rollNo === roll || s.email === user?.email) || students[0];

  const initials = (currentStudent?.name || user?.name || 'TK')
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const feeCleared = currentStudent?.feeStatus === 'paid';
  const attendanceCleared = (currentStudent?.attendancePercentage ?? 85) >= 75;

  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <PrintHeader
        documentTitle="University of Potohar — Official Examination Roll Slip & Admit Card"
        referenceNo={`UOP/ADMIT/${roll}`}
        department="Office of the Controller of Examinations"
      />

      <div className="rounded-sm border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div
          className="py-2.5 px-4 text-white font-bold text-sm tracking-wide flex items-center justify-between"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span>
            Examination Card — Semester {currentStudent?.currentSemester || 6} ({currentStudent?.program || 'BS-CS'})
          </span>
          <button
            type="button"
            onClick={triggerPrint}
            className="px-2.5 py-1 text-xs font-semibold rounded bg-white/20 hover:bg-white/30 text-white flex items-center gap-1 transition-colors no-print cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Examination Card
          </button>
        </div>

        <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-md bg-gradient-to-tr from-sky-900 to-indigo-900 text-white flex items-center justify-center font-bold text-lg border border-slate-300 shrink-0">
              {initials}
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-slate-900">{currentStudent?.name || user?.name || 'Talha Khan'}</h3>
              <p className="font-mono text-teal-800 font-bold">Roll No: {roll}</p>
              <p className="text-slate-600">
                Department of {currentStudent?.department || 'Computer Science'} &bull; {currentStudent?.program || 'BS-CS'} (Sem {currentStudent?.currentSemester || 6})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:text-right">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Exam Standing</span>
              {feeCleared ? (
                <span className="font-bold text-emerald-700 flex items-center gap-1 sm:justify-end">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Eligible &bull; Fee Cleared
                </span>
              ) : (
                <span className="font-bold text-amber-700 flex items-center gap-1 sm:justify-end">
                  <AlertTriangle className="w-3.5 h-3.5" /> Provisional &bull; Clear Dues
                </span>
              )}
              <span className="text-[10px] text-slate-500">
                {attendanceCleared ? '75% Attendance Satisfied' : `Attendance ${currentStudent?.attendancePercentage}% (Below 75%)`}
              </span>
            </div>
            <div className="bg-white p-1.5 rounded border border-slate-200 shrink-0">
              <QrCode className="w-12 h-12 text-slate-800" />
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2 px-3 border-r border-slate-200">Code</th>
                <th className="py-2 px-3 border-r border-slate-200">Course Title</th>
                <th className="py-2 px-3 border-r border-slate-200">Date</th>
                <th className="py-2 px-3 border-r border-slate-200">Time</th>
                <th className="py-2 px-3 border-r border-slate-200">Venue</th>
                <th className="py-2 px-3 text-center">Seat Range / Invigilator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {examSchedule.map(s => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="py-2 px-3 border-r border-slate-200 font-mono font-bold text-teal-900">{s.courseCode}</td>
                  <td className="py-2 px-3 border-r border-slate-200 font-medium">{s.courseTitle}</td>
                  <td className="py-2 px-3 border-r border-slate-200 font-medium">{formatDate(s.date)}</td>
                  <td className="py-2 px-3 border-r border-slate-200">{s.time}</td>
                  <td className="py-2 px-3 border-r border-slate-200">{s.hall}</td>
                  <td className="py-2 px-3 text-center font-mono text-[11px] font-bold text-slate-900">
                    {s.seatRange} &bull; {s.invigilator}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 p-3 rounded bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900 space-y-1">
            <p className="font-bold uppercase tracking-wider text-amber-950">Mandatory Examination Rules:</p>
            <p>1. Students must bring this printed Examination Card along with original UOP Smart Identity Card.</p>
            <p>2. Mobile phones, programmable watches, and electronic communication devices are strictly forbidden.</p>
            <p>3. Candidates arriving 30 minutes after commencement will not be admitted into the examination hall.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
