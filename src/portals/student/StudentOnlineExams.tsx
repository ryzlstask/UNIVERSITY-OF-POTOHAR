import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { OnlineExam, OnlineExamSubmission } from '../../types';
import { triggerPrint } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import {
  PlayCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Printer,
  Maximize2,
  X,
  FileCheck2
} from 'lucide-react';

const formatExamDate = (isoOrLocal: string) => {
  if (!isoOrLocal) return { date: '-', time: '-' };
  const d = new Date(isoOrLocal);
  if (isNaN(d.getTime())) return { date: isoOrLocal, time: '' };
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return { date, time };
};

export const StudentOnlineExams: React.FC = () => {
  const { user } = useAuth();
  const { onlineExams, onlineExamSubmissions, students, submitOnlineExam } = useUniversityData();
  const { success, error: toastError, warning } = useToast();

  const studentRoll = user?.identifier || 'S24-0151';
  const studentRecord = students.find(s => s.rollNo === studentRoll) || students[0];
  const studentName = user?.name || studentRecord?.name || 'Talha khan';
  const fatherName = studentRecord?.guardianName || 'Umara khan';
  const programName = studentRecord?.program === 'BSSE'
    ? 'Bachelor of Science in Software Engineering'
    : studentRecord?.program || 'Bachelor of Science in Software Engineering';

  // Live clock tick (every 15s) to accurately evaluate exam Start / End windows
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowTs(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  // Exam Runner State (maintalha flow)
  const [activeExam, setActiveExam] = useState<OnlineExam | null>(null);
  const [runnerPhase, setRunnerPhase] = useState<'start_prompt' | 'in_progress'>('start_prompt');
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [examStartedAt, setExamStartedAt] = useState<number>(0);

  // Modals inside runner
  const [showFullscreenWarning, setShowFullscreenWarning] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [submissionCodeInput, setSubmissionCodeInput] = useState('');
  const [verifyAttempts, setVerifyAttempts] = useState(0);
  const [verifyError, setVerifyError] = useState('');

  // Post-submission / View Result modal (copy.html result detail)
  const [viewingSubmission, setViewingSubmission] = useState<{
    exam: OnlineExam;
    submission: OnlineExamSubmission;
  } | null>(null);

  const publishedExams = onlineExams.filter(e => e.isPublished);

  const getSubmissionForExam = (examId: string) =>
    onlineExamSubmissions.find(s => s.examId === examId && s.studentRollNo === studentRoll);

  // Finalize & Submit Quiz into UniversityDataContext
  const finalizeSubmission = useCallback(
    (codeUsed?: string) => {
      if (!activeExam) return;
      const elapsedSec = Math.max(1, Math.round((Date.now() - examStartedAt) / 1000));
      const result = submitOnlineExam({
        examId: activeExam.id,
        studentRollNo: studentRoll,
        studentName,
        fatherName,
        program: programName,
        section: 'A',
        answers,
        submissionCodeUsed: codeUsed,
        timeTakenSeconds: elapsedSec
      });

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      const finishedExam = activeExam;
      setActiveExam(null);
      setShowVerifyModal(false);
      setShowSubmitConfirm(false);
      setShowFullscreenWarning(false);
      setViewingSubmission({ exam: finishedExam, submission: result });
      success('Examination Submitted', `Scored ${result.score} / ${result.totalMarks} marks.`);
    },
    [activeExam, answers, examStartedAt, fatherName, programName, studentName, studentRoll, submitOnlineExam, success]
  );

  // Countdown timer during active exam
  useEffect(() => {
    if (!activeExam || runnerPhase !== 'in_progress') return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          warning('Time Expired', 'Your exam timer finished and your paper has been auto-submitted.');
          finalizeSubmission('AUTO-TIMEOUT');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, runnerPhase, finalizeSubmission, warning]);

  // Monitor fullscreen change while quiz is in progress (matching maintalha)
  useEffect(() => {
    if (!activeExam || runnerPhase !== 'in_progress') return;
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setShowFullscreenWarning(true);
      } else {
        setShowFullscreenWarning(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [activeExam, runnerPhase]);

  const handleOpenStartPrompt = (exam: OnlineExam) => {
    if (!exam.questions || exam.questions.length === 0) {
      toastError('No Questions Uploaded', 'Faculty has not added MCQs to this examination yet.');
      return;
    }
    setActiveExam(exam);
    setRunnerPhase('start_prompt');
    setCurrentQIdx(0);
    setAnswers({});
    setSecondsLeft(exam.durationMinutes * 60);
    setSubmissionCodeInput('');
    setVerifyAttempts(0);
    setVerifyError('');
  };

  const handleEnterQuiz = () => {
    document.documentElement.requestFullscreen?.().catch(() => {
      // Safe fallback if fullscreen blocked in embedded preview
    });
    setExamStartedAt(Date.now());
    setRunnerPhase('in_progress');
  };

  const handleReenterFullscreen = () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    setShowFullscreenWarning(false);
  };

  const handleVerifyAndFinish = () => {
    if (!activeExam) return;
    const clean = submissionCodeInput.replace(/\D/g, '');
    if (clean.length !== 6) {
      setVerifyError('Please enter a valid 6-digit code.');
      return;
    }
    if (activeExam.submissionCode && activeExam.submissionCode.length === 6 && clean !== activeExam.submissionCode) {
      const nextAttempts = verifyAttempts + 1;
      setVerifyAttempts(nextAttempts);
      setVerifyError(`Incorrect Submission Code. Please ask your invigilator (Attempts: ${nextAttempts} / 3).`);
      if (nextAttempts >= 3) {
        warning('Max Verification Attempts', 'Auto-submitting paper after 3 attempts.');
        finalizeSubmission(clean);
      }
      return;
    }
    finalizeSubmission(clean);
  };

  // Timer formatting
  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  // Render full-screen maintalha exam runner if active
  if (activeExam) {
    if (runnerPhase === 'start_prompt') {
      return (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 font-sans select-none">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">Ready to Start the Quiz?</h2>
              <button
                type="button"
                onClick={() => setActiveExam(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Cancel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                Please click the button below to start the quiz in full-screen mode. You will not be able to exit until you finish the quiz.
              </p>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                <p><strong>Course:</strong> {activeExam.courseCode} — {activeExam.courseName}</p>
                <p><strong>Examination:</strong> {activeExam.testTitle}</p>
                <p><strong>Teacher:</strong> {activeExam.teacherName}</p>
                <p><strong>Questions:</strong> {activeExam.questions.length} MCQs &bull; <strong>Duration:</strong> {activeExam.durationMinutes} Minutes</p>
                {activeExam.submissionCode && (
                  <p className="text-amber-700 font-semibold"><strong>Note:</strong> 6-Digit Submission Code required on submit.</p>
                )}
              </div>
            </div>
            <div className="px-5 py-4 border-t border-slate-200 flex justify-end gap-2 bg-slate-50">
              <button
                type="button"
                onClick={() => setActiveExam(null)}
                className="px-4 py-2.5 rounded-md border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Back to List
              </button>
              <button
                type="button"
                onClick={handleEnterQuiz}
                className="px-5 py-2.5 rounded-md bg-[#118bdc] hover:bg-[#0d73b8] text-white text-xs font-bold shadow cursor-pointer flex items-center gap-1.5"
              >
                <Maximize2 className="w-4 h-4" /> Start Quiz
              </button>
            </div>
          </div>
        </div>
      );
    }

    const totalQuestions = activeExam.questions.length;
    const currentQ = activeExam.questions[currentQIdx];
    const progressPercent = ((currentQIdx + 1) / totalQuestions) * 100;
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

    const optionsList: { letter: 'A' | 'B' | 'C' | 'D'; text: string }[] = [
      { letter: 'A', text: currentQ.optionA },
      { letter: 'B', text: currentQ.optionB },
      { letter: 'C', text: currentQ.optionC },
      { letter: 'D', text: currentQ.optionD }
    ];

    return (
      <div className="fixed inset-0 z-50 bg-[#eceff6] overflow-y-auto font-sans select-none">
        {/* Maintalha Blue Header */}
        <div
          className="px-4 py-5 shadow-[0_15px_20px_rgba(0,0,0,0.28)]"
          style={{
            background: 'linear-gradient(0deg, #0e5ea7 0%, rgba(0, 125, 161, 1) 100%)'
          }}
        >
          {/* Student Information Box (.user--fromation) */}
          <div className="max-w-md mx-auto flex gap-4 border border-white/25 bg-[#58caff]/15 backdrop-blur-md shadow-[0_0_12px_rgba(0,0,0,0.3)] p-4 rounded-lg text-white">
            <div className="w-14 h-16 rounded-2xl border-2 border-white overflow-hidden shrink-0 shadow-[0_0_6px_#fff] bg-gradient-to-tr from-sky-900 to-indigo-900 flex items-center justify-center font-extrabold text-lg">
              {studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="text-xs border-l border-white/25 pl-3 space-y-1 flex-1 min-w-0">
              <p className="border-b border-dashed border-white/25 pb-0.5 truncate"><strong>Name:</strong> {studentName}</p>
              <p className="border-b border-dashed border-white/25 pb-0.5 truncate"><strong>Father Name:</strong> {fatherName}</p>
              <p className="border-b border-dashed border-white/25 pb-0.5 truncate"><strong>Roll No:</strong> {studentRoll}</p>
              <p className="border-b border-dashed border-white/25 pb-0.5 truncate"><strong>Program:</strong> {programName}</p>
              <p className="border-b border-dashed border-white/25 pb-0.5 truncate"><strong>Course:</strong> {activeExam.courseName}</p>
              <p className="truncate"><strong>Section:</strong> A</p>
            </div>
          </div>

          {/* Circular Progress Ring + Digital Timer */}
          <div className="flex items-center justify-center gap-5 mt-5">
            <div className="w-16 h-16 shrink-0 relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="transparent" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="transparent"
                  stroke="#b2f5ea"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
                {currentQIdx + 1}/{totalQuestions}
              </span>
            </div>

            <div className="flex items-center px-3 py-2 border border-white/25 bg-[#58caff]/15 rounded-lg text-white">
              <div className="text-center w-12">
                <div className="text-2xl font-semibold leading-none">{hrs}</div>
                <span className="text-[10px] text-slate-200 tracking-wider">HOURS</span>
              </div>
              <span className="text-2xl font-bold pb-3">:</span>
              <div className="text-center w-12">
                <div className="text-2xl font-semibold leading-none">{String(mins).padStart(2, '0')}</div>
                <span className="text-[10px] text-slate-200 tracking-wider">MIN</span>
              </div>
              <span className="text-2xl font-bold pb-3">:</span>
              <div className="text-center w-12">
                <div className="text-2xl font-semibold leading-none">{String(secs).padStart(2, '0')}</div>
                <span className="text-[10px] text-slate-200 tracking-wider">SEC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Main Content */}
        <div className="max-w-xl mx-auto px-4 py-6">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-slate-900">
              Question {currentQIdx + 1} of {totalQuestions}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Marks: {currentQ.marks} &bull; Answered: {Object.keys(answers).length} / {totalQuestions}
            </p>
          </div>

          {/* Blue Question Box */}
          <div className="mt-4 mb-6 p-4 sm:p-5 bg-[#1c67bd] text-white text-center font-semibold text-base sm:text-lg rounded-md shadow-md">
            {currentQ.questionText}
          </div>

          {/* 4 Answer Option Cards matching maintalha */}
          <div className="space-y-4">
            {optionsList.map(opt => {
              const isSelected = answers[currentQ.id] === opt.letter;
              return (
                <button
                  key={opt.letter}
                  type="button"
                  onClick={() => setAnswers(prev => ({ ...prev, [currentQ.id]: opt.letter }))}
                  className={`w-full text-left p-2.5 min-h-[76px] rounded-md flex items-center gap-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0e5ea7] text-white border-2 border-[#45b188] shadow-[0_0_0_3px_#d8d8d8]'
                      : 'bg-[#f5f5f5] hover:bg-white text-slate-900 border-2 border-[#e5e5e5]'
                  }`}
                >
                  <span className="w-14 h-14 rounded flex items-center justify-center bg-white text-[#003366] border-2 border-[#e7e7e8] font-extrabold text-2xl shrink-0">
                    {opt.letter}
                  </span>
                  <span className="text-base sm:text-lg font-medium">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Question Palette Jump Strip */}
          <div className="mt-6 flex flex-wrap justify-center gap-1.5">
            {activeExam.questions.map((q, idx) => {
              const isAns = Boolean(answers[q.id]);
              const isCurr = idx === currentQIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentQIdx(idx)}
                  className={`w-8 h-8 rounded text-xs font-bold transition-all cursor-pointer ${
                    isCurr
                      ? 'bg-[#0e5ea7] text-white ring-2 ring-[#45b188]'
                      : isAns
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Navigation Footer Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              disabled={currentQIdx === 0}
              onClick={() => setCurrentQIdx(prev => Math.max(0, prev - 1))}
              className="px-6 py-4 rounded bg-[#0e5ea7] disabled:opacity-40 text-white font-bold text-sm uppercase flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            {currentQIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQIdx(prev => Math.min(totalQuestions - 1, prev + 1))}
                className="px-6 py-4 rounded bg-[#0e5ea7] text-white font-bold text-sm uppercase flex items-center gap-2 cursor-pointer"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="px-7 py-4 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm uppercase cursor-pointer shadow-lg"
              >
                Submit Quiz
              </button>
            )}
          </div>
        </div>

        {/* Fullscreen Enforcement Warning Modal */}
        {showFullscreenWarning && (
          <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-7 max-w-sm w-full text-center space-y-4 shadow-2xl">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">We Noticed Something!</h2>
              <p className="text-sm text-slate-600">
                Please return to fullscreen mode to continue the quiz.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleReenterFullscreen}
                  className="w-full py-2.5 rounded-md bg-[#7066e0] text-white font-bold text-sm cursor-pointer"
                >
                  Re-enter Fullscreen
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullscreenWarning(false)}
                  className="text-xs text-slate-400 hover:text-slate-600 underline cursor-pointer"
                >
                  Continue in Windowed Mode
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-7 max-w-sm w-full text-center space-y-4 shadow-2xl">
              <AlertTriangle className="w-12 h-12 text-sky-500 mx-auto" />
              <h2 className="text-xl font-bold text-slate-900">Exam Submission?</h2>
              <p className="text-sm text-slate-600">
                Are you sure you want to submit the quiz? ({Object.keys(answers).length} of {totalQuestions} answered)
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-5 py-2.5 rounded bg-slate-300 text-slate-800 font-bold text-sm cursor-pointer"
                >
                  No, cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSubmitConfirm(false);
                    setShowVerifyModal(true);
                  }}
                  className="px-5 py-2.5 rounded bg-[#0e5ea7] text-white font-bold text-sm cursor-pointer"
                >
                  Yes, continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 6-Digit Exam Submission Code Modal */}
        {showVerifyModal && (
          <div className="fixed inset-0 z-[70] bg-black flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-sm w-full overflow-hidden shadow-2xl">
              <div className="bg-[#0da53a] text-white py-3 px-4 text-center font-bold text-base">
                Exam Submission Code
              </div>
              <div className="p-5 space-y-4 text-center">
                <input
                  type="text"
                  maxLength={6}
                  value={submissionCodeInput}
                  onChange={e => {
                    setSubmissionCodeInput(e.target.value.replace(/\D/g, ''));
                    setVerifyError('');
                  }}
                  placeholder="SUBMISSION CODE"
                  className="w-full text-center py-2.5 px-3 rounded border border-slate-300 text-xl font-bold tracking-widest focus:outline-none focus:border-emerald-600"
                />
                {!activeExam.submissionCode && (
                  <p className="text-[11px] text-slate-500">
                    No proctor PIN set by faculty — enter any 6 digits (e.g. <strong>123456</strong>) to verify submission.
                  </p>
                )}
                {verifyError && <p className="text-xs text-rose-600 font-semibold">{verifyError}</p>}
                <p className="text-xs text-slate-500">Attempts used: {verifyAttempts} / 3</p>
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowVerifyModal(false);
                      setShowSubmitConfirm(true);
                    }}
                    className="px-5 py-2.5 rounded bg-slate-400 text-white font-bold text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyAndFinish}
                    className="px-5 py-2.5 rounded bg-[#429e59] hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
                  >
                    Verify &amp; Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default View: copy.html "Online Quizzes/Examinations" Table
  return (
    <div className="space-y-4 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h4 className="text-xl font-bold text-slate-900">Online Quizzes/Examinations</h4>
        <span className="text-xs text-slate-500 font-medium">
          Student: <strong className="text-slate-900">{studentName}</strong> (<span className="font-mono text-teal-800 font-bold">{studentRoll}</span>)
        </span>
      </div>

      {/* Main Card matching copy.html */}
      <div className="rounded-xl border border-slate-300/80 bg-white shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08)] overflow-hidden">
        <div
          className="py-3 px-4 sm:px-5 text-white font-bold text-sm tracking-wide flex items-center justify-between"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span>List of Quizzes/Examinations</span>
          <span className="text-[11px] bg-white/15 px-2.5 py-0.5 rounded font-semibold">
            {publishedExams.length} Scheduled Tests
          </span>
        </div>

        <div className="p-4 sm:p-5 overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 border-r border-slate-200 w-12">Sr#</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Course Name</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Teacher Name</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Test Title</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Exam Start</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Exam End</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {publishedExams.map((exam, idx) => {
                const startFmt = formatExamDate(exam.startDateTime);
                const endFmt = formatExamDate(exam.endDateTime);
                const startMs = new Date(exam.startDateTime).getTime();
                const endMs = new Date(exam.endDateTime).getTime();
                const existingSub = getSubmissionForExam(exam.id);

                const isOpenNow = nowTs >= startMs && nowTs <= endMs;
                const isUpcoming = nowTs < startMs;

                return (
                  <tr key={exam.id} className={idx % 2 === 0 ? 'bg-white hover:bg-sky-50/50' : 'bg-slate-50/50 hover:bg-sky-50/50'}>
                    <td className="py-3 px-3 border-r border-slate-200 font-medium">{idx + 1}</td>
                    <td className="py-3 px-3 border-r border-slate-200 font-semibold text-slate-900">
                      {exam.courseName}
                      <span className="block text-[10px] font-mono text-slate-400">{exam.courseCode}</span>
                    </td>
                    <td className="py-3 px-3 border-r border-slate-200 text-slate-700">{exam.teacherName}</td>
                    <td className="py-3 px-3 border-r border-slate-200">{exam.testTitle}</td>
                    <td className="py-3 px-3 border-r border-slate-200">
                      <div><strong>Date:</strong> {startFmt.date}</div>
                      <div><strong>Time:</strong> <span className="text-sky-700 font-medium">Begins: {startFmt.time}</span></div>
                    </td>
                    <td className="py-3 px-3 border-r border-slate-200">
                      <div><strong>Date:</strong> {endFmt.date}</div>
                      <div><strong>Time:</strong> <span className="text-slate-500">Closes: {endFmt.time}</span></div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {existingSub ? (
                        <div className="space-y-1">
                          <div className="font-extrabold text-slate-900 text-xs">
                            Marks: {existingSub.score}/{existingSub.totalMarks}
                          </div>
                          <button
                            type="button"
                            onClick={() => setViewingSubmission({ exam, submission: existingSub })}
                            className="px-2.5 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold hover:bg-teal-100 cursor-pointer inline-flex items-center gap-1"
                          >
                            <FileCheck2 className="w-3 h-3" /> Result Slip
                          </button>
                        </div>
                      ) : isOpenNow ? (
                        <button
                          type="button"
                          onClick={() => handleOpenStartPrompt(exam)}
                          className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" /> Start Exam
                        </button>
                      ) : isUpcoming ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 text-amber-800 font-bold text-[11px]">
                          <Clock className="w-3 h-3" /> Opens at {startFmt.time}
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-1 rounded bg-rose-600 text-white font-bold text-[11px]">
                          Test Not Available
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Result Slip Modal shown right after submit or on clicking "Result Slip" */}
      {viewingSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="p-5 bg-gradient-to-r from-[#1E2E47] to-[#13408B] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award className="w-6 h-6 text-amber-300" />
                <div>
                  <h3 className="font-bold text-base">Online Examination Result Slip</h3>
                  <p className="text-xs text-teal-100">
                    {viewingSubmission.exam.courseName} &bull; {viewingSubmission.exam.testTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingSubmission(null)}
                className="p-1.5 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <PrintHeader
                documentTitle="University of Potohar — Online Examination Score Report"
                referenceNo={`UOP/OEX/${viewingSubmission.submission.studentRollNo}`}
                department={viewingSubmission.exam.courseName}
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Marks Obtained</span>
                  <strong className="text-xl font-black text-emerald-900">
                    {viewingSubmission.submission.score} / {viewingSubmission.submission.totalMarks}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Percentage</span>
                  <strong className="text-xl font-black text-slate-900">
                    {viewingSubmission.submission.totalMarks > 0
                      ? Math.round((viewingSubmission.submission.score / viewingSubmission.submission.totalMarks) * 100)
                      : 0}%
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Teacher</span>
                  <strong className="text-xs font-bold text-slate-900 block mt-1">{viewingSubmission.exam.teacherName}</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Status</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Submitted
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <p><strong>Student Name:</strong> {viewingSubmission.submission.studentName}</p>
                <p><strong>Roll Number:</strong> {viewingSubmission.submission.studentRollNo}</p>
                <p><strong>Submitted At:</strong> {new Date(viewingSubmission.submission.submittedAt).toLocaleString()}</p>
                <p className="text-[11px] text-slate-500 pt-1">
                  Detailed response review is available directly to the subject teacher ({viewingSubmission.exam.teacherName}).
                </p>
              </div>

              <div className="flex justify-end gap-2 no-print">
                <button
                  type="button"
                  onClick={triggerPrint}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Result Slip
                </button>
                <button
                  type="button"
                  onClick={() => setViewingSubmission(null)}
                  className="px-5 py-2 rounded-lg bg-[#1E2E47] text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
