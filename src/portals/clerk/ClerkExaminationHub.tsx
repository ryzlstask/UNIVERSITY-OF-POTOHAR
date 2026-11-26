import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { triggerPrint } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import {
  Calendar,
  BookMarked,
  Printer,
  Plus,
  CheckCircle2,
  AlertCircle,
  Award
} from 'lucide-react';

export const ClerkExaminationHub: React.FC = () => {
  const { user } = useAuth();
  const { students, courses, examSchedule, onlineExams, onlineExamSubmissions, addExamScheduleSlot } = useUniversityData();
  const { success } = useToast();

  const dept = user?.department || 'Computer Science';
  const [verifiedRollNos, setVerifiedRollNos] = useState<string[]>(['S24-0151', 'UOP-STU-2026-002']);

  const [newSlot, setNewSlot] = useState({
    courseCode: courses[0]?.code || 'CS-301',
    courseTitle: courses[0]?.title || 'Database Management Systems',
    examType: 'Midterm Spring 2026' as const,
    date: '2026-04-08',
    time: '09:00 AM - 11:00 AM',
    hall: 'Hall A (Main Block)',
    seatRange: 'S24-0100 to S24-0180',
    invigilator: 'Dr. Ayesha Tariq'
  });

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    addExamScheduleSlot(newSlot);
    success('Datesheet Updated', `${newSlot.courseCode} scheduled in ${newSlot.hall} on ${newSlot.date}.`);
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      <div
        className="rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print"
        style={{ background: 'linear-gradient(120deg, #102B46 0%, #881337 100%)' }}
      >
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
            Departmental Examination Cell &bull; {dept}
          </span>
          <h1 className="font-serif text-2xl font-extrabold mt-0.5">
            Examination Scheduling, Admit Cards &amp; Gazette
          </h1>
          <p className="text-xs text-rose-100 mt-1">
            Coordinate datesheets, verify 75% attendance / fee clearance for Examination Cards, and monitor Online CBT exams.
          </p>
        </div>

        <button
          type="button"
          onClick={triggerPrint}
          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" /> Print Datesheet &amp; Seating
        </button>
      </div>

      <PrintHeader
        documentTitle={`University of Potohar — Departmental Examination Datesheet & Roll Verification (${dept})`}
        referenceNo="UOP/EXAM-CELL/2026"
        department={`Office of the Department Clerk (${dept})`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Exam Slot Form */}
        <form onSubmit={handleAddSlot} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 no-print">
          <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-rose-700" /> Add Exam Venue &amp; Seating
          </h3>
          <select
            value={newSlot.courseCode}
            onChange={e => {
              const found = courses.find(c => c.code === e.target.value);
              setNewSlot({ ...newSlot, courseCode: e.target.value, courseTitle: found?.title || e.target.value });
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50"
          >
            {courses.map(c => (
              <option key={c.id} value={c.code}>{c.code} — {c.title}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={newSlot.date} onChange={e => setNewSlot({ ...newSlot, date: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono" />
            <input type="text" value={newSlot.time} onChange={e => setNewSlot({ ...newSlot, time: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
          </div>
          <input type="text" placeholder="Examination Hall" value={newSlot.hall} onChange={e => setNewSlot({ ...newSlot, hall: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
          <input type="text" placeholder="Roll No Range" value={newSlot.seatRange} onChange={e => setNewSlot({ ...newSlot, seatRange: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono" />
          <input type="text" placeholder="Invigilator" value={newSlot.invigilator} onChange={e => setNewSlot({ ...newSlot, invigilator: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-800 hover:bg-rose-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" /> Publish to Exam Datesheet
          </button>
        </form>

        {/* Master Datesheet Table */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-3">
            Master Departmental Datesheet &amp; Hall Plan ({examSchedule.length})
          </h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Venue</th>
                <th className="py-2.5 px-3">Seat Allocation</th>
                <th className="py-2.5 px-3">Invigilator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {examSchedule.map(ex => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3">
                    <span className="font-mono font-bold text-rose-900 block">{ex.courseCode}</span>
                    <span className="font-semibold text-slate-800">{ex.courseTitle}</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono">{ex.date}<span className="block text-[11px] text-slate-500">{ex.time}</span></td>
                  <td className="py-2.5 px-3">{ex.hall}</td>
                  <td className="py-2.5 px-3 font-mono font-bold">{ex.seatRange}</td>
                  <td className="py-2.5 px-3">{ex.invigilator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admit Card Clearance & Online Exam Results Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Examination Card Clearance Verification
          </h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2 px-3">Roll No</th>
                <th className="py-2 px-3">Name</th>
                <th className="py-2 px-3 text-center">Attendance</th>
                <th className="py-2 px-3 text-center">Fee</th>
                <th className="py-2 px-3 text-right">Admit Card</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {students.slice(0, 6).map(s => {
                const isVerified = verifiedRollNos.includes(s.rollNo);
                const eligible = s.attendancePercentage >= 75 && s.feeStatus === 'paid';
                return (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono font-bold text-teal-800">{s.rollNo}</td>
                    <td className="py-2 px-3 font-semibold">{s.name}</td>
                    <td className="py-2 px-3 text-center font-mono">{s.attendancePercentage}%</td>
                    <td className="py-2 px-3 text-center uppercase text-[10px] font-bold">{s.feeStatus}</td>
                    <td className="py-2 px-3 text-right">
                      {isVerified ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          Verified &amp; Issued
                        </span>
                      ) : eligible ? (
                        <button
                          type="button"
                          onClick={() => {
                            setVerifiedRollNos(prev => [...prev, s.rollNo]);
                            success('Admit Card Verified', `Roll slip unlocked for ${s.name} (${s.rollNo}).`);
                          }}
                          className="px-2.5 py-1 rounded bg-slate-900 text-white font-bold text-[10px] cursor-pointer"
                        >
                          Verify Card
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600">
                          <AlertCircle className="w-3 h-3" /> Hold (Fee/Att)
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Live Online Exam Submissions Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-3 flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-indigo-700" /> Online CBT Examination Submissions
          </h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2 px-3">Student</th>
                <th className="py-2 px-3">Course / Test</th>
                <th className="py-2 px-3 text-center">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {onlineExamSubmissions.map(sub => {
                const ex = onlineExams.find(e => e.id === sub.examId);
                return (
                  <tr key={sub.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3">
                      <span className="font-bold text-slate-900 block">{sub.studentName}</span>
                      <span className="font-mono text-[10px] text-slate-500">{sub.studentRollNo}</span>
                    </td>
                    <td className="py-2 px-3">{ex?.courseName || sub.examId} &bull; {ex?.testTitle}</td>
                    <td className="py-2 px-3 text-center font-mono font-black text-emerald-700">
                      <span className="inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-500" /> {sub.score}/{sub.totalMarks}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
