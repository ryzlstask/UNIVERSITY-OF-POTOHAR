import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { calculateGrade } from '../../utils/formatters';
import {
  RotateCcw,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Calculator,
  BookOpen,
  Users
} from 'lucide-react';

export const ClerkCourseImprovement: React.FC = () => {
  const { user } = useAuth();
  const {
    students,
    courses,
    courseEnrollmentRequests,
    addCourseEnrollmentRequest,
    processCourseEnrollmentRequest,
    upsertClerkMarkAndRecalculate
  } = useUniversityData();
  const { success, warning } = useToast();

  const dept = user?.department || 'Computer Science';
  const [showAllDepts, setShowAllDepts] = useState(false);

  const visibleStudents = showAllDepts
    ? students
    : students.filter(s => s.department === dept).length > 0
    ? students.filter(s => s.department === dept)
    : students;

  const [selectedRoll, setSelectedRoll] = useState(visibleStudents[0]?.rollNo || 'S24-0151');
  const [selectedCourseCode, setSelectedCourseCode] = useState(courses[0]?.code || 'CS-101');
  const [enrollmentType, setEnrollmentType] = useState<'Improvement' | 'Repeat' | 'Regular' | 'Summer' | 'Deficiency'>('Improvement');
  const [targetSemester, setTargetSemester] = useState<number>(6);
  const [reason, setReason] = useState('Grade Improvement & Transcript Optimization');

  // Optional Immediate Mark Entry for Automatic Transcript Calculation
  const [postMarksNow, setPostMarksNow] = useState(true);
  const [assignmentScore, setAssignmentScore] = useState(18);
  const [quizScore, setQuizScore] = useState(9);
  const [midtermScore, setMidtermScore] = useState(26);
  const [finalScore, setFinalScore] = useState(35);

  const totalPreview = assignmentScore + quizScore + midtermScore + finalScore;
  const gradePreview = calculateGrade(totalPreview);

  const handleAddCourseOrImprovement = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find(s => s.rollNo === selectedRoll);
    const crs = courses.find(c => c.code === selectedCourseCode);
    if (!stu || !crs) {
      warning('Selection Required', 'Please select a valid student and course.');
      return;
    }

    addCourseEnrollmentRequest({
      studentRollNo: stu.rollNo,
      studentName: stu.name,
      department: stu.department,
      courseCode: crs.code,
      courseTitle: crs.title,
      creditHours: crs.creditHours,
      semester: targetSemester,
      enrollmentType,
      reason,
      status: 'Approved',
      processedBy: user?.name || 'Department Clerk',
      remarks: `Directly added & sanctioned by ${dept} Clerk.`
    });

    if (postMarksNow) {
      const updatedTranscript = upsertClerkMarkAndRecalculate({
        studentRollNo: stu.rollNo,
        studentName: stu.name,
        courseCode: crs.code,
        courseTitle: crs.title,
        semester: targetSemester,
        assignmentScore,
        quizScore,
        midtermScore,
        finalExamScore: finalScore,
        submittedBy: user?.name || 'Department Clerk',
        attemptType: enrollmentType
      });
      success(
        'Course Added & Transcript Recalculated',
        `${enrollmentType} for ${crs.code} (${gradePreview.letter}) posted for ${stu.name}. New CGPA: ${updatedTranscript.cumulativeCgpa.toFixed(2)}`
      );
    } else {
      success('Course Enrollment Added', `${stu.name} enrolled in ${crs.code} (${enrollmentType}).`);
    }
  };

  const visibleRequests = showAllDepts
    ? courseEnrollmentRequests
    : courseEnrollmentRequests.filter(
        r => r.department === dept || visibleStudents.some(s => s.rollNo === r.studentRollNo)
      );

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* Header Card */}
      <div
        className="rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ background: 'linear-gradient(120deg, #102B46 0%, #78350f 100%)' }}
      >
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
            Department Clerk Academic Registry &bull; {dept}
          </span>
          <h1 className="font-serif text-2xl font-extrabold mt-0.5">
            Improvement &amp; Course Additions Management
          </h1>
          <p className="text-xs text-amber-100/90 mt-1">
            Add Improvement, Repeat, Regular, Summer, or Deficiency courses and automatically recalculate official transcripts.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold bg-white/15 px-3 py-2 rounded-xl border border-white/20 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={showAllDepts}
            onChange={e => setShowAllDepts(e.target.checked)}
            className="rounded"
          />
          Show All Departments
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Add Course / Improvement Form */}
        <form
          onSubmit={handleAddCourseOrImprovement}
          className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <PlusCircle className="w-5 h-5 text-amber-700" />
            <h3 className="font-serif font-bold text-base text-slate-900">
              Add Course / Improvement Entry
            </h3>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Select Student ({visibleStudents.length})</label>
            <select
              value={selectedRoll}
              onChange={e => setSelectedRoll(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50"
            >
              {visibleStudents.map(s => (
                <option key={s.id} value={s.rollNo}>
                  {s.rollNo} — {s.name} (CGPA: {s.cgpa.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Course from Catalogue</label>
            <select
              value={selectedCourseCode}
              onChange={e => setSelectedCourseCode(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50"
            >
              {courses.map(c => (
                <option key={c.id} value={c.code}>
                  {c.code} — {c.title} ({c.creditHours} Cr)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Course Type</label>
              <select
                value={enrollmentType}
                onChange={e => setEnrollmentType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-xs font-bold text-amber-950"
              >
                <option value="Improvement">Improvement</option>
                <option value="Repeat">Repeat (Failed)</option>
                <option value="Regular">Regular</option>
                <option value="Summer">Summer</option>
                <option value="Deficiency">Deficiency</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Semester</label>
              <input
                type="number"
                min={1}
                max={10}
                value={targetSemester}
                onChange={e => setTargetSemester(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Clerk Remarks / Reason</label>
            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>

          {/* Toggle Instant Grade Posting & Transcript Auto-Calculation */}
          <div className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/50 space-y-3">
            <label className="flex items-center justify-between text-xs font-bold text-teal-900 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-teal-700" />
                Post Grade &amp; Auto-Recalculate CGPA Now
              </span>
              <input
                type="checkbox"
                checked={postMarksNow}
                onChange={e => setPostMarksNow(e.target.checked)}
              />
            </label>

            {postMarksNow && (
              <>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Assign (20)</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={assignmentScore}
                      onChange={e => setAssignmentScore(Math.min(20, Math.max(0, Number(e.target.value))))}
                      className="w-full px-2 py-1 rounded border border-slate-300 text-xs text-center font-mono bg-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Quiz (10)</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={quizScore}
                      onChange={e => setQuizScore(Math.min(10, Math.max(0, Number(e.target.value))))}
                      className="w-full px-2 py-1 rounded border border-slate-300 text-xs text-center font-mono bg-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Mid (30)</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={midtermScore}
                      onChange={e => setMidtermScore(Math.min(30, Math.max(0, Number(e.target.value))))}
                      className="w-full px-2 py-1 rounded border border-slate-300 text-xs text-center font-mono bg-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Final (40)</span>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={finalScore}
                      onChange={e => setFinalScore(Math.min(40, Math.max(0, Number(e.target.value))))}
                      className="w-full px-2 py-1 rounded border border-slate-300 text-xs text-center font-mono bg-white"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-teal-200/70">
                  <span className="text-slate-700 font-semibold">Computed Grade:</span>
                  <span className="font-mono font-black text-teal-900">
                    {totalPreview}/100 &bull; {gradePreview.letter} ({gradePreview.gpa.toFixed(2)})
                  </span>
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Register &amp; Sync Student Record
          </button>
        </form>

        {/* Right: Student Course & Improvement Request Queue */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">
                Course &amp; Improvement Registry Queue ({visibleRequests.length})
              </h3>
              <p className="text-xs text-slate-500">Requests submitted by students or logged by Department Clerk</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> {showAllDepts ? 'All Depts' : dept}
            </span>
          </div>

          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Clerk Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visibleRequests.map(req => (
                <tr key={req.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-slate-900 block">{req.studentName}</span>
                    <span className="font-mono text-[11px] text-teal-800">{req.studentRollNo}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-slate-800 block">{req.courseCode} — {req.courseTitle}</span>
                    <span className="text-[10px] text-slate-500">Sem {req.semester} &bull; {req.creditHours} Cr</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                      {req.enrollmentType}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        req.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'Rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1">
                    {req.status === 'Pending Clerk Approval' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            processCourseEnrollmentRequest(req.id, 'Approved', user?.name || 'Department Clerk', 'Approved by Department Clerk.');
                            success('Enrollment Approved', `${req.courseCode} (${req.enrollmentType}) approved for ${req.studentName}.`);
                          }}
                          className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            processCourseEnrollmentRequest(req.id, 'Rejected', user?.name || 'Department Clerk', 'Returned due to credit conflict.');
                            warning('Request Rejected', `${req.courseCode} rejected.`);
                          }}
                          className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-400 flex items-center justify-end gap-1">
                        <BookOpen className="w-3 h-3" /> Processed
                      </span>
                    )}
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
