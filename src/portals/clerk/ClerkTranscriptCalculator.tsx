import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { triggerPrint, exportToCsv, calculateGrade } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import {
  Calculator,
  Printer,
  Download,
  Award,
  CheckCircle2,
  Sparkles,
  Plus
} from 'lucide-react';

export const ClerkTranscriptCalculator: React.FC = () => {
  const { user } = useAuth();
  const {
    students,
    courses,
    getComputedTranscript,
    upsertClerkMarkAndRecalculate
  } = useUniversityData();
  const { success } = useToast();

  const dept = user?.department || 'Computer Science';
  const [selectedRoll, setSelectedRoll] = useState(students[0]?.rollNo || 'S24-0151');

  // Quick Inline Grade Update / Improvement Simulator
  const [showQuickUpdate, setShowQuickUpdate] = useState(false);
  const [qCourseCode, setQCourseCode] = useState(courses[0]?.code || 'CS-101');
  const [qSemester, setQSemester] = useState(1);
  const [qTotalScore, setQTotalScore] = useState(88);
  const [qAttemptType, setQAttemptType] = useState<'Improvement' | 'Regular' | 'Repeat'>('Improvement');

  const student = students.find(s => s.rollNo === selectedRoll) || students[0];
  const transcript = getComputedTranscript(student.rollNo);

  const handleQuickPost = (e: React.FormEvent) => {
    e.preventDefault();
    const crs = courses.find(c => c.code === qCourseCode) || courses[0];
    // Split totalScore proportionally into Assign(20%) Quiz(10%) Mid(30%) Final(40%)
    const a = Math.round(qTotalScore * 0.2);
    const q = Math.round(qTotalScore * 0.1);
    const m = Math.round(qTotalScore * 0.3);
    const f = qTotalScore - (a + q + m);

    const updated = upsertClerkMarkAndRecalculate({
      studentRollNo: student.rollNo,
      studentName: student.name,
      courseCode: crs.code,
      courseTitle: crs.title,
      semester: qSemester,
      assignmentScore: a,
      quizScore: q,
      midtermScore: m,
      finalExamScore: f,
      submittedBy: user?.name || 'Department Clerk',
      attemptType: qAttemptType
    });

    setShowQuickUpdate(false);
    success(
      'Transcript Automatically Recalculated',
      `${crs.code} updated (${calculateGrade(qTotalScore).letter}). Cumulative CGPA is now ${updated.cumulativeCgpa.toFixed(2)}.`
    );
  };

  const handleExportCsv = () => {
    const flat = transcript.semesters.flatMap(sem =>
      sem.courses.map(c => ({
        RollNo: student.rollNo,
        Student: student.name,
        Semester: sem.semester,
        CourseCode: c.courseCode,
        CourseTitle: c.courseTitle,
        CreditHours: c.creditHours,
        TotalScore: c.totalScore,
        Grade: c.letterGrade,
        GPA: c.gpaPoint,
        QualityPoints: c.qualityPoints,
        Status: c.isReplacedByImprovement ? 'Replaced by Improvement' : 'Active in CGPA'
      }))
    );
    exportToCsv(`UOP_Transcript_${student.rollNo}`, flat);
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* Control Toolbar */}
      <div className="rounded-2xl bg-gradient-to-r from-[#102B46] via-[#134e4a] to-[#0f766e] text-white p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
            HEC Automated CGPA &amp; Transcript Engine &bull; {dept}
          </span>
          <h1 className="font-serif text-2xl font-extrabold mt-0.5">
            Automatic Student Transcript Calculator
          </h1>
          <p className="text-xs text-teal-100 mt-1">
            Automatically calculates SGPA, Cumulative CGPA, Quality Points, and applies Improvement grade replacement rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={student.rollNo}
            onChange={e => setSelectedRoll(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-sm"
          >
            {students.map(s => (
              <option key={s.id} value={s.rollNo}>
                {s.rollNo} — {s.name} ({s.department})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowQuickUpdate(!showQuickUpdate)}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Update / Improve Grade
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>

          <button
            type="button"
            onClick={triggerPrint}
            className="px-3.5 py-2 rounded-xl bg-white text-slate-900 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Printer className="w-3.5 h-3.5" /> Print Transcript
          </button>
        </div>
      </div>

      {/* Inline Grade Update Form */}
      {showQuickUpdate && (
        <form
          onSubmit={handleQuickPost}
          className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-5 gap-3 items-end no-print"
        >
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">Course</label>
            <select
              value={qCourseCode}
              onChange={e => setQCourseCode(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
            >
              {courses.map(c => (
                <option key={c.id} value={c.code}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">Attempt Type</label>
            <select
              value={qAttemptType}
              onChange={e => setQAttemptType(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="Improvement">Improvement</option>
              <option value="Repeat">Repeat</option>
              <option value="Regular">Regular</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">Semester</label>
            <input
              type="number"
              min={1}
              max={10}
              value={qSemester}
              onChange={e => setQSemester(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Total Marks ({calculateGrade(qTotalScore).letter} / {calculateGrade(qTotalScore).gpa})
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={qTotalScore}
              onChange={e => setQTotalScore(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white font-bold"
            />
          </div>
          <button
            type="submit"
            className="py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Calculator className="w-4 h-4" /> Recalculate CGPA
          </button>
        </form>
      )}

      {/* Official Printable Transcript Document */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <PrintHeader
          documentTitle="University of Potohar — Official Auto-Calculated Academic Transcript"
          referenceNo={`UOP/TRN/${student.rollNo}`}
          department={`Department of ${student.department}`}
        />

        {/* Student & Cumulative KPI Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pb-5 border-b border-slate-200">
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Student Name</span>
              <strong className="text-slate-900 font-bold text-sm">{student.name}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Roll Number</span>
              <strong className="font-mono text-teal-800 font-bold text-sm">{student.rollNo}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Degree Program</span>
              <strong className="text-slate-900 font-bold">{student.program}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Department</span>
              <strong className="text-slate-800">{student.department}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Semester</span>
              <strong className="text-slate-800">Semester {student.currentSemester}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Academic Standing</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" /> {transcript.standing}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#102B46] to-[#0f766e] text-white flex flex-col justify-center">
              <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider">Cumulative CGPA</span>
              <strong className="font-serif text-3xl font-black mt-0.5">
                {transcript.semesters.length > 0 ? transcript.cumulativeCgpa.toFixed(2) : student.cgpa.toFixed(2)}
              </strong>
              <span className="text-[10px] text-teal-100 mt-0.5">Out of 4.00 Scale</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-center space-y-1 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Credits Earned</span>
                <strong className="font-mono text-base font-black text-slate-900">
                  {transcript.totalCreditsEarned || student.creditHoursCompleted}
                </strong>
              </div>
              <div className="pt-1 border-t border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Quality Points</span>
                <strong className="font-mono font-bold text-teal-800">
                  {transcript.totalQualityPoints.toFixed(2)}
                </strong>
              </div>
              {transcript.replacedCount > 0 && (
                <span className="inline-flex items-center justify-center gap-1 text-[10px] font-bold text-amber-700">
                  <Sparkles className="w-3 h-3" /> {transcript.replacedCount} Improved
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Semester-by-Semester Auto-Calculated Tables */}
        {transcript.semesters.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-500">
            No approved course marks recorded yet for <strong>{student.name}</strong> ({student.rollNo}). Use &ldquo;Update / Improve Grade&rdquo; above to post marks and generate the automatic transcript.
          </div>
        ) : (
          <div className="space-y-6">
            {transcript.semesters.map(sem => (
              <div key={sem.semester} className="rounded-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between text-xs border-b border-slate-200">
                  <span className="font-serif font-bold text-slate-900">
                    Semester {sem.semester}
                  </span>
                  <div className="flex items-center gap-4 font-mono">
                    <span className="text-slate-600">Credits: <strong>{sem.semesterCredits}</strong></span>
                    <span className="text-slate-600">QP: <strong>{sem.semesterQualityPoints.toFixed(2)}</strong></span>
                    <span className="px-2.5 py-0.5 rounded bg-teal-800 text-white font-bold">
                      SGPA: {sem.sgpa.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3">Code</th>
                        <th className="py-2 px-3">Course Title</th>
                        <th className="py-2 px-3 text-center">Cr.</th>
                        <th className="py-2 px-3 text-center">Marks</th>
                        <th className="py-2 px-3 text-center">Grade</th>
                        <th className="py-2 px-3 text-center">GPA</th>
                        <th className="py-2 px-3 text-center">Quality Pts</th>
                        <th className="py-2 px-3">Attempt / Rule</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {sem.courses.map(c => (
                        <tr
                          key={c.id}
                          className={c.isReplacedByImprovement ? 'bg-amber-50/40 text-slate-400 line-through' : 'hover:bg-slate-50'}
                        >
                          <td className="py-2 px-3 font-mono font-bold text-teal-900">{c.courseCode}</td>
                          <td className="py-2 px-3 font-semibold text-slate-900">{c.courseTitle}</td>
                          <td className="py-2 px-3 text-center font-mono">{c.creditHours}</td>
                          <td className="py-2 px-3 text-center font-mono">{c.totalScore}/100</td>
                          <td className="py-2 px-3 text-center font-bold">{c.letterGrade}</td>
                          <td className="py-2 px-3 text-center font-mono">{c.gpaPoint.toFixed(2)}</td>
                          <td className="py-2 px-3 text-center font-mono font-bold">{c.qualityPoints.toFixed(2)}</td>
                          <td className="py-2 px-3 no-underline">
                            {c.isReplacedByImprovement ? (
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold inline-block">
                                Replaced by Improvement
                              </span>
                            ) : c.isImprovement ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                                <Award className="w-3 h-3" /> {c.attemptType || 'Improved'}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-500">Regular</span>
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
        )}

        {/* Official Signature Block for Print */}
        <div className="pt-8 mt-8 border-t border-slate-200 grid grid-cols-3 gap-6 text-center text-xs text-slate-600">
          <div>
            <div className="border-t border-slate-400 pt-2 font-bold text-slate-900">
              Prepared By: {user?.name || 'Department Clerk'}
            </div>
            <span>Office of the Department Clerk ({student.department})</span>
          </div>
          <div>
            <div className="border-t border-slate-400 pt-2 font-bold text-slate-900">
              Head of Department
            </div>
            <span>Department of {student.department}</span>
          </div>
          <div>
            <div className="border-t border-slate-400 pt-2 font-bold text-slate-900">
              Controller of Examinations
            </div>
            <span>University of Potohar (UOP)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
