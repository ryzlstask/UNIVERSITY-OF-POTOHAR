import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Send, CheckCircle2, Clock } from 'lucide-react';

export const FacultyLeaves: React.FC = () => {
  const { user } = useAuth();
  const { success, warning } = useToast();

  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2026-12-02');
  const [substituteFaculty, setSubstituteFaculty] = useState('Dr. Kamran Malik');
  const [reason, setReason] = useState('');

  const [submittedLeaves, setSubmittedLeaves] = useState([
    {
      id: 'l_01',
      type: 'Duty Leave / Conference',
      fromDate: '2026-10-14',
      toDate: '2026-10-16',
      substitute: 'Dr. Kamran Malik',
      reason: 'Oral paper presentation at IEEE International Conference on Computing.',
      status: 'approved',
      approvedBy: 'Prof. Dr. Mansoor Ahmed (HOD)'
    }
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      warning('Reason Required', 'Please detail the grounds for leave requisition.');
      return;
    }

    const newLeave = {
      id: `l_${Date.now()}`,
      type: leaveType,
      fromDate,
      toDate,
      substitute: substituteFaculty,
      reason,
      status: 'pending',
      approvedBy: 'Pending HOD Endorsement'
    };

    setSubmittedLeaves(prev => [newLeave, ...prev]);
    setReason('');
    success('Leave Application Forwarded', 'Your request has been routed to HOD Prof. Dr. Mansoor Ahmed for formal sanction.');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Faculty Leave Applications</h1>
        <p className="text-xs text-slate-500 mt-0.5">Submit casual, medical, or conference duty leaves for approval by the Head of Department.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900">New Leave Requisition</h3>
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Leave Category</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              >
                <option value="Casual Leave">Casual Leave</option>
                <option value="Medical Leave">Medical Leave</option>
                <option value="Duty Leave / Conference">Duty Leave (Academic Conference)</option>
                <option value="Earned Leave">Earned Leave</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">From Date</label>
              <input
                type="date"
                required
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">To Date</label>
              <input
                type="date"
                required
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Designated Substitute Lecturer</label>
            <input
              type="text"
              required
              value={substituteFaculty}
              onChange={(e) => setSubstituteFaculty(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Reason &amp; Lecture Coverage Plan</label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State reason and clarify lecture arrangements made with substitute faculty..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Submit to HOD
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="font-serif font-bold text-base text-slate-900">Leave History &amp; Status</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 font-bold uppercase text-[11px] text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Category</th>
                <th className="p-3">Duration</th>
                <th className="p-3">Substitute</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submittedLeaves.map(l => (
                <tr key={l.id}>
                  <td className="p-3 font-bold text-slate-800">{l.type}</td>
                  <td className="p-3 text-slate-600 font-medium">{l.fromDate} to {l.toDate}</td>
                  <td className="p-3 text-slate-700">{l.substitute}</td>
                  <td className="p-3 text-slate-600 line-clamp-1">{l.reason}</td>
                  <td className="p-3">
                    {l.status === 'approved' ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                      </span>
                    ) : (
                      <span className="text-amber-600 font-bold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Under Review
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
