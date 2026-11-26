import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { AcademicApplication } from '../../types';
import { formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { Send, CheckCircle2, Clock, XCircle, PlusCircle } from 'lucide-react';

export const StudentApplications: React.FC = () => {
  const { user } = useAuth();
  const { applications, submitApplication, students } = useUniversityData();
  const { success, warning } = useToast();

  const currentStudent = students.find(s => s.rollNo === user?.identifier || s.email === user?.email) || students[0];

  // Applications submitted by this student
  const studentApps = applications.filter(a => a.studentRollNo === currentStudent?.rollNo);

  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [appType, setAppType] = useState<AcademicApplication['type']>('Medical Leave');
  const [subject, setSubject] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !reason) {
      warning('Missing Details', 'Please enter subject and description of your request.');
      return;
    }

    // Connected Workflow 5: Submit application
    submitApplication({
      studentRollNo: currentStudent.rollNo,
      studentName: currentStudent.name,
      department: currentStudent.department,
      program: currentStudent.program,
      type: appType,
      subject,
      reason
    });

    setIsSubmitOpen(false);
    setSubject('');
    setReason('');
    success('Application Submitted', 'Your request has been routed to the Head of Department & Registrar for formal review.');
  };

  const columns: Column<AcademicApplication>[] = [
    {
      key: 'applicationNo',
      header: 'App No.',
      sortable: true,
      render: (a) => <span className="font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">{a.applicationNo}</span>
    },
    {
      key: 'type',
      header: 'Category',
      sortable: true,
      render: (a) => <span className="font-semibold text-slate-800">{a.type}</span>
    },
    {
      key: 'subject',
      header: 'Subject & Particulars',
      render: (a) => (
        <div>
          <span className="font-bold text-slate-900 block">{a.subject}</span>
          <p className="text-[11px] text-slate-500 line-clamp-1">{a.reason}</p>
        </div>
      )
    },
    {
      key: 'submissionDate',
      header: 'Date Submitted',
      sortable: true,
      render: (a) => <span>{formatDate(a.submissionDate)}</span>
    },
    {
      key: 'status',
      header: 'Status',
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
            <Clock className="w-3.5 h-3.5" /> Pending Review
          </span>
        );
      }
    },
    {
      key: 'remarks',
      header: 'Official Remarks',
      render: (a) => (
        <span className="text-[11px] text-slate-600 italic">
          {a.remarks || 'Awaiting committee resolution'}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Academic Applications &amp; Leaves</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit formal requests for medical exemptions, transcripts, semester pause, and monitor review decisions.
          </p>
        </div>

        <button
          onClick={() => setIsSubmitOpen(true)}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-uop-navy hover:bg-uop-blue rounded-lg transition-colors shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          Submit New Request
        </button>
      </div>

      {/* Applications Table */}
      <DataTable
        title="My Submitted Requests (Connected to Workflow 5)"
        subtitle="Track real-time endorsements and decisions made by the HOD and Registrar"
        data={studentApps}
        columns={columns}
        searchPlaceholder="Search application no or subject..."
        searchKeys={['applicationNo', 'type', 'subject']}
        exportFilename={`applications_${currentStudent?.rollNo}`}
      />

      {/* Submission Modal */}
      {isSubmitOpen && (
        <Modal
          isOpen={isSubmitOpen}
          onClose={() => setIsSubmitOpen(false)}
          title="Submit Academic Application"
          subtitle="All applications are routed directly to Department Head & Registrar"
          maxWidth="md"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Application Category
              </label>
              <select
                value={appType}
                onChange={(e) => setAppType(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800"
              >
                <option value="Medical Leave">Medical Exemption Leave</option>
                <option value="Official Transcript">Urgent Official Transcript Requisition</option>
                <option value="Semester Freeze">Semester Freeze Request</option>
                <option value="Course Withdrawal">Late Course Withdrawal</option>
                <option value="Degree Clearance">Final Degree Clearance</option>
                <option value="Hostel Requisition">University Hostel Requisition</option>
                <option value="Fee Installment">Scholarship / Fee Waiver Request</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Request for Medical Exemption due to illness"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Justification
              </label>
              <textarea
                required
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Provide comprehensive academic context, relevant dates, and details..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSubmitOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-uop-navy hover:bg-uop-blue rounded-lg shadow-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Submit to HOD
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
