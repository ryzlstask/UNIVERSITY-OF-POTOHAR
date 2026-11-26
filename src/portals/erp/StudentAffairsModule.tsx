import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useToast } from '../../context/ToastContext';
import {
  Users,
  HeartHandshake,
  ShieldAlert,
  Award,
  CheckCircle2,
  Plus
} from 'lucide-react';

export const StudentAffairsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('societies');
  const { success } = useToast();

  const [societies, setSocieties] = useState([
    { id: 'soc_1', name: 'UOP ACM & Computing Society', advisor: 'Dr. Saif Ullah Khan', members: 340, joined: true, upcoming: 'Potohar Hackathon 2026' },
    { id: 'soc_2', name: 'Potohar Literary & Debating Society', advisor: 'Dr. Rukhsana Kausar', members: 185, joined: false, upcoming: 'All-Pakistan Declamation Contest' },
    { id: 'soc_3', name: 'UOP Robotics & AI Club', advisor: 'Dr. Ayesha Tariq', members: 210, joined: false, upcoming: 'Autonomous Rover Expo' },
    { id: 'soc_4', name: 'UOP Sports & Athletics Council', advisor: 'Mr. Sajid Abbasi', members: 420, joined: false, upcoming: 'Inter-Department Cricket League' }
  ]);

  const [counselingTopic, setCounselingTopic] = useState('Career & Graduate School Advising');
  const [counselingDate, setCounselingDate] = useState('2026-12-02');

  const tabs: ErpTab[] = [
    { id: 'societies', label: 'Clubs & Societies', icon: Users },
    { id: 'counseling', label: 'Student Counseling & Advising', icon: HeartHandshake },
    { id: 'proctorial', label: 'Proctorial & Conduct', icon: ShieldAlert }
  ];

  const handleToggleJoin = (id: string) => {
    setSocieties(prev =>
      prev.map(s =>
        s.id === id ? { ...s, joined: !s.joined, members: s.joined ? s.members - 1 : s.members + 1 } : s
      )
    );
    success('Membership Updated', 'Your UOP Student Society status has been updated.');
  };

  return (
    <ErpModuleShell
      domainNumber="05"
      title="Student Affairs & Campus Engagement"
      subtitle="Manage student clubs, co-curricular societies, career counseling appointments, and university proctorial conduct records."
      icon={Award}
      accentColor="#0f766e"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'societies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {societies.map((s) => (
            <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                    {s.members} Active Members
                  </span>
                  {s.joined && (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                    </span>
                  )}
                </div>
                <h3 className="font-serif font-bold text-base text-slate-900">{s.name}</h3>
                <p className="text-xs text-slate-500 mt-1">Faculty Patron: <strong>{s.advisor}</strong></p>
                <p className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg mt-3 border border-amber-200/70">
                  Upcoming Event: <strong>{s.upcoming}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleJoin(s.id)}
                className={`mt-4 w-full py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  s.joined
                    ? 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700'
                    : 'bg-teal-700 text-white hover:bg-teal-800'
                }`}
              >
                {s.joined ? 'Leave Society' : 'Join Society'}
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'counseling' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm max-w-2xl space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">Book Academic &amp; Wellness Counseling Session</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Consultation Domain</label>
              <select
                value={counselingTopic}
                onChange={(e) => setCounselingTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
              >
                <option>Career &amp; Graduate School Advising</option>
                <option>Academic Probation Support</option>
                <option>Mental Health &amp; Wellness Support</option>
                <option>Financial Aid Guidance</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Preferred Appointment Date</label>
              <input
                type="date"
                value={counselingDate}
                onChange={(e) => setCounselingDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => success('Appointment Confirmed', `${counselingTopic} booked for ${counselingDate} at Student Affairs Center.`)}
            className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Schedule Counseling Session
          </button>
        </div>
      )}

      {activeTab === 'proctorial' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 text-xs">
          <h3 className="font-serif font-bold text-base text-slate-900">University Proctorial &amp; Code of Conduct Clearance</h3>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <span className="font-bold text-sm block">Good Standing — Zero Proctorial Violations</span>
              <span className="text-emerald-700">All campus conduct clearances verified by Office of the Chief Proctor, University of Potohar.</span>
            </div>
          </div>
        </div>
      )}
    </ErpModuleShell>
  );
};
