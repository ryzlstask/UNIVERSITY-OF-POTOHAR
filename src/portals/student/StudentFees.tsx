import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { FeeVoucher } from '../../types';
import { formatPKR, formatDate, triggerPrint } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { PrintHeader } from '../../components/common/PrintHeader';
import { DollarSign, CheckCircle2, Clock, AlertTriangle, Printer, CreditCard } from 'lucide-react';

export const StudentFees: React.FC = () => {
  const { user } = useAuth();
  const { feeVouchers, recordFeePayment, students, submitApplication } = useUniversityData();
  const { success, warning } = useToast();

  const currentStudent = students.find(s => s.rollNo === user?.identifier || s.email === user?.email) || students[0];

  const studentVouchers = feeVouchers.filter(v => v.studentRollNo === currentStudent?.rollNo);
  const [selectedVoucher, setSelectedVoucher] = useState<FeeVoucher | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isScholarshipModalOpen, setIsScholarshipModalOpen] = useState(false);

  // Payment form state
  const [payMethod, setPayMethod] = useState<FeeVoucher['paymentMethod']>('Online Banking');
  const [transactionRef, setTransactionRef] = useState('');

  const handleOpenPay = (v: FeeVoucher) => {
    setSelectedVoucher(v);
    setTransactionRef(`TXN-${Math.floor(10000000 + Math.random() * 90000000)}`);
    setIsPayModalOpen(true);
  };

  const handleOpenPrint = (v: FeeVoucher) => {
    setSelectedVoucher(v);
    setIsPrintModalOpen(true);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVoucher) return;

    recordFeePayment(selectedVoucher.id, {
      paymentMethod: payMethod,
      transactionId: transactionRef
    });

    setIsPayModalOpen(false);
    success('Payment Recorded Successfully', `Voucher ${selectedVoucher.voucherNo} for ${formatPKR(selectedVoucher.totalAmount)} has been cleared and recorded.`);
  };

  const columns: Column<FeeVoucher>[] = [
    {
      key: 'voucherNo',
      header: 'Voucher Number',
      sortable: true,
      render: (v) => <span className="font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">{v.voucherNo}</span>
    },
    {
      key: 'semester',
      header: 'Semester',
      sortable: true,
      render: (v) => <span>Semester {v.semester}</span>
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortable: true,
      render: (v) => <span className="text-slate-800 font-semibold">{formatDate(v.dueDate)}</span>
    },
    {
      key: 'totalAmount',
      header: 'Amount (PKR)',
      sortable: true,
      render: (v) => <span className="font-bold text-slate-900">{formatPKR(v.totalAmount)}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (v) => {
        if (v.status === 'paid') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Paid
            </span>
          );
        }
        if (v.status === 'overdue') {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
              <AlertTriangle className="w-3.5 h-3.5" /> Overdue
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" /> Unpaid
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (v) => (
        <div className="flex items-center gap-2">
          {v.status !== 'paid' ? (
            <button
              onClick={() => handleOpenPay(v)}
              className="px-2.5 py-1 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors"
            >
              Pay Online
            </button>
          ) : (
            <span className="text-[11px] text-slate-400 font-mono">Paid: {formatDate(v.paidDate || '')}</span>
          )}
          <button
            onClick={() => handleOpenPrint(v)}
            className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100"
            title="View & Print Official Challan"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Fee Vouchers &amp; Financials</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Download official semester bank challans, pay fees online, and inspect HEC scholarship distributions.
          </p>
        </div>
      </div>

      {/* Financial Aid & Scholarship Information Box */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div>
          <h4 className="font-bold text-amber-950 text-sm">HEC Need-Based &amp; UOP Merit Scholarships</h4>
          <p className="text-amber-900 mt-0.5">
            Students with CGPA 3.50+ are eligible for 50% tuition waiver under the Vice Chancellor Endowment Fund.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsScholarshipModalOpen(true)}
          className="px-3 py-1.5 font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-colors shrink-0 cursor-pointer"
        >
          View Scholarship Guidelines
        </button>
      </div>

      {/* Fee Table */}
      <DataTable
        title="Semester Fee Vouchers (Connected to Workflow 4)"
        subtitle="All tuition fees, laboratory charges, and examination dues issued by the Finance Directorate"
        data={studentVouchers}
        columns={columns}
        searchPlaceholder="Search voucher no or semester..."
        searchKeys={['voucherNo', 'status']}
        exportFilename={`fees_${currentStudent?.rollNo}`}
      />

      {/* Online Payment Modal */}
      {isPayModalOpen && selectedVoucher && (
        <Modal
          isOpen={isPayModalOpen}
          onClose={() => setIsPayModalOpen(false)}
          title="Online Fee Payment Portal"
          subtitle={`Voucher No: ${selectedVoucher.voucherNo}`}
          maxWidth="md"
        >
          <form onSubmit={handleConfirmPayment} className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Tuition Fee:</span>
                <span className="font-bold text-slate-800">{formatPKR(selectedVoucher.tuitionFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Examination &amp; Library Dues:</span>
                <span className="font-bold text-slate-800">{formatPKR(selectedVoucher.examFee + selectedVoucher.libraryFee)}</span>
              </div>
              {selectedVoucher.lateFine > 0 && (
                <div className="flex justify-between text-rose-600">
                  <span>Late Fee Surcharge:</span>
                  <span className="font-bold">{formatPKR(selectedVoucher.lateFine)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-bold text-slate-900">Total Payable:</span>
                <span className="font-extrabold text-teal-800">{formatPKR(selectedVoucher.totalAmount)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Payment Channel
              </label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800"
              >
                <option value="Online Banking">Online Banking (1Link / Raast)</option>
                <option value="HBL 1Link">HBL Internet Banking</option>
                <option value="University Bank Counter">University Designated Bank Branch</option>
                <option value="Challan">Direct Bank Cash Deposit</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction Reference Number
              </label>
              <input
                type="text"
                required
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono font-bold text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg shadow-xs"
              >
                Confirm &amp; Record Payment
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Official Printable Bank Challan Modal */}
      {isPrintModalOpen && selectedVoucher && (
        <Modal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          title="Official Fee Challan Voucher"
          subtitle="Print 3-part bank deposit slip"
          maxWidth="2xl"
        >
          <div className="space-y-4">
            <PrintHeader
              documentTitle="University Bank Challan (Habib Bank Limited / 1Link)"
              department="Finance & Accounts Directorate"
              referenceNo={selectedVoucher.voucherNo}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs border border-slate-300 p-4 rounded-lg">
              <div className="border-r border-slate-200 pr-3 space-y-1.5">
                <span className="font-bold text-[10px] uppercase text-slate-400">Part 1: Bank Copy</span>
                <p><strong>Voucher:</strong> {selectedVoucher.voucherNo}</p>
                <p><strong>Student:</strong> {selectedVoucher.studentName}</p>
                <p><strong>Roll No:</strong> {selectedVoucher.studentRollNo}</p>
                <p><strong>Total:</strong> {formatPKR(selectedVoucher.totalAmount)}</p>
                <p className="text-[10px] text-slate-400">Due: {formatDate(selectedVoucher.dueDate)}</p>
              </div>
              <div className="border-r border-slate-200 pr-3 space-y-1.5">
                <span className="font-bold text-[10px] uppercase text-slate-400">Part 2: Accounts Copy</span>
                <p><strong>Voucher:</strong> {selectedVoucher.voucherNo}</p>
                <p><strong>Student:</strong> {selectedVoucher.studentName}</p>
                <p><strong>Roll No:</strong> {selectedVoucher.studentRollNo}</p>
                <p><strong>Total:</strong> {formatPKR(selectedVoucher.totalAmount)}</p>
                <p className="text-[10px] text-slate-400">Due: {formatDate(selectedVoucher.dueDate)}</p>
              </div>
              <div className="space-y-1.5">
                <span className="font-bold text-[10px] uppercase text-teal-800">Part 3: Student Copy</span>
                <p><strong>Voucher:</strong> {selectedVoucher.voucherNo}</p>
                <p><strong>Student:</strong> {selectedVoucher.studentName}</p>
                <p><strong>Roll No:</strong> {selectedVoucher.studentRollNo}</p>
                <p><strong>Total:</strong> {formatPKR(selectedVoucher.totalAmount)}</p>
                <p className="text-[10px] text-slate-400">Due: {formatDate(selectedVoucher.dueDate)}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 no-print">
              <button
                type="button"
                onClick={() => setIsPrintModalOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={triggerPrint}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-uop-navy hover:bg-uop-blue rounded-lg"
              >
                <Printer className="w-3.5 h-3.5" /> Print Challan
              </button>
            </div>
          </div>
        </Modal>
      )}

      {isScholarshipModalOpen && currentStudent && (
        <Modal
          isOpen={isScholarshipModalOpen}
          onClose={() => setIsScholarshipModalOpen(false)}
          title="HEC & UOP Scholarship Eligibility Guidelines"
          subtitle="Vice Chancellor Endowment & Merit Waiver Criteria"
          maxWidth="md"
        >
          <div className="space-y-4 text-xs text-slate-700">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p><strong>Student:</strong> {currentStudent.name} ({currentStudent.rollNo})</p>
              <p><strong>Current CGPA:</strong> <span className="font-mono font-bold text-teal-800">{currentStudent.cgpa.toFixed(2)} / 4.00</span></p>
              <p>
                <strong>Merit Eligibility:</strong>{' '}
                {currentStudent.cgpa >= 3.5 ? (
                  <span className="text-emerald-700 font-bold">Eligible for 50% VC Merit Waiver</span>
                ) : currentStudent.cgpa >= 3.0 ? (
                  <span className="text-sky-700 font-bold">Eligible for 25% Academic Grant</span>
                ) : (
                  <span className="text-amber-700 font-bold">Eligible for Need-Based Financial Aid Review</span>
                )}
              </p>
            </div>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Gold / VC Merit Tier (CGPA 3.75+):</strong> 75% tuition fee scholarship automatically endorsed.</li>
              <li><strong>Silver Merit Tier (CGPA 3.50–3.74):</strong> 50% tuition waiver subject to minimum 75% attendance.</li>
              <li><strong>HEC Need-Based &amp; Ehsaas Grant:</strong> Covers up to 100% tuition + stipend for verified deserving candidates.</li>
            </ul>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsScholarshipModalOpen(false)}
                className="px-3 py-2 rounded-lg border border-slate-200 font-semibold text-slate-600 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  submitApplication({
                    studentRollNo: currentStudent.rollNo,
                    studentName: currentStudent.name,
                    department: currentStudent.department,
                    program: currentStudent.program,
                    type: 'Fee Installment',
                    subject: `Tuition Scholarship / Waiver Request (CGPA ${currentStudent.cgpa.toFixed(2)})`,
                    reason: 'Applying under UOP VC Endowment / HEC Merit & Need-Based Financial Aid policy.'
                  });
                  setIsScholarshipModalOpen(false);
                  success('Scholarship Application Filed', 'Routed to Financial Aid Committee & Finance Directorate.');
                }}
                className="px-4 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer"
              >
                Apply for Scholarship Waiver
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
