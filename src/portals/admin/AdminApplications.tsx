import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { AcademicApplication } from '../../types';
import { formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { Send, CheckCircle2, XCircle, Clock, FileText } from 'lucide-react';

export const AdminApplications: React.FC = () => {
  const { user } = useAuth();
  const { applications, reviewApplication } = useUniversityData();
  const { success, warning } = useToast();

  const [selectedApp, setSelectedApp] = useState<AcademicApplication | null>(null);
  const [reviewAction, setReviewAction] = useState<'approved' | 'rejected'>('approved');
  const [remarks, setRemarks] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenReview = (app: AcademicApplication, action: 'approved' | 'rejected') => {
    setSelectedApp(app);
    setReviewAction(action);
    setRemarks(action === 'approved' ? 'Approved by Registrar Office.' : 'Rejected due to incomplete verification.');
    setIsModalOpen(true);
  };

  const handleConfirmReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    // Connected Workflow 5: Admin reviews & updates application
    reviewApplication(selectedApp.id, reviewAction, remarks, user?.name || 'Malik Zahid Hussain (Registrar)');
    setIsModalOpen(false);
    success(
      `Application ${reviewAction === 'approved' ? 'Approved' : 'Rejected'} (Workflow 5)`,
      `Status updated for ${selectedApp.applicationNo} (${selectedApp.studentName}). Student can now see the resolution in their portal.`
    );
  };

  const columns: Column<AcademicApplication>[] = [
    {
      key: 'applicationNo',
      header: 'App No',
      sortable: true,
      render: (a) => <span className="font-mono font-bold text-uop-navy bg-slate-100 px-2 py-0.5 rounded">{a.applicationNo}</span>
    },
    {
      key: 'studentRollNo',
      header: 'Student',
      sortable: true,
      render: (a) => (
        <div>
          <span className="font-bold text-slate-900 block">{a.studentName}</span>
          <span className="font-mono text-xs text-slate-500">{a.studentRollNo}</span>
        </div>
      )
    },
    {
      key: 'type',
      header: 'Request Type',
      sortable: true,
      render: (a) => <span className="font-semibold text-slate-800">{a.type}</span>
    },
    {
      key: 'subject',
      header: 'Subject & Reason',
      render: (a) => (
        <div className="max-w-xs">
          <span className="font-bold text-slate-800 line-clamp-1">{a.subject}</span>
          <p className="text-[11px] text-slate-500 line-clamp-1">{a.reason}</p>
        </div>
      )
    },
    {
      key: 'submissionDate',
      header: 'Submitted',
      sortable: true,
      render: (a) => <span>{formatDate(a.submissionDate)}</span>
    },
    {
      key: 'status',
      header: 'Current Status',
      sortable: true,
      render: (a) => {
        if (a.status === 'approved') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Approved
            </span>
          );
        }
        if (a.status === 'rejected') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
              <XCircle className="w-3.5 h-3.5" /> Rejected
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Registrar Action',
      render: (a) => (
        <div className="flex items-center gap-2">
          {a.status === 'pending' || a.status === 'under_review' ? (
            <>
              <button
                onClick={() => handleOpenReview(a, 'approved')}
                className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md transition-colors"
              >
                Approve
              </button>
              <button
                onClick={() => handleOpenReview(a, 'rejected')}
                className="px-2.5 py-1 text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors"
              >
                Reject
              </button>
            </>
          ) : (
            <span className="text-[11px] text-slate-500 italic">{a.reviewedBy || 'Decided'}</span>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Student Academic Applications Review</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Process official transcript requests, medical leaves, and semester freeze petitions submitted by students (Workflow 5).
        </p>
      </div>

      <DataTable
        title="Incoming Student Applications Queue"
        subtitle="Connected to student portals. Approvals update transcript eligibility and exam clearances."
        data={applications}
        columns={columns}
        searchPlaceholder="Search application no, student name or roll..."
        searchKeys={['applicationNo', 'studentName', 'studentRollNo', 'type', 'subject']}
        exportFilename="uop_academic_applications"
      />

      {isModalOpen && selectedApp && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Review Application: ${selectedApp.applicationNo}`}
          subtitle={`Student: ${selectedApp.studentName} (${selectedApp.studentRollNo})`}
          maxWidth="md"
        >
          <form onSubmit={handleConfirmReview} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
              <p><strong>Category:</strong> {selectedApp.type}</p>
              <p><strong>Subject:</strong> {selectedApp.subject}</p>
              <p><strong>Detailed Reason:</strong> {selectedApp.reason}</p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Official Resolution Remarks / Endorsement Note
              </label>
              <textarea
                rows={3}
                required
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-1.5 font-semibold text-white rounded-lg ${
                  reviewAction === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm {reviewAction === 'approved' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
