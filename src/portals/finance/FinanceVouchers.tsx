import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { FeeVoucher } from '../../types';
import { formatPKR, formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { Receipt, PlusCircle, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

export const FinanceVouchers: React.FC = () => {
  const { feeVouchers, generateFeeVoucher, verifyFeeVoucher, students } = useUniversityData();
  const { success, warning } = useToast();

  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [selectedStudentRoll, setSelectedStudentRoll] = useState('UOP-STU-2026-001');
  const [semester, setSemester] = useState(5);
  const [tuitionFee, setTuitionFee] = useState(75000);
  const [examFee, setExamFee] = useState(5000);
  const [libraryFee, setLibraryFee] = useState(3000);
  const [sportsFee, setSportsFee] = useState(2500);
  const [dueDate, setDueDate] = useState('2026-03-15');

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find(s => s.rollNo === selectedStudentRoll);
    if (!stu) return;

    const totalAmount = Number(tuitionFee) + Number(examFee) + Number(libraryFee) + Number(sportsFee);

    // Connected Workflow 4: Finance generates fee voucher -> student sees voucher in student portal!
    const newVoucher = generateFeeVoucher({
      studentRollNo: stu.rollNo,
      studentName: stu.name,
      program: stu.program,
      semester: Number(semester),
      academicYear: '2025–2026',
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate,
      tuitionFee: Number(tuitionFee),
      examFee: Number(examFee),
      libraryFee: Number(libraryFee),
      sportsFee: Number(sportsFee),
      lateFine: 0,
      totalAmount
    });

    setIsGenerateOpen(false);
    success(
      'Fee Voucher Generated (Workflow 4)',
      `Voucher ${newVoucher.voucherNo} for ${stu.name} (${formatPKR(totalAmount)}) has been created and is now visible on their Student Portal.`
    );
  };

  const handleVerify = (voucherId: string, voucherNo: string) => {
    verifyFeeVoucher(voucherId);
    success('Payment Verified', `Voucher ${voucherNo} marked as verified and settled in Treasury.`);
  };

  const columns: Column<FeeVoucher>[] = [
    {
      key: 'voucherNo',
      header: 'Voucher No',
      sortable: true,
      render: (v) => <span className="font-mono font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded">{v.voucherNo}</span>
    },
    {
      key: 'studentRollNo',
      header: 'Student Roll No',
      sortable: true,
      render: (v) => <span className="font-mono text-slate-700">{v.studentRollNo}</span>
    },
    {
      key: 'studentName',
      header: 'Student Name',
      sortable: true,
      render: (v) => <span className="font-bold text-slate-900">{v.studentName}</span>
    },
    {
      key: 'semester',
      header: 'Semester',
      sortable: true,
      render: (v) => <span>Sem {v.semester}</span>
    },
    {
      key: 'totalAmount',
      header: 'Amount (PKR)',
      sortable: true,
      render: (v) => <span className="font-bold text-slate-900">{formatPKR(v.totalAmount)}</span>
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortable: true,
      render: (v) => <span>{formatDate(v.dueDate)}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (v) => {
        if (v.status === 'paid') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Paid
            </span>
          );
        }
        if (v.status === 'pending_verification') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
              Pending Check
            </span>
          );
        }
        if (v.status === 'overdue') {
          return (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
              Overdue
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" /> Unpaid
          </span>
        );
      }
    },
    {
      key: 'actions',
      header: 'Action',
      render: (v) => (
        v.status !== 'paid' ? (
          <button
            onClick={() => handleVerify(v.id, v.voucherNo)}
            className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors"
          >
            Mark Paid
          </button>
        ) : (
          <span className="text-[11px] text-slate-400 font-mono">Cleared</span>
        )
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Fee Voucher Generation &amp; Collection</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Issue semester fee challans and reconcile online bank payments (Connected to Workflow 4).
          </p>
        </div>

        <button
          onClick={() => setIsGenerateOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg shadow-xs"
        >
          <PlusCircle className="w-4 h-4" /> Generate Fee Voucher (Workflow 4)
        </button>
      </div>

      <DataTable
        title="University Fee Vouchers Registry"
        subtitle="Connected to Student Portal. When generated here, students can view and pay immediately."
        data={feeVouchers}
        columns={columns}
        searchPlaceholder="Search voucher no, roll no or student name..."
        searchKeys={['voucherNo', 'studentRollNo', 'studentName', 'status']}
        exportFilename="uop_fee_vouchers"
      />

      {isGenerateOpen && (
        <Modal
          isOpen={isGenerateOpen}
          onClose={() => setIsGenerateOpen(false)}
          title="Generate Semester Fee Voucher (Workflow 4)"
          subtitle="Issues official bank challan in PKR and updates student account"
          maxWidth="md"
        >
          <form onSubmit={handleGenerate} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Select Student</label>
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Semester</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={semester}
                  onChange={(e) => setSemester(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Tuition Fee (PKR)</label>
                <input
                  type="number"
                  step="1000"
                  value={tuitionFee}
                  onChange={(e) => setTuitionFee(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Exam Fee (PKR)</label>
                <input
                  type="number"
                  step="500"
                  value={examFee}
                  onChange={(e) => setExamFee(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Library Fee (PKR)</label>
                <input
                  type="number"
                  value={libraryFee}
                  onChange={(e) => setLibraryFee(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Sports &amp; Lab (PKR)</label>
                <input
                  type="number"
                  value={sportsFee}
                  onChange={(e) => setSportsFee(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 font-bold"
                />
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-950">Total Challan Amount:</span>
              <span className="font-extrabold text-sm text-emerald-900">
                {formatPKR(Number(tuitionFee) + Number(examFee) + Number(libraryFee) + Number(sportsFee))}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsGenerateOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg"
              >
                Generate Voucher
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
