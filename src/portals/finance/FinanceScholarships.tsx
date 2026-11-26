import React, { useState } from 'react';
import { formatPKR, exportToCsv } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/common/Modal';
import { PlusCircle, Download } from 'lucide-react';

export const FinanceScholarships: React.FC = () => {
  const { success } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [scholarships, setScholarships] = useState([
    { name: 'Merit Scholarships (Chancellor & Dean Honor)', category: 'Merit Distinction', beneficiaries: 35, totalDisbursed: 3500000, donor: 'University of Potohar Endowment', status: 'Active Disbursal' },
    { name: 'Female Empowerment Scholarships', category: 'Need & Equity', beneficiaries: 24, totalDisbursed: 2100000, donor: 'UOP Women Advancement Trust', status: 'Active Disbursal' },
    { name: 'Corporate Sponsorships & Industry Grants', category: 'Corporate', beneficiaries: 12, totalDisbursed: 1800000, donor: 'Tariq Sharif Smart City Partners', status: 'Active Disbursal' },
    { name: 'Orphan and Single Parent Grant', category: 'Need-Based', beneficiaries: 18, totalDisbursed: 1650000, donor: 'UOP Welfare Foundation', status: 'Active Disbursal' },
    { name: 'Shuhada & War-Wounded Personnel Scholarship', category: 'National Honor', beneficiaries: 9, totalDisbursed: 1100000, donor: 'UOP Board of Governors', status: 'Active Disbursal' },
    { name: 'Hafiz-e-Quran Scholarship', category: 'Merit & Religious', beneficiaries: 15, totalDisbursed: 900000, donor: 'UOP Endowment Fund', status: 'Active Disbursal' },
    { name: 'Sibling Kinship Concession (25% Tuition Waiver)', category: 'Family Waiver', beneficiaries: 22, totalDisbursed: 1050000, donor: 'UOP Fee Policy', status: 'Active Disbursal' },
    { name: 'Faculty & Staff Dependent Concession', category: 'Employee Benefit', beneficiaries: 11, totalDisbursed: 780000, donor: 'UOP HR Directorate', status: 'Active Disbursal' },
    { name: 'HEC Disability / Special Persons Scholarship', category: 'Inclusivity', beneficiaries: 6, totalDisbursed: 600000, donor: 'Higher Education Commission', status: 'Active Disbursal' },
    { name: 'International Students Scholarships', category: 'Global Intake', beneficiaries: 5, totalDisbursed: 750000, donor: 'UOP International Office', status: 'Active Disbursal' }
  ]);

  const [newGrant, setNewGrant] = useState({ name: '', category: 'Merit Distinction', beneficiaries: 10, totalDisbursed: 500000, donor: 'University of Potohar' });

  const handleAddGrant = (e: React.FormEvent) => {
    e.preventDefault();
    setScholarships([{ ...newGrant, status: 'Active Disbursal' }, ...scholarships]);
    setIsAddOpen(false);
    setNewGrant({ name: '', category: 'Merit Distinction', beneficiaries: 10, totalDisbursed: 500000, donor: 'University of Potohar' });
    success('Scholarship Scheme Added', 'Added to UOP Financial Aid Ledger.');
  };

  const totalDisbursedSum = scholarships.reduce((sum, s) => sum + s.totalDisbursed, 0);
  const totalScholars = scholarships.reduce((sum, s) => sum + s.beneficiaries, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1E2E47]">Scholarships &amp; Endowment Grants</h1>
          <p className="text-xs text-slate-500 mt-0.5">All 10 University of Potohar scholarship policies, concessions, and HEC disability endowments.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportToCsv('UOP_Scholarships_Endowment', scholarships)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#1E2E47] hover:bg-[#13408B] text-[#DDAD65] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" /> + Add Scholarship Scheme
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Endowment Allocation</span>
          <p className="font-display text-2xl font-extrabold text-[#1E2E47] mt-1">{formatPKR(totalDisbursedSum)}</p>
          <span className="text-xs text-emerald-700 font-semibold">Disbursed for FY 2025–26</span>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Supported Scholars</span>
          <p className="font-display text-2xl font-extrabold text-[#1E2E47] mt-1">{totalScholars} Students</p>
          <span className="text-xs text-slate-500 font-medium">Across all 6 UOP Faculties</span>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400">Active Policy Schemes</span>
          <p className="font-display text-2xl font-extrabold text-[#1E2E47] mt-1">{scholarships.length} Programs</p>
          <span className="text-xs text-[#9F6E23] font-semibold">HEC &amp; Board Approved</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[#1E2E47]">Active UOP Scholarship Programs</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-[11px] uppercase font-bold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Program Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Beneficiaries</th>
                <th className="p-3">Total Disbursed</th>
                <th className="p-3">Sponsor / Foundation</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scholarships.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900">{s.name}</td>
                  <td className="p-3 text-slate-700">{s.category}</td>
                  <td className="p-3 font-semibold">{s.beneficiaries} Students</td>
                  <td className="p-3 font-mono font-bold text-emerald-800">{formatPKR(s.totalDisbursed)}</td>
                  <td className="p-3 text-slate-600">{s.donor}</td>
                  <td className="p-3 text-emerald-700 font-semibold">{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Scholarship Scheme">
        <form onSubmit={handleAddGrant} className="space-y-3 text-xs">
          <input type="text" required placeholder="Scholarship Scheme Name" value={newGrant.name} onChange={e => setNewGrant({ ...newGrant, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" required placeholder="Category" value={newGrant.category} onChange={e => setNewGrant({ ...newGrant, category: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input type="number" required placeholder="Beneficiaries" value={newGrant.beneficiaries} onChange={e => setNewGrant({ ...newGrant, beneficiaries: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" required placeholder="Amount (PKR)" value={newGrant.totalDisbursed} onChange={e => setNewGrant({ ...newGrant, totalDisbursed: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono" />
            <input type="text" required placeholder="Sponsor / Donor" value={newGrant.donor} onChange={e => setNewGrant({ ...newGrant, donor: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer">Save Scheme</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
