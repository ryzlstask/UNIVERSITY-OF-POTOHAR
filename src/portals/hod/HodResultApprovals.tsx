import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { AssessmentMark } from '../../types';
import { Modal } from '../../components/common/Modal';
import { Award, CheckCircle2, XCircle, Clock, Check, X } from 'lucide-react';

export const HodResultApprovals: React.FC = () => {
  const { user } = useAuth();
  const { assessmentMarks, approveMarks, rejectMarks } = useUniversityData();
  const { success, warning } = useToast();

  const [selectedMark, setSelectedMark] = useState<AssessmentMark | null>(null);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  const handleApprove = (mark: AssessmentMark) => {
    // Connected Workflow 3: HOD approves result -> automatically publishes to Student Portal & updates CGPA!
    approveMarks(mark.id, user?.name || 'Prof. Dr. Mansoor Ahmed (HOD)');
    success(
      'Marks Formally Endorsed (Workflow 3)',
      `Approved ${mark.courseCode} grade for ${mark.studentName}. Results published immediately to student's semester transcript & CGPA updated.`
    );
  };

  const handleOpenReject = (mark: AssessmentMark) => {
    setSelectedMark(mark);
    setRejectRemarks('');
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMark) return;

    rejectMarks(selectedMark.id, rejectRemarks);
    setIsRejectModalOpen(false);
    warning('Marks Returned for Moderation', `Returned ${selectedMark.courseCode} assessment to course instructor with notes.`);
  };

  const columns: Column<AssessmentMark>[] = [
    {
      key: 'courseCode',
      header: 'Course Code',
      sortable: true,
      render: (m) => <span className="font-mono font-bold text-rose-900 bg-rose-50 px-2 py-0.5 rounded">{m.courseCode}</span>
    },
    {
      key: 'studentRollNo',
      header: 'Student Roll No',
      sortable: true,
      render: (m) => <span className="font-mono text-slate-800">{m.studentRollNo}</span>
    },
    {
      key: 'studentName',
      header: 'Student Name',
      sortable: true,
      render: (m) => <span className="font-bold text-slate-900">{m.studentName}</span>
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
      header: 'Total Score',
      sortable: true,
      render: (m) => <span className="font-extrabold text-slate-900">{m.totalScore}/100</span>
    },
    {
      key: 'letterGrade',
      header: 'Grade & GPA',
      sortable: true,
      render: (m) => (
        <span className="font-mono font-bold text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-800">
          {m.letterGrade} ({m.gpaPoint.toFixed(2)})
        </span>
      )
    },
    {
      key: 'status',
      header: 'Endorsement Status',
      sortable: true,
      render: (m) => {
        if (m.status === 'approved') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Endorsed
            </span>
          );
        }
        if (m.status === 'rejected') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
              Returned
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
            <Clock className="w-3.5 h-3.5" /> Awaiting HOD Endorsement
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'HOD Action (Workflow 3)',
      render: (m) => (
        <div className="flex items-center gap-1.5">
          {m.status !== 'approved' ? (
            <>
              <button
                onClick={() => handleApprove(m)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors"
                title="Endorse result and publish to student transcript"
              >
                <Check className="w-3.5 h-3.5" /> Approve
              </button>
              <button
                onClick={() => handleOpenReject(m)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-md transition-colors"
                title="Return to faculty with remarks"
              >
                <X className="w-3.5 h-3.5" /> Return
              </button>
            </>
          ) : (
            <span className="text-[11px] text-slate-400 font-mono">Endorsed</span>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Result Review &amp; Academic Endorsement</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Moderate OBE continuous assessment results submitted by faculty. Approving publishes to student transcripts (Connected to Workflow 3).
        </p>
      </div>

      <DataTable
        title="Departmental Assessment Endorsement Console"
        subtitle="Endorsement updates student cumulative grade point averages in real-time"
        data={assessmentMarks}
        columns={columns}
        searchPlaceholder="Search course code, student roll or name..."
        searchKeys={['courseCode', 'studentRollNo', 'studentName', 'submittedBy']}
        exportFilename="hod_assessment_approvals"
      />

      {isRejectModalOpen && selectedMark && (
        <Modal
          isOpen={isRejectModalOpen}
          onClose={() => setIsRejectModalOpen(false)}
          title={`Return Result for Moderation: ${selectedMark.courseCode}`}
          subtitle={`Student: ${selectedMark.studentName} (${selectedMark.studentRollNo})`}
          maxWidth="md"
        >
          <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Moderation Comments / Discrepancy Description
              </label>
              <textarea
                rows={3}
                required
                value={rejectRemarks}
                onChange={(e) => setRejectRemarks(e.target.value)}
                placeholder="Explain required grade moderation or re-evaluation for the instructor..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsRejectModalOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Return to Faculty
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
