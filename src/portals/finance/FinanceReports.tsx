import React from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { formatPKR, triggerPrint } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import { TrendingUp, Printer, FileText } from 'lucide-react';

export const FinanceReports: React.FC = () => {
  const { feeVouchers } = useUniversityData();

  const totalTuition = feeVouchers.reduce((sum, v) => sum + v.tuitionFee, 0);
  const totalExams = feeVouchers.reduce((sum, v) => sum + v.examFee, 0);
  const totalLibrary = feeVouchers.reduce((sum, v) => sum + v.libraryFee, 0);
  const totalSports = feeVouchers.reduce((sum, v) => sum + v.sportsFee, 0);
  const totalGross = feeVouchers.reduce((sum, v) => sum + v.totalAmount, 0);

  const totalCollected = feeVouchers.filter(v => v.status === 'paid').reduce((sum, v) => sum + v.totalAmount, 0);
  const totalReceivables = feeVouchers.filter(v => v.status !== 'paid').reduce((sum, v) => sum + v.totalAmount, 0);

  return (
    <div className="space-y-6">
      <PrintHeader
        documentTitle="University Financial Statements & Fee Audit Summary"
        department="Finance & Accounts Directorate"
        referenceNo="UOP/FIN/AUDIT/2026"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 no-print">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Financial Statements &amp; Audit Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">Comprehensive institutional fee revenue, collections, and treasury balance sheet.</p>
        </div>

        <button
          onClick={triggerPrint}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" /> Print Fiscal Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Gross Billed Invoices</span>
          <p className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{formatPKR(totalGross)}</p>
          <span className="text-xs text-slate-500">Total Spring 2026 Invoiced</span>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Liquid Receipts</span>
          <p className="font-serif text-2xl sm:text-3xl font-extrabold text-emerald-800 mt-1">{formatPKR(totalCollected)}</p>
          <span className="text-xs text-emerald-700 font-semibold">Realized Bank Deposits</span>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Outstanding Receivables</span>
          <p className="font-serif text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1">{formatPKR(totalReceivables)}</p>
          <span className="text-xs text-rose-600 font-semibold">To be recovered</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900">Revenue Ledger Breakdown (PKR)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-[11px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="p-3">Fee Head / Component</th>
                <th className="p-3">Account Code</th>
                <th className="p-3">Amount (PKR)</th>
                <th className="p-3">Share (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-3 font-bold text-slate-900">Academic Tuition Fees</td>
                <td className="p-3 font-mono">UOP-ACC-4001</td>
                <td className="p-3 font-mono font-bold text-slate-900">{formatPKR(totalTuition)}</td>
                <td className="p-3">{((totalTuition / totalGross) * 100).toFixed(1)}%</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-900">Examination &amp; Assessment Dues</td>
                <td className="p-3 font-mono">UOP-ACC-4002</td>
                <td className="p-3 font-mono font-bold text-slate-900">{formatPKR(totalExams)}</td>
                <td className="p-3">{((totalExams / totalGross) * 100).toFixed(1)}%</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-900">Library &amp; Research Journals Fund</td>
                <td className="p-3 font-mono">UOP-ACC-4003</td>
                <td className="p-3 font-mono font-bold text-slate-900">{formatPKR(totalLibrary)}</td>
                <td className="p-3">{((totalLibrary / totalGross) * 100).toFixed(1)}%</td>
              </tr>
              <tr>
                <td className="p-3 font-bold text-slate-900">Sports, Labs &amp; Student Welfare</td>
                <td className="p-3 font-mono">UOP-ACC-4004</td>
                <td className="p-3 font-mono font-bold text-slate-900">{formatPKR(totalSports)}</td>
                <td className="p-3">{((totalSports / totalGross) * 100).toFixed(1)}%</td>
              </tr>
              <tr className="bg-slate-50 font-extrabold text-slate-900">
                <td className="p-3" colSpan={2}>Gross Cumulative Total (PKR)</td>
                <td className="p-3 font-mono text-emerald-900">{formatPKR(totalGross)}</td>
                <td className="p-3">100.0%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
