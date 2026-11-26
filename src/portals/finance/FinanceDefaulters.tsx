import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { FeeVoucher } from '../../types';
import { formatPKR, formatDate } from '../../utils/formatters';
import { Send, CheckCircle2 } from 'lucide-react';

export const FinanceDefaulters: React.FC = () => {
  const { feeVouchers } = useUniversityData();
  const { success } = useToast();
  const [remindedIds, setRemindedIds] = useState<Record<string, boolean>>({});

  const defaulters = feeVouchers.filter(v => v.status === 'unpaid' || v.status === 'overdue');

  const handleIssueReminder = (v: FeeVoucher) => {
    setRemindedIds(prev => ({ ...prev, [v.id]: true }));
    success('Reminder Notice Dispatched', `SMS & official challan alert queued for ${v.studentName} (${v.studentRollNo}).`);
  };

  const columns: Column<FeeVoucher>[] = [
    {
      key: 'voucherNo',
      header: 'Voucher No',
      sortable: true,
      render: (v) => <span className="font-mono font-bold text-rose-900 bg-rose-50 px-2 py-0.5 rounded">{v.voucherNo}</span>
    },
    {
      key: 'studentRollNo',
      header: 'Roll No',
      sortable: true,
      render: (v) => <span className="font-mono font-bold text-slate-800">{v.studentRollNo}</span>
    },
    {
      key: 'studentName',
      header: 'Student Name',
      sortable: true,
      render: (v) => <span className="font-bold text-slate-900">{v.studentName}</span>
    },
    {
      key: 'dueDate',
      header: 'Overdue Since',
      sortable: true,
      render: (v) => <span className="text-rose-700 font-semibold">{formatDate(v.dueDate)}</span>
    },
    {
      key: 'totalAmount',
      header: 'Outstanding (PKR)',
      sortable: true,
      render: (v) => <span className="font-extrabold text-slate-900">{formatPKR(v.totalAmount)}</span>
    },
    {
      key: 'actions',
      header: 'Action',
      render: (v) =>
        remindedIds[v.id] ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
            <CheckCircle2 className="w-3.5 h-3.5" /> Notice Sent
          </span>
        ) : (
          <button
            type="button"
            onClick={() => handleIssueReminder(v)}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors cursor-pointer"
          >
            <Send className="w-3 h-3" /> Issue Reminder
          </button>
        )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Outstanding Dues &amp; Defaulter Monitoring</h1>
        <p className="text-xs text-slate-500 mt-0.5">Students with outstanding tuition fees past due dates.</p>
      </div>

      <DataTable
        title="Fee Defaulters Ledger"
        subtitle="Overdue accounts subject to examination roll slip holds"
        data={defaulters}
        columns={columns}
        searchPlaceholder="Search roll no or student name..."
        searchKeys={['voucherNo', 'studentRollNo', 'studentName']}
        exportFilename="uop_fee_defaulters"
      />
    </div>
  );
};
