import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { initialApplicants, AdmissionApplicant } from '../../data/erpData';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import {
  UserPlus,
  ClipboardCheck,
  Award,
  CheckCircle2,
  Calculator
} from 'lucide-react';

export const AdmissionsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('processing');
  const [applicants, setApplicants] = useState<AdmissionApplicant[]>(initialApplicants);
  const { addStudent } = useUniversityData();
  const { success } = useToast();

  // Interactive Merit Simulator
  const [matric, setMatric] = useState(90);
  const [inter, setInter] = useState(85);
  const [test, setTest] = useState(80);
  const simulatedAggregate = (matric * 0.1 + inter * 0.4 + test * 0.5).toFixed(2);

  const tabs: ErpTab[] = [
    { id: 'processing', label: 'Application Processing', icon: ClipboardCheck },
    { id: 'merit', label: 'Merit Lists & Allocation', icon: Award },
    { id: 'onboarding', label: 'Student Onboarding', icon: UserPlus }
  ];

  const handleStatusChange = (id: string, status: AdmissionApplicant['status']) => {
    setApplicants(prev => prev.map(a => (a.id === id ? { ...a, status } : a)));
    success('Applicant Updated', `Status changed to ${status}.`);
  };

  const handleOnboardToSis = (app: AdmissionApplicant) => {
    const created = addStudent({
      name: app.name,
      email: `${app.name.toLowerCase().replace(/\s+/g, '.')}@student.uop.edu.pk`,
      phone: '+92 300 0000000',
      cnic: app.cnic,
      department: 'Computer Science',
      program: app.program.includes('Software') ? 'BSSE' : 'BSCS',
      session: 'Fall 2026',
      currentSemester: 1,
      cgpa: 0,
      creditHoursCompleted: 0,
      attendancePercentage: 100,
      feeStatus: 'unpaid',
      advisor: 'Dr. Ayesha Tariq',
      guardianName: 'Guardian On Record',
      address: 'Potohar Academic Enclave',
      status: 'active',
      enrollmentDate: new Date().toISOString().split('T')[0]
    });

    setApplicants(prev => prev.map(a => (a.id === app.id ? { ...a, status: 'Onboarded' } : a)));
    success('Onboarded to UOP SIS', `${app.name} issued Roll No ${created.rollNo} and WiFi/Email credentials!`);
  };

  return (
    <ErpModuleShell
      domainNumber="04"
      title="Admissions & Enrollment Management"
      subtitle="End-to-end admissions pipeline: document verification, merit formula calculation, seat allocation, and automated SIS roll-number onboarding."
      icon={UserPlus}
      accentColor="#0e7490"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'processing' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Admission Intake Applications (Batch 2026)</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Tracking ID</th>
                <th className="py-3 px-3">Applicant Name</th>
                <th className="py-3 px-3">Applied Program</th>
                <th className="py-3 px-3 text-center">Aggregate</th>
                <th className="py-3 px-3">Quota</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {applicants.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-mono font-bold text-cyan-800">{app.trackingId}</td>
                  <td className="py-3 px-3">
                    <span className="font-bold text-slate-900 block">{app.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{app.cnic}</span>
                  </td>
                  <td className="py-3 px-3 font-medium">{app.program}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-teal-700">{app.aggregateMerit}%</td>
                  <td className="py-3 px-3">{app.quota}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      app.status === 'Onboarded' ? 'bg-emerald-100 text-emerald-800' :
                      app.status === 'Merit Selected' ? 'bg-teal-100 text-teal-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right space-x-1.5">
                    {app.status === 'Applied' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(app.id, 'Documents Verified')}
                        className="px-2.5 py-1 rounded bg-sky-600 text-white font-bold hover:bg-sky-700 cursor-pointer"
                      >
                        Verify Docs
                      </button>
                    )}
                    {(app.status === 'Documents Verified' || app.status === 'Shortlisted') && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(app.id, 'Merit Selected')}
                        className="px-2.5 py-1 rounded bg-teal-700 text-white font-bold hover:bg-teal-800 cursor-pointer"
                      >
                        Select on Merit
                      </button>
                    )}
                    {app.status === 'Merit Selected' && (
                      <button
                        type="button"
                        onClick={() => handleOnboardToSis(app)}
                        className="px-2.5 py-1 rounded bg-emerald-700 text-white font-bold hover:bg-emerald-800 cursor-pointer"
                      >
                        Onboard to SIS
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'merit' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-cyan-700" /> UOP Merit Formula Simulator
            </h3>
            <p className="text-xs text-slate-500">Formula: 10% Matric + 40% HSSC/Inter + 50% UOP Entry Test</p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700">Matric Percentage ({matric}%)</label>
                <input type="range" min="50" max="100" value={matric} onChange={(e) => setMatric(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <label className="font-bold text-slate-700">Inter / HSSC Percentage ({inter}%)</label>
                <input type="range" min="50" max="100" value={inter} onChange={(e) => setInter(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <label className="font-bold text-slate-700">UOP Entry Test ({test}/100)</label>
                <input type="range" min="40" max="100" value={test} onChange={(e) => setTest(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-r from-teal-900 to-slate-900 text-white text-center">
              <span className="text-[10px] uppercase tracking-widest text-teal-200 block">Computed Merit Aggregate</span>
              <span className="text-3xl font-black font-mono">{simulatedAggregate}%</span>
            </div>
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-3">Published Merit Lists &amp; Seat Allocation</h3>
            <div className="space-y-2.5 text-xs">
              {[...applicants].sort((a, b) => b.aggregateMerit - a.aggregateMerit).map((a, idx) => (
                <div key={a.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-cyan-800 text-white font-bold flex items-center justify-center">#{idx + 1}</span>
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">{a.name}</span>
                      <span className="text-slate-500">{a.program} &bull; {a.quota}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-black text-base text-teal-800 block">{a.aggregateMerit}%</span>
                    <span className="text-[10px] text-slate-500">{a.meritListNo || 'Pending List'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'onboarding' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">Automated Student Onboarding Pipeline</h3>
          <p className="text-xs text-slate-500">Click "Onboard to SIS" on merit-selected candidates to generate official Roll Numbers and provision WiFi/Email accounts.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {applicants.map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm block">{a.name}</span>
                  <span className="text-slate-500">{a.program} &bull; Merit: {a.aggregateMerit}%</span>
                </div>
                {a.status === 'Onboarded' ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Onboarded
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOnboardToSis(a)}
                    className="px-3 py-1.5 rounded-lg bg-cyan-700 text-white font-bold hover:bg-cyan-800 cursor-pointer"
                  >
                    Provision Roll No
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </ErpModuleShell>
  );
};
