import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { AssessmentMark } from '../../types';
import { calculateGrade } from '../../utils/formatters';
import { Award, Send, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export const FacultyMarksEntry: React.FC = () => {
  const { user } = useAuth();
  const { courses, students, assessmentMarks, submitMarks } = useUniversityData();
  const { success, warning } = useToast();

  const assigned = courses.filter(c => c.instructorId === user?.identifier || c.instructorName === user?.name);
  const facultyCourses = assigned.length > 0 ? assigned : courses;
  const [selectedCourse, setSelectedCourse] = useState(facultyCourses[0]?.code || 'CS-201');
  const [selectedStudentRoll, setSelectedStudentRoll] = useState(students[0]?.rollNo || 'S24-0151');

  // Input scores
  const [assignmentScore, setAssignmentScore] = useState<number>(18);
  const [quizScore, setQuizScore] = useState<number>(9);
  const [midtermScore, setMidtermScore] = useState<number>(27);
  const [finalScore, setFinalScore] = useState<number>(36);

  const totalScore = Number(assignmentScore) + Number(quizScore) + Number(midtermScore) + Number(finalScore);
  const { letter, gpa } = calculateGrade(totalScore);

  // Filter marks for this faculty courses
  const displayedMarks = assessmentMarks.filter(m => m.courseCode === selectedCourse);

  const handleSubmitMarks = (e: React.FormEvent) => {
    e.preventDefault();
    const courseObj = courses.find(c => c.code === selectedCourse);
    const stuObj = students.find(s => s.rollNo === selectedStudentRoll);

    if (!courseObj || !stuObj) return;

    // Connected Workflow 3: Submit marks -> HOD can review -> Student sees endorsed results!
    submitMarks({
      courseCode: selectedCourse,
      courseTitle: courseObj.title,
      studentRollNo: stuObj.rollNo,
      studentName: stuObj.name,
      semester: stuObj.currentSemester,
      assignmentScore: Number(assignmentScore),
      quizScore: Number(quizScore),
      midtermScore: Number(midtermScore),
      finalExamScore: Number(finalScore),
      submittedBy: user?.name || 'Dr. Ayesha Tariq'
    });

    success(
      'Marks Submitted to HOD (Workflow 3)',
      `OBE results for ${stuObj.name} (${selectedCourse}) forwarded to Prof. Dr. Mansoor Ahmed (HOD) for approval.`
    );
  };

  const columns: Column<AssessmentMark>[] = [
    {
      key: 'studentRollNo',
      header: 'Roll No',
      sortable: true,
      render: (m) => <span className="font-mono font-bold text-indigo-900">{m.studentRollNo}</span>
    },
    {
      key: 'studentName',
      header: 'Student Name',
      sortable: true,
      render: (m) => <span className="font-bold text-slate-800">{m.studentName}</span>
    },
    {
      key: 'assignmentScore',
      header: 'Asg (20)',
      render: (m) => <span>{m.assignmentScore}</span>
    },
    {
      key: 'quizScore',
      header: 'Quiz (10)',
      render: (m) => <span>{m.quizScore}</span>
    },
    {
      key: 'midtermScore',
      header: 'Mid (30)',
      render: (m) => <span>{m.midtermScore}</span>
    },
    {
      key: 'finalExamScore',
      header: 'Fin (40)',
      render: (m) => <span>{m.finalExamScore}</span>
    },
    {
      key: 'totalScore',
      header: 'Total (100)',
      sortable: true,
      render: (m) => <span className="font-extrabold text-slate-900">{m.totalScore}</span>
    },
    {
      key: 'letterGrade',
      header: 'Grade',
      sortable: true,
      render: (m) => (
        <span className="font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-800">
          {m.letterGrade} ({m.gpaPoint.toFixed(2)})
        </span>
      )
    },
    {
      key: 'status',
      header: 'Workflow Status',
      sortable: true,
      render: (m) => {
        if (m.status === 'approved') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Endorsed by HOD
            </span>
          );
        }
        if (m.status === 'rejected') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
              Returned for Revision
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
            <Clock className="w-3.5 h-3.5" /> Pending HOD Approval
          </span>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Marks Entry &amp; OBE Assessment</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Enter continuous quality assessments. Submissions are routed to Department HOD for final endorsement (Workflow 3).
        </p>
      </div>

      {/* Marks Submission Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-700" /> Enter Student Scores
          </h3>
          <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
            OBE Compliant Grading Scale
          </span>
        </div>

        <form onSubmit={handleSubmitMarks} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Select Course</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
              >
                <option value="CS-201">CS-201: Data Structures &amp; Algorithms</option>
                <option value="CS-101">CS-101: Introduction to Computing</option>
                <option value="CS-401">CS-401: Artificial Intelligence &amp; ML</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Select Enrolled Student</label>
              <select
                value={selectedStudentRoll}
                onChange={(e) => setSelectedStudentRoll(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
              >
                {students.map(s => (
                  <option key={s.id} value={s.rollNo}>
                    {s.rollNo} — {s.name} ({s.program})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Assignments (Max 20)</label>
              <input
                type="number"
                min="0"
                max="20"
                required
                value={assignmentScore}
                onChange={(e) => setAssignmentScore(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Quizzes (Max 10)</label>
              <input
                type="number"
                min="0"
                max="10"
                required
                value={quizScore}
                onChange={(e) => setQuizScore(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Midterm Exam (Max 30)</label>
              <input
                type="number"
                min="0"
                max="30"
                required
                value={midtermScore}
                onChange={(e) => setMidtermScore(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Final Exam (Max 40)</label>
              <input
                type="number"
                min="0"
                max="40"
                required
                value={finalScore}
                onChange={(e) => setFinalScore(Number(e.target.value))}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold text-slate-900"
              />
            </div>
          </div>

          <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl flex items-center justify-between text-xs">
            <span className="text-slate-600">
              Aggregated Score: <strong className="text-indigo-950 font-bold">{totalScore} / 100</strong>
            </span>
            <span className="font-bold text-indigo-900">
              Calculated Grade: <span className="text-base text-indigo-800">{letter}</span> (GPA {gpa.toFixed(2)})
            </span>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Submit to HOD for Endorsement
            </button>
          </div>
        </form>
      </div>

      {/* Submitted Marks Table */}
      <DataTable
        title={`Assessment Log: ${selectedCourse}`}
        subtitle="All graded submissions and their endorsement status by the Head of Department (Connected to Workflow 3)"
        data={displayedMarks}
        columns={columns}
        searchPlaceholder="Search student roll no or name..."
        searchKeys={['studentRollNo', 'studentName', 'letterGrade']}
        exportFilename={`marks_${selectedCourse}`}
      />
    </div>
  );
};
