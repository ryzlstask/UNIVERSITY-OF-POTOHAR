import React from 'react';
import { Shield, Check, X } from 'lucide-react';

export const SuperAdminRoles: React.FC = () => {
  const matrix = [
    { module: 'Student Academic Records', student: 'Read Only', faculty: 'Read/Grade', clerk: 'Dept Roster', admin: 'Full Access', finance: 'Fee Only', hod: 'Endorsement', superadmin: 'Full Control' },
    { module: 'Course Improvement & Transcripts', student: 'Request/View', faculty: 'None', clerk: 'Add/Auto-Calc', admin: 'Audit', finance: 'None', hod: 'Review', superadmin: 'Full Control' },
    { module: 'Attendance Logging', student: 'Read Only', faculty: 'Mark/Submit', clerk: 'Verify 75%', admin: 'Audit', finance: 'None', hod: 'Analytics', superadmin: 'Full Control' },
    { module: 'Marks & Grade Moderation', student: 'Read Endorsed', faculty: 'Submit/CBT', clerk: 'Post/Gazette', admin: 'Audit', finance: 'None', hod: 'Approve/Reject', superadmin: 'Full Control' },
    { module: 'Fee Vouchers & Treasury', student: 'Pay Online', faculty: 'None', clerk: 'Clearance Check', admin: 'Audit', finance: 'Generate/Verify', hod: 'None', superadmin: 'Full Control' },
    { module: 'Academic Petitions & Leaves', student: 'Submit', faculty: 'Submit (Staff)', clerk: 'Process Dept', admin: 'Endorse', finance: 'None', hod: 'Approve/Reject', superadmin: 'Full Control' },
    { module: 'User Accounts & IT Provisioning', student: 'None', faculty: 'None', clerk: 'None', admin: 'Admit Student', finance: 'None', hod: 'None', superadmin: 'Create/Manage All' },
    { module: 'Curriculum & Catalog', student: 'View/Enroll', faculty: 'View/Teach', clerk: 'Section Setup', admin: 'Author/Manage', finance: 'None', hod: 'Allocate', dean: 'Faculty Sign-Off', superadmin: 'Full Control' }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Role &amp; Permission Access Matrix</h1>
        <p className="text-xs text-slate-500 mt-0.5">Formal privilege segregation across all eight University of Potohar operational portals (including Faculty Deans &amp; Department Clerks).</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-slate-900">Module Permission Boundaries</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-[11px] uppercase font-bold text-slate-700 border-b border-slate-200">
              <tr>
                <th className="p-3">System Module</th>
                <th className="p-3">Student</th>
                <th className="p-3">Faculty</th>
                <th className="p-3">Dept Clerk</th>
                <th className="p-3">Administration</th>
                <th className="p-3">Finance</th>
                <th className="p-3">HOD</th>
                <th className="p-3">Dean</th>
                <th className="p-3">Super Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrix.map((row: any, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="p-3 font-bold text-slate-900">{row.module}</td>
                  <td className="p-3 text-teal-800 font-semibold">{row.student}</td>
                  <td className="p-3 text-indigo-800 font-semibold">{row.faculty}</td>
                  <td className="p-3 text-amber-700 font-bold">{row.clerk}</td>
                  <td className="p-3 text-slate-800 font-semibold">{row.admin}</td>
                  <td className="p-3 text-emerald-800 font-semibold">{row.finance}</td>
                  <td className="p-3 text-rose-900 font-semibold">{row.hod}</td>
                  <td className="p-3 text-[#9F6E23] font-bold">{row.dean || 'Oversight'}</td>
                  <td className="p-3 text-sky-700 font-bold">{row.superadmin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
