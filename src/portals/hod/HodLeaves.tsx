import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, Clock, XCircle, Check, X } from 'lucide-react';

export const HodLeaves: React.FC = () => {
  const { success, warning } = useToast();

  const [leaves, setLeaves] = useState([
    {
      id: 'l_01',
      facultyName: 'Dr. Ayesha Tariq',
      employeeId: 'UOP-FAC-001',
      type: 'Duty Leave / Conference',
      duration: '3 Days (Oct 14 - Oct 16)',
      substitute: 'Dr. Kamran Malik',
      reason: 'Oral presentation at IEEE High Performance Computing Symposium.',
      status: 'approved'
    },
    {
      id: 'l_02',
      facultyName: 'Dr. Kamran Malik',
      employeeId: 'UOP-FAC-002',
      type: 'Casual Leave',
      duration: '1 Day (Dec 05)',
      substitute: 'Dr. Ayesha Tariq',
      reason: 'Urgent family domestic commitment in Lahore.',
      status: 'pending'
    }
  ]);

  const handleApprove = (id: string, name: string) => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: 'approved' } : l));
    success('Leave Approved', `Sanctioned leave application for ${name}.`);
  };

  const handleReject = (id: string, name: string) => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: 'rejected' } : l));
    warning('Leave Application Returned', `Leave request for ${name} declined due to class conflict.`);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Faculty Leave Endorsements</h1>
        <p className="text-xs text-slate-500 mt-0.5">Sanction casual, conference duty, and medical leaves for Computer Science faculty.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="font-serif font-bold text-base text-slate-900">Pending Department Leave Requisitions</h3>

        <div className="space-y-3">
          {leaves.map(l => (
            <div key={l.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900">{l.facultyName}</span>
                  <span className="font-mono text-[11px] text-slate-500">({l.employeeId})</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 uppercase">
                    {l.type}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium">Duration: {l.duration} &bull; Substitute: {l.substitute}</p>
                <p className="text-xs text-slate-500 italic leading-relaxed">"{l.reason}"</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {l.status === 'pending' ? (
                  <>
                    <button
                      onClick={() => handleApprove(l.id, l.facultyName)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" /> Sanction Leave
                    </button>
                    <button
                      onClick={() => handleReject(l.id, l.facultyName)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </button>
                  </>
                ) : (
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                    l.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {l.status === 'approved' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {l.status === 'approved' ? 'Sanctioned' : 'Declined'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
