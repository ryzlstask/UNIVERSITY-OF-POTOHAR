import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { Assignment, Course } from '../../types';
import { ClipboardList, Clock, Download, CheckCircle2, FileText, Upload } from 'lucide-react';

export const StudentAssignments: React.FC = () => {
  const { assignments, courses } = useUniversityData();
  const { success, warning } = useToast();

  const [submittedMap, setSubmittedMap] = useState<Record<string, { refUrl: string; submittedAt: string }>>(() => {
    try {
      return JSON.parse(localStorage.getItem('uop_student_assignments_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');

  const handleOpenSubmit = (asg: Assignment) => {
    setActiveAssignment(asg);
    setSubmissionUrl(submittedMap[asg.id]?.refUrl || '');
    setSubmissionNotes('');
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment || !submissionUrl.trim()) {
      warning('Submission Required', 'Please provide a document link, repository URL, or filename.');
      return;
    }
    const next = {
      ...submittedMap,
      [activeAssignment.id]: {
        refUrl: submissionUrl.trim(),
        submittedAt: new Date().toISOString().slice(0, 10)
      }
    };
    setSubmittedMap(next);
    localStorage.setItem('uop_student_assignments_v1', JSON.stringify(next));
    success('Solution Submitted', `${activeAssignment.courseCode}: ${activeAssignment.title} uploaded cleanly.`);
    setActiveAssignment(null);
  };

  const handleDownloadHandout = (c: Course) => {
    const content = `UNIVERSITY OF POTOHAR (UOP)\nOBE COURSE SYLLABUS & HANDOUT\n========================================\nCourse Code: ${c.code}\nCourse Title: ${c.title}\nDepartment: ${c.department}\nInstructor: ${c.instructorName}\nCredit Hours: ${c.creditHours}\nSchedule: ${c.schedule} (${c.classroom})\n\nOverview:\n${c.syllabusOverview}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.code}_OBE_Syllabus_Handout.txt`;
    a.click();
    URL.revokeObjectURL(url);
    success('Handout Downloaded', `Official OBE syllabus saved for ${c.code}.`);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Assignments &amp; Course Materials</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Submit homework solutions, project milestones, and download lecture slides and laboratory manuals.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-teal-700" /> Active Course Assignments
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map(asg => {
            const sub = submittedMap[asg.id];
            return (
              <div key={asg.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
                      {asg.courseCode}
                    </span>
                    <span className="text-xs font-bold text-slate-700">{asg.totalMarks} Marks</span>
                  </div>
                  <h3 className="font-serif text-sm font-bold text-slate-900 leading-snug">{asg.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{asg.description}</p>
                  <div className="pt-2 text-xs text-rose-600 font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Due Date: {formatDate(asg.dueDate)}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    {sub ? (
                      <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Turned in ({sub.submittedAt})
                      </span>
                    ) : (
                      `${asg.submittedCount} submissions`
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenSubmit(asg)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      sub
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-uop-navy hover:bg-uop-blue text-white'
                    }`}
                  >
                    {sub ? 'Update Submission' : 'Submit Solution'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-uop-blue" /> Downloadable Course Materials &amp; Syllabi
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {courses.slice(0, 6).map(c => (
            <div key={c.id} className="p-3.5 rounded-lg border border-slate-100 hover:bg-slate-50 flex items-center justify-between gap-3">
              <div>
                <span className="font-mono font-bold text-teal-800 text-[11px]">{c.code}</span>
                <h4 className="font-bold text-slate-800 mt-0.5">{c.title}</h4>
                <p className="text-slate-400 text-[11px]">Instructor: {c.instructorName}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadHandout(c)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Handouts
              </button>
            </div>
          ))}
        </div>
      </div>

      {activeAssignment && (
        <Modal
          isOpen={Boolean(activeAssignment)}
          onClose={() => setActiveAssignment(null)}
          title={`Submit Solution: ${activeAssignment.courseCode}`}
          subtitle={activeAssignment.title}
          maxWidth="md"
        >
          <form onSubmit={handleConfirmSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Solution Link or Uploaded File Reference
              </label>
              <input
                type="text"
                required
                value={submissionUrl}
                onChange={e => setSubmissionUrl(e.target.value)}
                placeholder="e.g. https://github.com/uop-student/assignment-solution.zip"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Notes for Course Instructor</label>
              <textarea
                rows={3}
                value={submissionNotes}
                onChange={e => setSubmissionNotes(e.target.value)}
                placeholder="Summary of implemented tasks, test environment, or observations..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveAssignment(null)}
                className="px-3 py-2 rounded-lg border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" /> Turn In Assignment
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
