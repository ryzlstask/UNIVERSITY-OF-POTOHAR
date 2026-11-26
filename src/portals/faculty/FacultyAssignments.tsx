import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { Assignment } from '../../types';
import { formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { ClipboardList, PlusCircle, Clock, CheckCircle2 } from 'lucide-react';

export const FacultyAssignments: React.FC = () => {
  const { assignments, courses, students } = useUniversityData();
  const { success, warning } = useToast();

  const [localAssignments, setLocalAssignments] = useState(assignments);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [courseCode, setCourseCode] = useState('CS-201');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [totalMarks, setTotalMarks] = useState(20);
  const [dueDate, setDueDate] = useState('2026-12-15');
  const [gradingAssignment, setGradingAssignment] = useState<Assignment | null>(null);
  const [gradeMap, setGradeMap] = useState<Record<string, number>>({});

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      warning('Missing Details', 'Please complete title and assignment description.');
      return;
    }

    const courseObj = courses.find(c => c.code === courseCode);
    const newAsg: Assignment = {
      id: `asg_${Date.now()}`,
      courseCode,
      courseTitle: courseObj?.title || 'Data Structures',
      title,
      description,
      totalMarks: Number(totalMarks),
      dueDate,
      submittedCount: 0,
      totalStudents: courseObj?.enrolledStudents || 58,
      status: 'active'
    };

    setLocalAssignments(prev => [newAsg, ...prev]);
    setIsCreateOpen(false);
    setTitle('');
    setDescription('');
    success('Assignment Created', `Published ${title} for ${courseCode}. Available on Student Portal.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Assignment Management &amp; Creation</h1>
          <p className="text-xs text-slate-500 mt-0.5">Author homework tasks, project milestones, and evaluate student submissions.</p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors shadow-xs"
        >
          <PlusCircle className="w-4 h-4" /> Create New Assignment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {localAssignments.map(asg => (
          <div key={asg.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded">
                  {asg.courseCode}
                </span>
                <span className="text-xs font-bold text-slate-700">{asg.totalMarks} Points</span>
              </div>
              <h3 className="font-serif text-sm font-bold text-slate-900">{asg.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-3">{asg.description}</p>
              <div className="pt-2 text-xs text-slate-600 flex items-center justify-between">
                <span className="text-rose-600 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Due: {formatDate(asg.dueDate)}
                </span>
                <span className="font-bold text-slate-800">{asg.submittedCount} / {asg.totalStudents} turned in</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Active Intake
              </span>
              <button
                type="button"
                onClick={() => setGradingAssignment(asg)}
                className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
              >
                Grade Submissions
              </button>
            </div>
          </div>
        ))}
      </div>

      {isCreateOpen && (
        <Modal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          title="Create Course Assignment"
          subtitle="Publish assignment task to enrolled students"
          maxWidth="md"
        >
          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Select Course</label>
              <select
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              >
                <option value="CS-201">CS-201: Data Structures &amp; Algorithms</option>
                <option value="CS-101">CS-101: Introduction to Computing</option>
                <option value="CS-401">CS-401: Artificial Intelligence &amp; ML</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Assignment Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Assignment 4: Graph Dijkstra Implementation"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Total Marks</label>
                <input
                  type="number"
                  min="5"
                  max="50"
                  required
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Detailed Description &amp; Instructions</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide problem formulation, constraints, test cases, and deliverables..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg"
              >
                Publish Assignment
              </button>
            </div>
          </form>
        </Modal>
      )}

      {gradingAssignment && (
        <Modal
          isOpen={Boolean(gradingAssignment)}
          onClose={() => setGradingAssignment(null)}
          title={`Submissions Gradebook: ${gradingAssignment.courseCode}`}
          subtitle={`${gradingAssignment.title} (Max ${gradingAssignment.totalMarks} Points)`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <tr>
                    <th className="p-2.5">Roll No</th>
                    <th className="p-2.5">Student Name</th>
                    <th className="p-2.5">Submission Ref</th>
                    <th className="p-2.5 text-center">Score / {gradingAssignment.totalMarks}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.slice(0, 5).map(stu => {
                    const key = `${gradingAssignment.id}_${stu.rollNo}`;
                    const score = gradeMap[key] ?? Math.max(0, gradingAssignment.totalMarks - 2);
                    return (
                      <tr key={stu.id}>
                        <td className="p-2.5 font-mono font-bold text-indigo-800">{stu.rollNo}</td>
                        <td className="p-2.5 font-semibold text-slate-900">{stu.name}</td>
                        <td className="p-2.5 font-mono text-[11px] text-slate-500">submitted_{stu.rollNo}.pdf</td>
                        <td className="p-2.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={gradingAssignment.totalMarks}
                            value={score}
                            onChange={e =>
                              setGradeMap(prev => ({
                                ...prev,
                                [key]: Math.min(gradingAssignment.totalMarks, Math.max(0, Number(e.target.value)))
                              }))
                            }
                            className="w-16 px-2 py-1 rounded border border-slate-300 text-center font-mono font-bold"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGradingAssignment(null)}
                className="px-3 py-2 rounded-lg border border-slate-200 font-semibold text-slate-600 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  success('Assignment Grades Saved', `Marks saved for ${gradingAssignment.courseCode}: ${gradingAssignment.title}.`);
                  setGradingAssignment(null);
                }}
                className="px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white font-bold cursor-pointer"
              >
                Save All Grades
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
