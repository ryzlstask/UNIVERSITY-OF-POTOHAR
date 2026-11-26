import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { OnlineExamQuestion, OnlineExamSubmission } from '../../types';
import { triggerPrint } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  Plus,
  Upload,
  CheckCircle2,
  XCircle,
  Printer,
  Clock,
  Eye,
  Trash2,
  BookMarked,
  FileSpreadsheet,
  Award,
  X,
  Play
} from 'lucide-react';

const toLocalDatetimeInput = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const FacultyOnlineExams: React.FC = () => {
  const { user } = useAuth();
  const {
    courses,
    onlineExams,
    onlineExamSubmissions,
    createOnlineExam,
    updateOnlineExam,
    deleteOnlineExam,
    addQuestionToExam,
    bulkAddQuestionsToExam,
    deleteQuestionFromExam
  } = useUniversityData();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState<'schedule' | 'questions' | 'results'>('schedule');
  const [selectedExamId, setSelectedExamId] = useState<string>(onlineExams[1]?.id || onlineExams[0]?.id || '');

  // Create New Exam State
  const now = new Date();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const [newExam, setNewExam] = useState({
    courseCode: courses[0]?.code || 'CS-301',
    courseName: courses[0]?.title || 'Database System',
    teacherName: user?.name || 'Dr. Ayesha Tariq',
    testTitle: 'Quiz 2 (Online)',
    startDateTime: toLocalDatetimeInput(now),
    endDateTime: toLocalDatetimeInput(twoHoursLater),
    durationMinutes: 30,
    submissionCode: ''
  });

  // Add Single Question State
  const [newQ, setNewQ] = useState<{
    questionText: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctOption: 'A' | 'B' | 'C' | 'D';
    marks: number;
  }>({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    marks: 1
  });

  // Bulk Upload Text State
  const [bulkText, setBulkText] = useState('');

  // Inspect Student Answer Sheet Modal
  const [inspectingSubmission, setInspectingSubmission] = useState<OnlineExamSubmission | null>(null);
  const [confirmDeleteExam, setConfirmDeleteExam] = useState<{ id: string; name: string } | null>(null);

  const selectedExam = onlineExams.find(e => e.id === selectedExamId) || onlineExams[0];
  const examSubmissions = selectedExam
    ? onlineExamSubmissions.filter(s => s.examId === selectedExam.id)
    : [];

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExam.courseName.trim() || !newExam.testTitle.trim()) {
      toastError('Missing Details', 'Course Name and Test Title are required.');
      return;
    }
    const created = createOnlineExam({
      courseCode: newExam.courseCode,
      courseName: newExam.courseName,
      teacherName: newExam.teacherName,
      testTitle: newExam.testTitle,
      startDateTime: newExam.startDateTime,
      endDateTime: newExam.endDateTime,
      durationMinutes: Number(newExam.durationMinutes) || 30,
      submissionCode: newExam.submissionCode.replace(/\D/g, '').slice(0, 6),
      isPublished: true
    });
    setSelectedExamId(created.id);
    setActiveTab('questions');
    success('Online Exam Scheduled', `${created.courseName} (${created.testTitle}) created! Upload questions now.`);
  };

  const handleOpenExamNow = (examId: string) => {
    const start = new Date(Date.now() - 5 * 60 * 1000);
    const end = new Date(Date.now() + 3 * 60 * 60 * 1000);
    updateOnlineExam(examId, {
      startDateTime: toLocalDatetimeInput(start),
      endDateTime: toLocalDatetimeInput(end),
      isPublished: true
    });
    success('Exam Window Opened', 'Students can now start this examination for the next 3 hours.');
  };

  const handleCloseExamNow = (examId: string) => {
    const closedTime = toLocalDatetimeInput(new Date(Date.now() - 60 * 1000));
    updateOnlineExam(examId, {
      endDateTime: closedTime
    });
    success('Exam Window Closed', 'No new student attempts are accepted for this exam.');
  };

  const handleAddSingleQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExam) return;
    if (!newQ.questionText.trim() || !newQ.optionA.trim() || !newQ.optionB.trim()) {
      toastError('Incomplete Question', 'Please fill question text and options.');
      return;
    }
    addQuestionToExam(selectedExam.id, newQ);
    setNewQ({
      questionText: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctOption: 'A',
      marks: 1
    });
    success('Question Added', `Saved to ${selectedExam.courseName} (${selectedExam.testTitle}).`);
  };

  const handleParseBulkUpload = () => {
    if (!selectedExam || !bulkText.trim()) return;
    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    const parsed: Omit<OnlineExamQuestion, 'id'>[] = [];
    for (const line of lines) {
      const parts = line.split('|').map(p => p.trim());
      if (parts.length >= 6) {
        const corr = parts[5].toUpperCase();
        const validCorr: 'A' | 'B' | 'C' | 'D' = ['A', 'B', 'C', 'D'].includes(corr) ? (corr as any) : 'A';
        parsed.push({
          questionText: parts[0],
          optionA: parts[1],
          optionB: parts[2],
          optionC: parts[3],
          optionD: parts[4],
          correctOption: validCorr,
          marks: Number(parts[6]) || 1
        });
      }
    }
    if (parsed.length === 0) {
      toastError('Format Error', 'Use pipe-separated format: Question | Opt A | Opt B | Opt C | Opt D | Correct(A/B/C/D) | Marks');
      return;
    }
    bulkAddQuestionsToExam(selectedExam.id, parsed);
    setBulkText('');
    success('Bulk Upload Complete', `${parsed.length} questions uploaded to ${selectedExam.courseName}.`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const content = String(ev.target?.result || '');
      setBulkText(content);
      success('File Loaded', 'Review parsed rows and click "Import Questions".');
    };
    reader.readAsText(file);
  };

  const fillSampleBulk = () => {
    setBulkText(
      `Which SQL clause filters grouped records after aggregation? | WHERE | HAVING | ORDER BY | DISTINCT | B | 1\n` +
      `What does ACID stand for in database transactions? | Atomicity, Consistency, Isolation, Durability | Access, Control, Index, Data | Auto, Commit, Insert, Delete | None of these | A | 1\n` +
      `Which normal form removes partial functional dependency? | 1NF | 2NF | 3NF | BCNF | B | 1`
    );
  };

  const nowTs = Date.now();

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#1d4ed8] text-white p-6 shadow-md no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-200">
              Faculty Examination Console &bull; UOP
            </span>
            <h1 className="font-serif text-2xl font-extrabold mt-0.5">
              Online Exams, MCQ Uploader &amp; Result Gazette
            </h1>
            <p className="text-xs text-indigo-100 mt-1">
              Schedule time-bound student exams, upload MCQ question banks with correct keys, inspect every student&apos;s answers, and print results.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'schedule', label: '1. Schedule & Time Windows', icon: Clock },
              { id: 'questions', label: '2. Upload Questions & Options', icon: Upload },
              { id: 'results', label: '3. Student Answers & Print Results', icon: Award }
            ].map(t => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as any)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-white text-indigo-950 shadow'
                      : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB 1: SCHEDULE & TIME WINDOWS */}
      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateExam} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3.5">
            <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
              Create &amp; Schedule Online Exam
            </h3>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Subject / Course</label>
              <select
                value={newExam.courseCode}
                onChange={e => {
                  const found = courses.find(c => c.code === e.target.value);
                  setNewExam({
                    ...newExam,
                    courseCode: e.target.value,
                    courseName: found?.title || e.target.value
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.code}>
                    {c.code} — {c.title}
                  </option>
                ))}
                <option value="SE-305">SE-305 — Web Engineering</option>
                <option value="CS-401">CS-401 — Artificial Intelligence</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Test Title</label>
                <input
                  type="text"
                  required
                  value={newExam.testTitle}
                  onChange={e => setNewExam({ ...newExam, testTitle: e.target.value })}
                  placeholder="Mid Term Examination"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Teacher Name</label>
                <input
                  type="text"
                  required
                  value={newExam.teacherName}
                  onChange={e => setNewExam({ ...newExam, teacherName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Exam Opens At (Start Date &amp; Time)</label>
              <input
                type="datetime-local"
                required
                value={newExam.startDateTime}
                onChange={e => setNewExam({ ...newExam, startDateTime: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Exam Closes At (End Date &amp; Time)</label>
              <input
                type="datetime-local"
                required
                value={newExam.endDateTime}
                onChange={e => setNewExam({ ...newExam, endDateTime: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Duration (Minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={newExam.durationMinutes}
                  onChange={e => setNewExam({ ...newExam, durationMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">6-Digit Code (Optional)</label>
                <input
                  type="text"
                  maxLength={6}
                  value={newExam.submissionCode}
                  onChange={e => setNewExam({ ...newExam, submissionCode: e.target.value.replace(/\D/g, '') })}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Save &amp; Proceed to Upload Questions
            </button>
          </form>

          {/* Scheduled Exams List */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-4">
              All Scheduled Subject Examinations ({onlineExams.length})
            </h3>
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Course &amp; Title</th>
                  <th className="py-2.5 px-3">Window (Start &rarr; End)</th>
                  <th className="py-2.5 px-3 text-center">MCQs</th>
                  <th className="py-2.5 px-3 text-center">Submissions</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {onlineExams.map(ex => {
                  const sMs = new Date(ex.startDateTime).getTime();
                  const eMs = new Date(ex.endDateTime).getTime();
                  const isLive = nowTs >= sMs && nowTs <= eMs;
                  const subCount = onlineExamSubmissions.filter(s => s.examId === ex.id).length;

                  return (
                    <tr key={ex.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-900 block">{ex.courseName}</span>
                        <span className="text-[11px] text-indigo-700 font-semibold">{ex.testTitle}</span>
                        <span className="block text-[10px] text-slate-400">{ex.teacherName}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <div>Start: {new Date(ex.startDateTime).toLocaleString()}</div>
                        <div>End: {new Date(ex.endDateTime).toLocaleString()}</div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold">{ex.questions.length}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-teal-700">{subCount}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isLive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                          {isLive ? 'OPEN NOW' : nowTs < sMs ? 'SCHEDULED' : 'CLOSED'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-1 whitespace-nowrap">
                        {!isLive ? (
                          <button
                            type="button"
                            onClick={() => handleOpenExamNow(ex.id)}
                            className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700 cursor-pointer inline-flex items-center gap-1"
                            title="Open exam window right now for 3 hours"
                          >
                            <Play className="w-3 h-3" /> Open Now
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCloseExamNow(ex.id)}
                            className="px-2 py-1 rounded bg-amber-600 text-white text-[10px] font-bold hover:bg-amber-700 cursor-pointer inline-flex items-center gap-1"
                            title="Close exam submission window"
                          >
                            Close Now
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExamId(ex.id);
                            setActiveTab('questions');
                          }}
                          className="px-2 py-1 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold hover:bg-indigo-100 cursor-pointer"
                        >
                          Questions
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExamId(ex.id);
                            setActiveTab('results');
                          }}
                          className="px-2 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold hover:bg-teal-100 cursor-pointer"
                        >
                          Results
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteExam({ id: ex.id, name: `${ex.courseName} (${ex.testTitle})` })}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                          title="Delete exam"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: UPLOAD QUESTIONS, OPTIONS & CORRECT ANSWER */}
      {activeTab === 'questions' && selectedExam && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BookMarked className="w-5 h-5 text-indigo-700" />
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Editing Question Bank For</span>
                <select
                  value={selectedExam.id}
                  onChange={e => setSelectedExamId(e.target.value)}
                  className="font-bold text-sm text-slate-900 bg-transparent focus:outline-none border-b border-indigo-300"
                >
                  {onlineExams.map(ex => (
                    <option key={ex.id} value={ex.id}>
                      {ex.courseName} — {ex.testTitle} ({ex.questions.length} MCQs)
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleOpenExamNow(selectedExam.id)}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" /> Activate Exam Window Now (3h)
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Single Question Form */}
            <form onSubmit={handleAddSingleQuestion} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h3 className="font-serif font-bold text-base text-slate-900">Add Single MCQ (Question + 4 Options + Correct Key)</h3>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Question Statement</label>
                <textarea
                  rows={2}
                  required
                  value={newQ.questionText}
                  onChange={e => setNewQ({ ...newQ, questionText: e.target.value })}
                  placeholder="Enter MCQ question..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input type="text" required placeholder="Option A" value={newQ.optionA} onChange={e => setNewQ({ ...newQ, optionA: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                <input type="text" required placeholder="Option B" value={newQ.optionB} onChange={e => setNewQ({ ...newQ, optionB: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                <input type="text" required placeholder="Option C" value={newQ.optionC} onChange={e => setNewQ({ ...newQ, optionC: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                <input type="text" required placeholder="Option D" value={newQ.optionD} onChange={e => setNewQ({ ...newQ, optionD: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-emerald-700 block mb-1">Correct Option</label>
                  <select
                    value={newQ.correctOption}
                    onChange={e => setNewQ({ ...newQ, correctOption: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-emerald-400 bg-emerald-50 text-xs font-bold text-emerald-900"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Marks</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newQ.marks}
                    onChange={e => setNewQ({ ...newQ, marks: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold cursor-pointer">
                + Add Question to Exam
              </button>
            </form>

            {/* Bulk File / Text Uploader */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-base text-slate-900">Bulk Upload Questions (.txt / Paste)</h3>
                <button type="button" onClick={fillSampleBulk} className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer">
                  Load Sample Rows
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Format per line: <code className="bg-slate-100 px-1 rounded">Question | Option A | Option B | Option C | Option D | Correct(A/B/C/D) | Marks</code>
              </p>
              <input type="file" accept=".txt,.csv" onChange={handleFileUpload} className="text-xs block w-full text-slate-600" />
              <textarea
                rows={5}
                value={bulkText}
                onChange={e => setBulkText(e.target.value)}
                placeholder="Paste questions here..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
              <button
                type="button"
                onClick={handleParseBulkUpload}
                className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" /> Import Bulk Questions
              </button>
            </div>
          </div>

          {/* Existing Uploaded Questions with Correct Answer Highlight */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-3">
              Uploaded Questions &amp; Answer Key ({selectedExam.questions.length})
            </h3>
            <div className="space-y-3">
              {selectedExam.questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-slate-900">
                      Q{idx + 1}. {q.questionText}{' '}
                      <span className="text-indigo-700 font-mono">({q.marks} Marks)</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteQuestionFromExam(selectedExam.id, q.id)}
                      className="text-rose-600 hover:bg-rose-50 p-1 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-2.5">
                    {(['A', 'B', 'C', 'D'] as const).map(optKey => {
                      const val = q[`option${optKey}`];
                      const isCorrect = q.correctOption === optKey;
                      return (
                        <div
                          key={optKey}
                          className={`p-2 rounded border ${
                            isCorrect
                              ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold'
                              : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="font-mono mr-1.5">{optKey}:</span>
                          {val}
                          {isCorrect && <span className="ml-1.5 text-[10px] text-emerald-800">(Correct Key)</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TEACHER VIEW OF STUDENT SUBMISSIONS, SELECTED ANSWERS & PRINT RESULTS */}
      {activeTab === 'results' && selectedExam && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Select Subject Exam Result Sheet</span>
              <select
                value={selectedExam.id}
                onChange={e => setSelectedExamId(e.target.value)}
                className="font-bold text-sm text-slate-900 bg-transparent focus:outline-none border-b border-indigo-300"
              >
                {onlineExams.map(ex => (
                  <option key={ex.id} value={ex.id}>
                    {ex.courseName} — {ex.testTitle} ({onlineExamSubmissions.filter(s => s.examId === ex.id).length} Submissions)
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={triggerPrint}
              className="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" /> Print Subject Result Gazette
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <PrintHeader
              documentTitle={`University of Potohar — Online Examination Result Sheet (${selectedExam.courseName})`}
              referenceNo={`UOP/FAC-OEX/${selectedExam.courseCode}`}
              department={`Instructor: ${selectedExam.teacherName} • ${selectedExam.testTitle}`}
            />

            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900">
                  {selectedExam.courseName} — {selectedExam.testTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  Instructor: <strong>{selectedExam.teacherName}</strong> &bull; Total Submissions: <strong>{examSubmissions.length}</strong>
                </p>
              </div>
            </div>

            {examSubmissions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                No students have submitted this examination yet. Once a student submits, their marks and full answer sheet appear here automatically.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border border-slate-200">
                  <thead className="bg-slate-50 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 border-r border-slate-200">Sr#</th>
                      <th className="py-2.5 px-3 border-r border-slate-200">Roll No</th>
                      <th className="py-2.5 px-3 border-r border-slate-200">Student Name</th>
                      <th className="py-2.5 px-3 border-r border-slate-200">Submitted Time</th>
                      <th className="py-2.5 px-3 border-r border-slate-200 text-center">Marks</th>
                      <th className="py-2.5 px-3 border-r border-slate-200 text-center">Percentage</th>
                      <th className="py-2.5 px-3 text-center no-print">Inspect Answers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {examSubmissions.map((sub, i) => {
                      const pct = sub.totalMarks > 0 ? Math.round((sub.score / sub.totalMarks) * 100) : 0;
                      return (
                        <tr key={sub.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 border-r border-slate-200">{i + 1}</td>
                          <td className="py-2.5 px-3 border-r border-slate-200 font-mono font-bold text-indigo-800">{sub.studentRollNo}</td>
                          <td className="py-2.5 px-3 border-r border-slate-200 font-bold text-slate-900">{sub.studentName}</td>
                          <td className="py-2.5 px-3 border-r border-slate-200 text-slate-600">{new Date(sub.submittedAt).toLocaleString()}</td>
                          <td className="py-2.5 px-3 border-r border-slate-200 text-center font-mono font-black text-emerald-700">
                            {sub.score} / {sub.totalMarks}
                          </td>
                          <td className="py-2.5 px-3 border-r border-slate-200 text-center font-bold">{pct}%</td>
                          <td className="py-2.5 px-3 text-center no-print">
                            <button
                              type="button"
                              onClick={() => setInspectingSubmission(sub)}
                              className="px-3 py-1 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold text-[11px] hover:bg-indigo-100 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> View Answers
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Teacher Answer-by-Answer Inspection Modal */}
      {inspectingSubmission && selectedExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="p-5 bg-gradient-to-r from-[#1e1b4b] to-[#1d4ed8] text-white flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-base">
                  Answer Script Review: {inspectingSubmission.studentName} ({inspectingSubmission.studentRollNo})
                </h3>
                <p className="text-xs text-indigo-200">
                  {selectedExam.courseName} &bull; Score: {inspectingSubmission.score} / {inspectingSubmission.totalMarks}
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={triggerPrint}
                  className="px-3 py-1.5 rounded bg-white/20 hover:bg-white/30 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Script
                </button>
                <button
                  type="button"
                  onClick={() => setInspectingSubmission(null)}
                  className="p-1.5 rounded hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              {selectedExam.questions.map((q, idx) => {
                const chosen = inspectingSubmission.answers[q.id];
                const isRight = chosen === q.correctOption;
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-xl border ${
                      isRight ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-bold text-slate-900">
                        Q{idx + 1}. {q.questionText}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded font-bold shrink-0 inline-flex items-center gap-1 ${
                          isRight ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isRight ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {isRight ? `+${q.marks}` : '0'} / {q.marks}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-4 text-[11px]">
                      <span>
                        <strong>Student Selected:</strong>{' '}
                        <span className={isRight ? 'text-emerald-800 font-bold' : 'text-rose-700 font-bold'}>
                          {chosen ? `${chosen} — ${q[`option${chosen}`]}` : 'Not Answered'}
                        </span>
                      </span>
                      <span>
                        <strong>Correct Answer Key:</strong>{' '}
                        <span className="text-emerald-800 font-bold">
                          {q.correctOption} — {q[`option${q.correctOption}`]}
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteExam)}
        onClose={() => setConfirmDeleteExam(null)}
        onConfirm={() => {
          if (confirmDeleteExam) {
            deleteOnlineExam(confirmDeleteExam.id);
            success('Exam Removed', `${confirmDeleteExam.name} deleted.`);
            setConfirmDeleteExam(null);
          }
        }}
        title="Delete Scheduled Exam"
        message={
          confirmDeleteExam
            ? `Permanently delete "${confirmDeleteExam.name}" and its question bank?`
            : ''
        }
        confirmText="Delete Exam"
        confirmVariant="danger"
      />
    </div>
  );
};
