import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import {
  initialChartOfAccounts,
  initialJournalEntries,
  initialBudgets,
  initialFixedAssets,
  JournalEntry,
  ChartAccount
} from '../../data/erpData';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { formatPKR, triggerPrint } from '../../utils/formatters';
import {
  Settings,
  BookOpen,
  FileSpreadsheet,
  Landmark,
  PieChart,
  Building,
  FileCheck,
  Receipt,
  Plus,
  Printer,
  CheckCircle2
} from 'lucide-react';

export const FinanceErpModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('gl');
  const { feeVouchers, verifyFeeVoucher } = useUniversityData();
  const { success, error: toastError } = useToast();

  const [coa] = useState<ChartAccount[]>(initialChartOfAccounts);
  const [journals, setJournals] = useState<JournalEntry[]>(initialJournalEntries);
  const [budgets] = useState(initialBudgets);
  const [assets] = useState(initialFixedAssets);

  // Double-entry Journal state
  const [debitAcct, setDebitAcct] = useState('1010');
  const [creditAcct, setCreditAcct] = useState('4010');
  const [jeAmount, setJeAmount] = useState(250000);
  const [jeDesc, setJeDesc] = useState('');
  const [costCenter, setCostCenter] = useState('CC-FIN-01 (Central)');

  // Period closing lock state
  const [periodClosed, setPeriodClosed] = useState(false);

  const tabs: ErpTab[] = [
    { id: 'setup', label: 'Financial Setup (CoA & Fiscal)', icon: Settings },
    { id: 'gl', label: 'General Ledger & Trial Balance', icon: BookOpen, badge: 'DR=CR' },
    { id: 'arap', label: 'AR & AP', icon: FileSpreadsheet },
    { id: 'bank', label: 'Cash, Bank & Tax', icon: Landmark },
    { id: 'budget', label: 'Budget, Fund & Grants', icon: PieChart },
    { id: 'assets', label: 'Fixed Assets', icon: Building },
    { id: 'closing', label: 'Period Closing & Statements', icon: FileCheck },
    { id: 'student-fin', label: 'Receipts, Refunds & Student Fin', icon: Receipt }
  ];

  const handlePostJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (debitAcct === creditAcct) {
      toastError('Invalid Double-Entry', 'Debit and Credit accounts cannot be identical.');
      return;
    }
    if (jeAmount <= 0 || !jeDesc.trim()) {
      toastError('Invalid Entry', 'Please provide a positive PKR amount and narration.');
      return;
    }

    const vNo = `JV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const drName = coa.find(c => c.code === debitAcct)?.name || debitAcct;
    const crName = coa.find(c => c.code === creditAcct)?.name || creditAcct;
    const today = new Date().toISOString().split('T')[0];

    const drEntry: JournalEntry = {
      id: `je_${Date.now()}_1`,
      voucherNo: vNo,
      date: today,
      accountCode: debitAcct,
      accountName: drName,
      costCenter,
      description: jeDesc,
      debit: jeAmount,
      credit: 0,
      status: 'Posted',
      postedBy: 'Finance Controller'
    };
    const crEntry: JournalEntry = {
      id: `je_${Date.now()}_2`,
      voucherNo: vNo,
      date: today,
      accountCode: creditAcct,
      accountName: crName,
      costCenter,
      description: jeDesc,
      debit: 0,
      credit: jeAmount,
      status: 'Posted',
      postedBy: 'Finance Controller'
    };

    setJournals([drEntry, crEntry, ...journals]);
    setJeDesc('');
    success('Journal Voucher Posted', `${vNo} balanced for ${formatPKR(jeAmount)} (Dr = Cr).`);
  };

  const totalDebit = journals.reduce((acc, j) => acc + j.debit, 0);
  const totalCredit = journals.reduce((acc, j) => acc + j.credit, 0);

  return (
    <ErpModuleShell
      domainNumber="09"
      title="Finance & Accounting Enterprise Suite (PKR)"
      subtitle="IFRS-aligned General Ledger, Chart of Accounts, Cost Centers, AR/AP, Bank Reconciliation, Budget Control, Fixed Assets, and Student Finance."
      icon={Landmark}
      accentColor="#065f46"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        <button
          type="button"
          onClick={triggerPrint}
          className="px-3 py-1.5 rounded-lg bg-white/15 border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Print Financial Report
        </button>
      }
    >
      {activeTab === 'setup' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Active Fiscal Year</span>
              <p className="font-serif font-bold text-base text-slate-900 mt-1">FY 2025–2026 (Jul–Jun)</p>
              <span className="inline-block mt-2 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Open for Posting</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Active Cost Centers</span>
              <p className="font-serif font-bold text-base text-slate-900 mt-1">12 Academic &amp; Admin Centers</p>
              <span className="inline-block mt-2 text-slate-600">CC-FIN-01, CC-CS-02, CC-ORIC-03...</span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="text-slate-400 font-bold uppercase text-[10px]">Auto-Posting Rules</span>
              <p className="font-serif font-bold text-base text-slate-900 mt-1">1Link &amp; Payroll Integrated</p>
              <span className="inline-block mt-2 text-emerald-700 font-bold">Real-time Sub-Ledger Sync</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-3">Master Chart of Accounts (CoA)</h3>
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Code</th>
                  <th className="py-2.5 px-3">Account Title</th>
                  <th className="py-2.5 px-3">Account Class</th>
                  <th className="py-2.5 px-3">Normal Balance</th>
                  <th className="py-2.5 px-3 text-right">Current Ledger Balance (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {coa.map((c) => (
                  <tr key={c.code} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">{c.code}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{c.name}</td>
                    <td className="py-2.5 px-3">{c.type}</td>
                    <td className="py-2.5 px-3">{c.normalBalance}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">{formatPKR(c.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'gl' && (
        <div className="space-y-5">
          <form onSubmit={handlePostJournal} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" /> Post Balanced Double-Entry Journal Voucher
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Debit Account (Dr)</label>
                <select value={debitAcct} onChange={(e) => setDebitAcct(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                  {coa.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Credit Account (Cr)</label>
                <select value={creditAcct} onChange={(e) => setCreditAcct(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                  {coa.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cost Center</label>
                <select value={costCenter} onChange={(e) => setCostCenter(e.target.value)} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                  <option>CC-FIN-01 (Central)</option>
                  <option>CC-CS-02 (Computer Science)</option>
                  <option>CC-ORIC-03 (Research)</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Amount (PKR)</label>
                <input type="number" min={100} value={jeAmount} onChange={(e) => setJeAmount(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Narration</label>
                <input type="text" required value={jeDesc} onChange={(e) => setJeDesc(e.target.value)} placeholder="e.g. Lab Equipment Purchase" className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-slate-50" />
              </div>
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer">
              Post Balanced Voucher to GL
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif font-bold text-base text-slate-900">General Ledger Journal Register</h3>
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Total Dr: {formatPKR(totalDebit)} = Total Cr: {formatPKR(totalCredit)}
              </span>
            </div>
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Voucher #</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-3">Narration</th>
                  <th className="py-2.5 px-3 text-right">Debit (PKR)</th>
                  <th className="py-2.5 px-3 text-right">Credit (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {journals.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">{j.voucherNo}</td>
                    <td className="py-2.5 px-3 font-mono">{j.date}</td>
                    <td className="py-2.5 px-3 font-semibold">{j.accountCode} — {j.accountName}</td>
                    <td className="py-2.5 px-3 text-slate-600">{j.description}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{j.debit > 0 ? formatPKR(j.debit) : '—'}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{j.credit > 0 ? formatPKR(j.credit) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'arap' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-slate-900">Accounts Receivable (Student Tuition AR)</h3>
            <p className="text-slate-500">Total Pending Student Receivables: <strong className="text-rose-700 font-mono">{formatPKR(18450000)}</strong></p>
            <div className="space-y-2">
              {feeVouchers.slice(0, 4).map(v => (
                <div key={v.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block">{v.studentName} ({v.voucherNo})</span>
                    <span className="text-slate-500">Due: {v.dueDate}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">{formatPKR(v.totalAmount)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-slate-900">Accounts Payable (Vendor Invoices AP)</h3>
            <p className="text-slate-500">Approved Vendor Liabilities: <strong className="text-amber-700 font-mono">{formatPKR(12400000)}</strong></p>
            {[
              { vendor: 'Dell Pakistan Enterprise Systems', inv: 'INV-9921', due: '2026-12-05', amt: 6200000 },
              { vendor: 'IESCO Commercial Grid Supply', inv: 'BILL-NOV-26', due: '2026-11-30', amt: 2850000 },
              { vendor: 'Oxford University Press Pakistan', inv: 'OUP-4412', due: '2026-12-10', amt: 1450000 }
            ].map(ap => (
              <div key={ap.inv} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">{ap.vendor}</span>
                  <span className="text-slate-500 font-mono">{ap.inv} &bull; Due {ap.due}</span>
                </div>
                <button type="button" onClick={() => success('AP Payment Scheduled', `Cheque/IBFT queued for ${ap.vendor}`)} className="px-2.5 py-1 rounded bg-emerald-700 text-white font-bold cursor-pointer">
                  Pay {formatPKR(ap.amt)}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'bank' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            { bank: 'Habib Bank Limited (HBL) — Main Collection A/C', acct: '0042-79014822-03', balance: 145800000, taxWht: 4210000 },
            { bank: 'Meezan Bank Islamic — Endowment & Waqf Fund', acct: '0301-01048921-11', balance: 62500000, taxWht: 0 },
            { bank: 'National Bank of Pakistan (NBP) — HEC Grants A/C', acct: '3104-88210442-01', balance: 28900000, taxWht: 1120000 }
          ].map(b => (
            <div key={b.acct} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">Reconciled Today</span>
              <h4 className="font-bold text-sm text-slate-900">{b.bank}</h4>
              <p className="font-mono text-slate-500">IBAN/A/C: {b.acct}</p>
              <p className="text-xl font-black font-mono text-emerald-800 pt-2">{formatPKR(b.balance)}</p>
              <p className="text-[11px] text-slate-500">FBR WHT Deducted YTD: <strong>{formatPKR(b.taxWht)}</strong></p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'budget' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">Annual Budget, Funds &amp; Grant Utilization (FY 2025–26)</h3>
          <div className="space-y-4 text-xs">
            {budgets.map(b => {
              const pct = Math.round((b.utilizedAmount / b.allocatedAmount) * 100);
              return (
                <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <span className="font-bold text-sm text-slate-900">{b.costCenter}</span>
                      <span className="ml-2 px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-bold text-[10px]">{b.category}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-800">
                      Utilized {formatPKR(b.utilizedAmount)} / {formatPKR(b.allocatedAmount)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'assets' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Fixed Asset Register &amp; Depreciation Schedule</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Asset Tag</th>
                <th className="py-2.5 px-3">Asset Description</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3 text-right">Acquisition Cost</th>
                <th className="py-2.5 px-3 text-center">Dep. Rate</th>
                <th className="py-2.5 px-3 text-right">Net Book Value (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {assets.map(a => (
                <tr key={a.id}>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">{a.assetTag}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{a.name}</td>
                  <td className="py-2.5 px-3">{a.location}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{formatPKR(a.costPKR)}</td>
                  <td className="py-2.5 px-3 text-center font-mono">{a.depreciationRate}%</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatPKR(a.netBookValuePKR)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'closing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-slate-900">Statement of Financial Position (Balance Sheet)</h3>
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex justify-between"><span>Total Current &amp; Cash Assets</span><strong className="font-mono">{formatPKR(226750000)}</strong></div>
              <div className="flex justify-between"><span>Property, Plant &amp; Equipment (Net)</span><strong className="font-mono">{formatPKR(680000000)}</strong></div>
              <div className="flex justify-between border-t pt-2 text-sm font-black text-emerald-800"><span>Total Assets</span><span className="font-mono">{formatPKR(906750000)}</span></div>
              <div className="flex justify-between pt-2"><span>Total Liabilities &amp; Payables</span><strong className="font-mono">{formatPKR(36900000)}</strong></div>
              <div className="flex justify-between"><span>Endowment, Capital &amp; Retained Surplus</span><strong className="font-mono">{formatPKR(869850000)}</strong></div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900">Fiscal Period Closing Control</h3>
            <p className="text-slate-600">Locking the accounting period freezes historical journal postings for external HEC / AGPR statutory audit.</p>
            <button
              type="button"
              onClick={() => {
                setPeriodClosed(!periodClosed);
                success(periodClosed ? 'Period Re-opened' : 'Period Soft-Closed', 'November 2026 accounting period state updated.');
              }}
              className={`px-4 py-2.5 rounded-lg font-bold text-white cursor-pointer ${periodClosed ? 'bg-amber-600' : 'bg-emerald-700'}`}
            >
              {periodClosed ? 'Re-Open November 2026 Period' : 'Execute Month-End Period Close'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'student-fin' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Student Receipts, Verification &amp; Security Refunds</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Voucher #</th>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3 text-right">Amount (PKR)</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {feeVouchers.map(v => (
                <tr key={v.id}>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-800">{v.voucherNo}</td>
                  <td className="py-2.5 px-3 font-bold">{v.studentName} ({v.studentRollNo})</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">{formatPKR(v.totalAmount)}</td>
                  <td className="py-2.5 px-3 capitalize font-bold">{v.status.replace('_', ' ')}</td>
                  <td className="py-2.5 px-3 text-right">
                    {v.status === 'pending_verification' ? (
                      <button type="button" onClick={() => { verifyFeeVoucher(v.id); success('Receipt Verified', `${v.voucherNo} cleared.`); }} className="px-2.5 py-1 rounded bg-emerald-700 text-white font-bold cursor-pointer">
                        Verify Receipt
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ErpModuleShell>
  );
};
