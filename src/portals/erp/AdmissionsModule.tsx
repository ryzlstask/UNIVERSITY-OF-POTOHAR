import React, { useState, useMemo } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { AdmissionApplicant, resolveDepartmentForProgram } from '../../data/erpData';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/common/Modal';
import {
  UserPlus,
  ClipboardCheck,
  Award,
  CheckCircle2,
  Calculator,
  Building2,
  RefreshCw,
  ExternalLink,
  Eye,
  XCircle,
  Copy
} from 'lucide-react';

export const AdmissionsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('processing');
  const {
    departments,
    admissionsApplicants,
    updateAdmissionApplicant,
    refreshAdmissionsApplicants,
    addStudent
  } = useUniversityData();
  const { success } = useToast();

  // Department & Program Category interactive filters
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedProgram, setSelectedProgram] = useState<string>('ALL');
  const [inspectingApp, setInspectingApp] = useState<AdmissionApplicant | null>(null);
  const [meritListTag, setMeritListTag] = useState<string>('1st Merit List');

  // Interactive Merit Simulator
  const [matric, setMatric] = useState(90);
  const [inter, setInter] = useState(85);
  const [test, setTest] = useState(80);
  const simulatedAggregate = (matric * 0.1 + inter * 0.4 + test * 0.5).toFixed(2);

  const tabs: ErpTab[] = [
    { id: 'processing', label: 'Department Applicants & Merit Approval', icon: ClipboardCheck, badge: `${admissionsApplicants.length}` },
    { id: 'merit', label: 'Merit Lists & Allocation', icon: Award },
    { id: 'onboarding', label: 'Student Onboarding (SIS)', icon: UserPlus }
  ];

  // Combine official departments + any custom department names present in applicants
  const allDepartmentNames = useMemo(() => {
    const set = new Set<string>(departments.map(d => d.name));
    admissionsApplicants.forEach(a => {
      if (a.department) set.add(a.department);
    });
    return Array.from(set);
  }, [departments, admissionsApplicants]);

  const deptFilteredApplicants = useMemo(() => {
    if (selectedDept === 'ALL') return admissionsApplicants;
    return admissionsApplicants.filter(a => a.department === selectedDept);
  }, [admissionsApplicants, selectedDept]);

  const programCategoriesInDept = useMemo(() => {
    const set = new Set<string>();
    deptFilteredApplicants.forEach(a => {
      if (a.program) set.add(a.program);
    });
    return Array.from(set);
  }, [deptFilteredApplicants]);

  const filteredApplicants = useMemo(() => {
    if (selectedProgram === 'ALL') return deptFilteredApplicants;
    return deptFilteredApplicants.filter(a => a.program === selectedProgram);
  }, [deptFilteredApplicants, selectedProgram]);

  const handleSelectDept = (deptName: string) => {
    setSelectedDept(deptName);
    setSelectedProgram('ALL');
  };

  const handleApproveToMerit = (app: AdmissionApplicant) => {
    updateAdmissionApplicant(app.id, {
      status: 'Merit Selected',
      meritListNo: meritListTag
    });
    success(
      'Approved to Merit List',
      `${app.name} (${app.program} — ${app.department}) selected on ${meritListTag}!`
    );
  };

  const handleStatusChange = (id: string, status: AdmissionApplicant['status'], name: string) => {
    updateAdmissionApplicant(id, { status });
    success('Applicant Status Updated', `${name} marked as ${status}.`);
  };

  const handleOnboardToSis = (app: AdmissionApplicant) => {
    const resolved = resolveDepartmentForProgram(app.program);
    const created = addStudent({
      name: app.name,
      email: app.email || `${app.name.toLowerCase().replace(/\s+/g, '.')}@student.uop.edu.pk`,
      phone: app.phone || '+92 300 0000000',
      cnic: app.cnic,
      department: app.department || resolved.department,
      program: resolved.code,
      session: '2026–2030',
      currentSemester: 1,
      cgpa: 0,
      creditHoursCompleted: 0,
      attendancePercentage: 100,
      feeStatus: 'unpaid',
      advisor: 'Department Academic Advisor',
      guardianName: app.guardianName || 'Guardian On Record',
      address: [app.address, app.city, app.country].filter(Boolean).join(', ') || 'Tariq Sharif Smart City, Potohar',
      status: 'active',
      enrollmentDate: new Date().toISOString().split('T')[0]
    });

    updateAdmissionApplicant(app.id, { status: 'Onboarded' });
    success('Onboarded to UOP SIS', `${app.name} issued Roll No ${created.rollNo} under Department of ${app.department}!`);
  };

  const webhookUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/public/admissions` : '/api/public/admissions';
  const applyUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/apply` : '/apply';

  return (
    <ErpModuleShell
      domainNumber="04"
      title="Admissions, Program Categories & Merit Approval"
      subtitle="Live admission submissions from UOP /apply & WordPress Apply-Now form. Click any department to filter students by their applied program category and approve them to Merit."
      icon={UserPlus}
      accentColor="#0e7490"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/apply"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-lg bg-[#DDAD65] text-[#1E2E47] font-extrabold text-xs flex items-center gap-1.5 shadow"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open /apply Form
          </a>
          <button
            type="button"
            onClick={async () => {
              await refreshAdmissionsApplicants();
              success('Synced Admissions Database', 'Fetched latest student submissions from admin_portal.db.');
            }}
            className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Live
          </button>
        </div>
      }
    >
      {/* Direct Form & WordPress Webhook Integration Info Strip */}
      <div className="mb-5 rounded-2xl border border-[#DDAD65]/50 bg-gradient-to-r from-[#1E2E47] to-[#13408B] text-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs shadow-sm">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#DDAD65] block">
            Website Form Auto-Sync Active (admin_portal.db)
          </span>
          <p className="text-slate-200 mt-0.5">
            Applications submitted on <strong className="text-white">{applyUrl}</strong> or posted by Hostinger Fluent Forms Webhook to{' '}
            <code className="bg-black/30 px-1.5 py-0.5 rounded font-mono text-[#DDAD65]">{webhookUrl}</code> automatically appear below under their Department &amp; Program.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(webhookUrl);
            success('Webhook Endpoint Copied', webhookUrl);
          }}
          className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 font-bold flex items-center gap-1.5 shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <Copy className="w-3.5 h-3.5 text-[#DDAD65]" /> Copy Webhook URL
        </button>
      </div>

      {activeTab === 'processing' && (
        <div className="space-y-5">
          {/* CLICKABLE DEPARTMENT CARDS (Filters students by the department of their applied programme) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm text-[#1E2E47] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#9F6E23]" /> Filter Applicants by Department (Click Any Department)
              </h3>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500">Approval Target List:</span>
                <select
                  value={meritListTag}
                  onChange={e => setMeritListTag(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 bg-slate-50 font-bold text-[#1E2E47]"
                >
                  <option value="1st Merit List">1st Merit List</option>
                  <option value="2nd Merit List">2nd Merit List</option>
                  <option value="3rd Merit List">3rd Merit List</option>
                  <option value="Reserve Merit List">Reserve Merit List</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => handleSelectDept('ALL')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedDept === 'ALL'
                    ? 'bg-[#1E2E47] text-white border-[#DDAD65] shadow-md'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-[#DDAD65]'
                }`}
              >
                <span className={`text-[10px] font-bold uppercase block ${selectedDept === 'ALL' ? 'text-[#DDAD65]' : 'text-slate-400'}`}>
                  University Wide
                </span>
                <span className="font-bold block truncate mt-0.5">All Departments</span>
                <span className={`font-mono text-[11px] font-extrabold ${selectedDept === 'ALL' ? 'text-[#DDAD65]' : 'text-[#13408B]'}`}>
                  {admissionsApplicants.length} Applicants
                </span>
              </button>

              {allDepartmentNames.map(deptName => {
                const count = admissionsApplicants.filter(a => a.department === deptName).length;
                const meritCount = admissionsApplicants.filter(a => a.department === deptName && (a.status === 'Merit Selected' || a.status === 'Onboarded')).length;
                const isSelected = selectedDept === deptName;
                return (
                  <button
                    key={deptName}
                    type="button"
                    onClick={() => handleSelectDept(deptName)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1E2E47] text-white border-[#DDAD65] shadow-md'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-[#DDAD65] hover:bg-slate-50'
                    }`}
                  >
                    <span className={`text-[10px] font-bold uppercase block ${isSelected ? 'text-[#DDAD65]' : 'text-emerald-700'}`}>
                      {meritCount} Merit Approved
                    </span>
                    <span className="font-bold block truncate mt-0.5" title={deptName}>
                      {deptName}
                    </span>
                    <span className={`font-mono text-[11px] font-extrabold ${isSelected ? 'text-white' : 'text-[#13408B]'}`}>
                      {count} Applicants
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Program Category Sub-filter inside selected Department */}
            {programCategoriesInDept.length > 0 && (
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-bold text-slate-500 mr-1">Program Filter:</span>
                <button
                  type="button"
                  onClick={() => setSelectedProgram('ALL')}
                  className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                    selectedProgram === 'ALL' ? 'bg-[#13408B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All Programs ({deptFilteredApplicants.length})
                </button>
                {programCategoriesInDept.map(prog => (
                  <button
                    key={prog}
                    type="button"
                    onClick={() => setSelectedProgram(prog)}
                    className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                      selectedProgram === prog ? 'bg-[#13408B] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {prog}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filtered Applicants Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <h3 className="font-serif font-bold text-base text-slate-900">
                {selectedDept === 'ALL' ? 'All Applied Students' : `Applicants for Department of ${selectedDept}`} ({filteredApplicants.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Sorted by submission &bull; Click <strong>Approve to Merit</strong> to place candidate on Merit List
              </span>
            </div>

            {filteredApplicants.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                No applicants currently filed under <strong>{selectedDept}</strong>. Students selecting programs under this department on <code className="font-mono">/apply</code> will appear here automatically.
              </div>
            ) : (
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Tracking ID</th>
                    <th className="py-3 px-3">Applicant &amp; Contact</th>
                    <th className="py-3 px-3">Program &amp; Category</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3 text-center">Aggregate</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Merit &amp; Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredApplicants.map(app => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-mono font-bold text-cyan-800 whitespace-nowrap">
                        {app.trackingId}
                        <span className="block text-[10px] text-slate-400 font-sans font-normal">{app.appliedDate}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{app.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono block">{app.cnic}</span>
                        {app.phone && <span className="text-[10px] text-slate-500 block">{app.phone}</span>}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-[#1E2E47] block">{app.program}</span>
                        <span className="text-[10px] font-semibold text-[#9F6E23]">{app.programCategory || 'General Undergraduate'}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{app.department}</td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-teal-700">
                        {app.aggregateMerit}%
                        <span className="block text-[10px] text-slate-400 font-normal">
                          SSC {app.matricPct}% / HSSC {app.interPct}%
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-block ${
                            app.status === 'Onboarded'
                              ? 'bg-emerald-100 text-emerald-800'
                              : app.status === 'Merit Selected'
                              ? 'bg-teal-100 text-teal-800'
                              : app.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {app.status}
                        </span>
                        {app.meritListNo && <span className="block text-[10px] text-emerald-700 font-semibold mt-0.5">{app.meritListNo}</span>}
                      </td>
                      <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectingApp(app)}
                          className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold cursor-pointer inline-flex items-center gap-1"
                          title="View full form submission"
                        >
                          <Eye className="w-3 h-3" /> Details
                        </button>
                        {(app.status === 'Applied' || app.status === 'Documents Verified' || app.status === 'Shortlisted') && (
                          <button
                            type="button"
                            onClick={() => handleApproveToMerit(app)}
                            className="px-2.5 py-1 rounded bg-[#1E2E47] text-[#DDAD65] font-bold hover:bg-[#13408B] cursor-pointer"
                          >
                            Approve to Merit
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
                        {app.status !== 'Onboarded' && app.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(app.id, 'Rejected', app.name)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                            title="Reject application"
                          >
                            <XCircle className="w-3.5 h-3.5 inline" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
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
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#1E2E47] to-[#13408B] text-white text-center">
              <span className="text-[10px] uppercase tracking-widest text-[#DDAD65] block">Computed Merit Aggregate</span>
              <span className="text-3xl font-black font-mono">{simulatedAggregate}%</span>
            </div>
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-3">
              Published Merit Lists ({filteredApplicants.filter(a => a.status === 'Merit Selected' || a.status === 'Onboarded').length} Approved)
            </h3>
            <div className="space-y-2.5 text-xs">
              {[...filteredApplicants]
                .sort((a, b) => b.aggregateMerit - a.aggregateMerit)
                .map((a, idx) => (
                  <div key={a.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-[#1E2E47] text-[#DDAD65] font-bold flex items-center justify-center">#{idx + 1}</span>
                      <div>
                        <span className="font-bold text-slate-900 text-sm block">{a.name}</span>
                        <span className="text-slate-500">{a.program} &bull; {a.department} &bull; {a.quota}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-teal-800 block">{a.aggregateMerit}%</span>
                      <span className="text-[10px] font-bold text-emerald-700">{a.meritListNo || a.status}</span>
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
          <p className="text-xs text-slate-500">Click "Provision Roll No" on merit-approved applicants to generate official Roll Numbers and enroll them directly into their Department's SIS.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredApplicants.map((a) => (
              <div key={a.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs gap-3">
                <div>
                  <span className="font-bold text-slate-900 text-sm block">{a.name}</span>
                  <span className="text-slate-600 font-semibold block">{a.program}</span>
                  <span className="text-slate-400">{a.department} &bull; Merit: {a.aggregateMerit}%</span>
                </div>
                {a.status === 'Onboarded' ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Onboarded
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOnboardToSis(a)}
                    className="px-3 py-1.5 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold hover:bg-[#13408B] cursor-pointer shrink-0"
                  >
                    Provision Roll No
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {inspectingApp && (
        <Modal
          isOpen={Boolean(inspectingApp)}
          onClose={() => setInspectingApp(null)}
          title={`Admission Application: ${inspectingApp.trackingId}`}
          subtitle={`${inspectingApp.program} — Department of ${inspectingApp.department}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs text-slate-700">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div><span className="text-slate-400 block">Full Name</span><strong>{inspectingApp.name}</strong></div>
              <div><span className="text-slate-400 block">CNIC</span><strong className="font-mono">{inspectingApp.cnic}</strong></div>
              <div><span className="text-slate-400 block">Phone</span><strong className="font-mono">{inspectingApp.phone || 'N/A'}</strong></div>
              <div><span className="text-slate-400 block">Email</span><strong>{inspectingApp.email || 'N/A'}</strong></div>
              <div><span className="text-slate-400 block">Guardian</span><strong>{inspectingApp.guardianName || 'N/A'}</strong></div>
              <div><span className="text-slate-400 block">City / Country</span><strong>{[inspectingApp.city, inspectingApp.country].filter(Boolean).join(', ') || 'Pakistan'}</strong></div>
              <div><span className="text-slate-400 block">SSC / Matric</span><strong>{inspectingApp.matricPct}% ({inspectingApp.sscSchool || 'Board Record'})</strong></div>
              <div><span className="text-slate-400 block">HSSC / Inter</span><strong>{inspectingApp.interPct}% ({inspectingApp.hsscCollege || 'Board Record'})</strong></div>
              <div><span className="text-slate-400 block">Aggregate Merit</span><strong className="text-teal-800 font-mono">{inspectingApp.aggregateMerit}%</strong></div>
            </div>
            {inspectingApp.documents && inspectingApp.documents.length > 0 && (
              <div>
                <span className="font-bold block mb-1">Uploaded Documents:</span>
                <div className="flex flex-wrap gap-1.5">
                  {inspectingApp.documents.map(doc => (
                    <span key={doc} className="px-2 py-1 rounded bg-sky-50 text-sky-900 border border-sky-200 font-mono text-[11px]">{doc}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setInspectingApp(null)} className="px-3 py-2 rounded-lg border border-slate-200 font-semibold cursor-pointer">
                Close
              </button>
              {inspectingApp.status !== 'Merit Selected' && inspectingApp.status !== 'Onboarded' && (
                <button
                  type="button"
                  onClick={() => {
                    handleApproveToMerit(inspectingApp);
                    setInspectingApp(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer"
                >
                  Approve to {meritListTag}
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </ErpModuleShell>
  );
};
