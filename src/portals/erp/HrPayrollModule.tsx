import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { formatPKR, triggerPrint } from '../../utils/formatters';
import {
  Users,
  GraduationCap,
  BookOpen,
  Star,
  Banknote,
  Printer,
  CheckCircle2
} from 'lucide-react';

export const HrPayrollModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profiles');
  const { faculty } = useUniversityData();
  const { success } = useToast();

  const [payrollMonth, setPayrollMonth] = useState('November 2026');
  const [payrollDisbursed, setPayrollDisbursed] = useState(false);

  const tabs: ErpTab[] = [
    { id: 'profiles', label: 'Faculty & Staff Profiles', icon: Users },
    { id: 'qualifications', label: 'Academic Qualifications', icon: GraduationCap },
    { id: 'allocation', label: 'Workload & Course Allocation', icon: BookOpen },
    { id: 'evaluation', label: 'Faculty Evaluation (QEC)', icon: Star },
    { id: 'payroll', label: 'General HR & Payroll (PKR)', icon: Banknote, badge: 'BPS/TTS' }
  ];

  const payrollRows = faculty.map((f, idx) => {
    const basicPay = f.designation === 'Professor' ? 320000 : f.designation === 'Associate Professor' ? 245000 : f.designation === 'Assistant Professor' ? 185000 : 125000;
    const allowances = Math.round(basicPay * 0.35);
    const taxDeduction = Math.round((basicPay + allowances) * 0.085);
    const netSalary = basicPay + allowances - taxDeduction;
    return {
      ...f,
      bpsScale: f.designation === 'Professor' ? 'TTS-I / BPS-21' : f.designation === 'Associate Professor' ? 'TTS-II / BPS-20' : 'BPS-19',
      basicPay,
      allowances,
      taxDeduction,
      netSalary,
      qecRating: (4.6 - idx * 0.12).toFixed(2)
    };
  });

  const totalNetPayroll = payrollRows.reduce((acc, r) => acc + r.netSalary, 0);

  return (
    <ErpModuleShell
      domainNumber="06"
      title="Faculty & Human Resource Management"
      subtitle="Complete HR lifecycle: academic credentials, HEC supervisor verification, course allocation, QEC evaluation scores, and monthly PKR payroll."
      icon={Users}
      accentColor="#3730a3"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'profiles' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Faculty &amp; Academic Staff Directory</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Emp ID</th>
                <th className="py-3 px-3">Full Name</th>
                <th className="py-3 px-3">Designation</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">Specialization</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {faculty.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-mono font-bold text-indigo-800">{f.employeeId}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{f.name}</td>
                  <td className="py-3 px-3">{f.designation}</td>
                  <td className="py-3 px-3">{f.department}</td>
                  <td className="py-3 px-3 text-slate-600">{f.specialization}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold capitalize">
                      {f.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'qualifications' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faculty.map((f) => (
            <div key={f.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">{f.name}</span>
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-bold">HEC Verified</span>
              </div>
              <p className="text-slate-600">Highest Degree: <strong className="text-slate-900">{f.qualification}</strong></p>
              <p className="text-slate-600">Research Domain: <strong>{f.specialization}</strong></p>
              <p className="text-slate-500 font-mono">Joined: {f.joiningDate} &bull; Approved PhD/MS Supervisor</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'allocation' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-xs">
          <h3 className="font-serif font-bold text-base text-slate-900">Faculty Teaching Workload &amp; Course Allocation</h3>
          <div className="space-y-3">
            {faculty.map((f) => (
              <div key={f.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{f.name}</span>
                  <span className="text-slate-500 block">{f.designation} &bull; {f.department}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {f.coursesAssigned.map(c => (
                    <span key={c} className="px-2.5 py-1 rounded bg-indigo-100 text-indigo-900 font-mono font-bold">{c}</span>
                  ))}
                  <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold">
                    {f.coursesAssigned.length * 3} Credit Hrs
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'evaluation' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">QEC Student Feedback &amp; Faculty Evaluation Summary</h3>
          <div className="space-y-3 text-xs">
            {payrollRows.map((r) => (
              <div key={r.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 text-sm block">{r.name}</span>
                  <span className="text-slate-500">{r.department} &bull; {r.designation}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-32 bg-slate-100 h-2.5 rounded-full overflow-hidden hidden sm:block">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(Number(r.qecRating) / 5) * 100}%` }} />
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-black font-mono flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {r.qecRating} / 5.0
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'payroll' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">University Payroll Register ({payrollMonth})</h3>
              <p className="text-xs text-slate-500">Total Monthly Net Disbursement: <strong className="text-emerald-700 font-mono">{formatPKR(totalNetPayroll)}</strong></p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <select value={payrollMonth} onChange={(e) => setPayrollMonth(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold">
                <option>November 2026</option>
                <option>October 2026</option>
                <option>September 2026</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setPayrollDisbursed(true);
                  success('Payroll Posted to General Ledger', `${formatPKR(totalNetPayroll)} salary batch processed via HBL Corporate.`);
                }}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {payrollDisbursed ? 'Payroll Posted' : 'Approve & Disburse'}
              </button>
              <button type="button" onClick={triggerPrint} className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print Slips
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-3">Emp ID</th>
                  <th className="py-3 px-3">Name &amp; Pay Scale</th>
                  <th className="py-3 px-3 text-right">Basic Pay</th>
                  <th className="py-3 px-3 text-right">Allowances (35%)</th>
                  <th className="py-3 px-3 text-right">Income Tax (WHT)</th>
                  <th className="py-3 px-3 text-right">Net Payable (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {payrollRows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-indigo-800">{r.employeeId}</td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{r.name}</span>
                      <span className="text-[10px] text-slate-500">{r.bpsScale}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono">{formatPKR(r.basicPay)}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-700">+{formatPKR(r.allowances)}</td>
                    <td className="py-3 px-3 text-right font-mono text-rose-700">-{formatPKR(r.taxDeduction)}</td>
                    <td className="py-3 px-3 text-right font-mono font-black text-slate-900">{formatPKR(r.netSalary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ErpModuleShell>
  );
};
