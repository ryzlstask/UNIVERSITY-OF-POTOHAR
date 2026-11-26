import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import {
  Calendar,
  Sliders,
  CheckCircle2,
  Award,
  Send,
  Plus
} from 'lucide-react';

export const ExamControllerModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('scheduling');
  const { examSchedule, courses, assessmentMarks, onlineExams, onlineExamSubmissions, approveMarks, addExamScheduleSlot } = useUniversityData();
  const { success, warning } = useToast();

  const [gradingMode, setGradingMode] = useState<'Absolute' | 'Relative'>('Absolute');
  const [newSlot, setNewSlot] = useState({
    courseCode: courses[0]?.code || 'CS-301',
    courseTitle: courses[0]?.title || 'Database System',
    examType: 'Midterm Spring 2026' as const,
    date: '2026-04-10',
    time: '09:00 AM - 11:00 AM',
    hall: 'Hall A (Main Block)',
    seatRange: 'S24-0100 to S24-0180',
    invigilator: 'Dr. Ayesha Tariq'
  });

  const handleAddExamSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlot.courseCode.trim() || !newSlot.hall.trim()) {
      warning('Missing Details', 'Please select a course and specify the examination hall.');
      return;
    }
    addExamScheduleSlot(newSlot);
    success('Datesheet Slot Added', `${newSlot.courseCode} scheduled on ${newSlot.date} in ${newSlot.hall}. Synced to Student Exam Cards!`);
  };

  const tabs: ErpTab[] = [
    { id: 'scheduling', label: 'Exam Scheduling & Halls', icon: Calendar },
    { id: 'grading', label: 'Grading System Policy', icon: Sliders },
    { id: 'publishing', label: 'Results Publishing Gazette', icon: Award }
  ];

  const gradeScale = [
    { grade: 'A', min: 85, max: 100, gpa: '4.00', remarks: 'Outstanding' },
    { grade: 'A-', min: 80, max: 84, gpa: '3.70', remarks: 'Excellent' },
    { grade: 'B+', min: 75, max: 79, gpa: '3.30', remarks: 'Very Good' },
    { grade: 'B', min: 70, max: 74, gpa: '3.00', remarks: 'Good' },
    { grade: 'C+', min: 65, max: 69, gpa: '2.50', remarks: 'Above Average' },
    { grade: 'C', min: 60, max: 64, gpa: '2.00', remarks: 'Satisfactory' },
    { grade: 'F', min: 0, max: 49, gpa: '0.00', remarks: 'Fail' }
  ];

  return (
    <ErpModuleShell
      domainNumber="08"
      title="Examination & Results Controller"
      subtitle="Central Controller of Examinations hub: master datesheet generation, invigilation rosters, HEC GPA scaling, and final result gazette publishing."
      icon={Award}
      accentColor="#881337"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'scheduling' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <form onSubmit={handleAddExamSlot} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
              <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                <Calendar className="w-4 h-4 text-rose-800" /> Add Exam Datesheet Slot
              </h3>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Course</label>
                <select
                  value={newSlot.courseCode}
                  onChange={e => {
                    const found = courses.find(c => c.code === e.target.value);
                    setNewSlot({ ...newSlot, courseCode: e.target.value, courseTitle: found?.title || e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.code}>{c.code} — {c.title}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date</label>
                  <input type="date" required value={newSlot.date} onChange={e => setNewSlot({ ...newSlot, date: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Time Slot</label>
                  <input type="text" required value={newSlot.time} onChange={e => setNewSlot({ ...newSlot, time: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Examination Hall</label>
                <input type="text" required value={newSlot.hall} onChange={e => setNewSlot({ ...newSlot, hall: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Seat Range</label>
                  <input type="text" required value={newSlot.seatRange} onChange={e => setNewSlot({ ...newSlot, seatRange: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Invigilator</label>
                  <input type="text" required value={newSlot.invigilator} onChange={e => setNewSlot({ ...newSlot, invigilator: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-900 hover:bg-rose-950 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                <Plus className="w-4 h-4" /> Add to Master Datesheet
              </button>
            </form>

            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-bold text-base text-slate-900">Spring 2026 Examination Datesheet &amp; Invigilation ({examSchedule.length})</h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  {onlineExams.length} Online CBT Exams • {onlineExamSubmissions.length} Submissions
                </span>
              </div>
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-50 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Code</th>
                    <th className="py-3 px-3">Course Title</th>
                    <th className="py-3 px-3">Date &amp; Time</th>
                    <th className="py-3 px-3">Examination Hall</th>
                    <th className="py-3 px-3">Seat Allocation</th>
                    <th className="py-3 px-3">Chief Invigilator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {examSchedule.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-mono font-bold text-rose-900">{ex.courseCode}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{ex.courseTitle}</td>
                      <td className="py-3 px-3 font-mono">{ex.date} &bull; {ex.time}</td>
                      <td className="py-3 px-3">{ex.hall}</td>
                      <td className="py-3 px-3 font-mono font-bold">{ex.seatRange}</td>
                      <td className="py-3 px-3">{ex.invigilator}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'grading' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Institutional GPA Grading Scale (HEC Standard)</h3>
              <p className="text-xs text-slate-500">Current Grading Policy Mode: <strong>{gradingMode} Grading</strong></p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setGradingMode('Absolute')} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${gradingMode === 'Absolute' ? 'bg-rose-900 text-white' : 'bg-slate-100'}`}>Absolute</button>
              <button type="button" onClick={() => setGradingMode('Relative')} className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${gradingMode === 'Relative' ? 'bg-rose-900 text-white' : 'bg-slate-100'}`}>Relative (Bell Curve)</button>
            </div>
          </div>

          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Letter Grade</th>
                <th className="py-2.5 px-4 text-center">Marks Range (%)</th>
                <th className="py-2.5 px-4 text-center">Grade Points</th>
                <th className="py-2.5 px-4">Standing Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {gradeScale.map((g) => (
                <tr key={g.grade}>
                  <td className="py-2.5 px-4 font-black text-rose-900">{g.grade}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{g.min}% – {g.max}%</td>
                  <td className="py-2.5 px-4 text-center font-mono font-bold text-teal-800">{g.gpa}</td>
                  <td className="py-2.5 px-4 text-slate-600">{g.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'publishing' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-base text-slate-900">Result Gazette Approval &amp; Publishing Queue</h3>
            <button
              type="button"
              onClick={() => success('Gazette Published', 'All HOD-approved course marks are now live on Student Portals.')}
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Publish Approved Gazette
            </button>
          </div>

          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3 text-center">Total / 100</th>
                <th className="py-2.5 px-3 text-center">Grade</th>
                <th className="py-2.5 px-3">Moderation Status</th>
                <th className="py-2.5 px-3 text-right">Controller Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {assessmentMarks.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 px-3 font-bold">{m.studentName} <span className="text-[10px] font-mono text-slate-400 block">{m.studentRollNo}</span></td>
                  <td className="py-2.5 px-3">{m.courseCode} — {m.courseTitle}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{m.totalScore}</td>
                  <td className="py-2.5 px-3 text-center font-black">{m.letterGrade}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${m.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {m.status !== 'approved' ? (
                      <button
                        type="button"
                        onClick={() => {
                          approveMarks(m.id, 'Controller of Examinations');
                          success('Result Approved', `${m.studentRollNo} (${m.courseCode}) endorsed for publishing.`);
                        }}
                        className="px-2.5 py-1 rounded bg-rose-900 text-white font-bold cursor-pointer"
                      >
                        Verify &amp; Publish
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Published</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ErpModuleShell>
  );
};
