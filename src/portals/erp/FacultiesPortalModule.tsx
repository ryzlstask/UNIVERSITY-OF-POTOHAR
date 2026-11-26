import React, { useState } from 'react';
import {
  FacultySchool,
  uopLeadership,
  uopStatutoryOffices
} from '../../data/erpData';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { exportToCsv } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import {
  Building2,
  Users,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  Download,
  Plus,
  Mail,
  MapPin,
  Cpu,
  CheckCircle2,
  Award,
  BookOpen
} from 'lucide-react';

export const FacultiesPortalModule: React.FC = () => {
  const { success } = useToast();
  const { faculties, addFacultySchool, updateFacultySchool } = useUniversityData();
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>(faculties[0]?.id || '');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [newFac, setNewFac] = useState({
    code: '',
    name: '',
    deanName: '',
    programsText: '',
    itManagerAssigned: 'Engr. Bilal Ahmed (IT Lead)',
    campus: 'Tariq Sharif Smart City, Rawalpindi'
  });

  const activeFaculty = faculties.find(f => f.id === selectedFacultyId) || faculties[0];

  const [itManagerInput, setItManagerInput] = useState(activeFaculty?.itManagerAssigned || '');

  const handleSelectFaculty = (fac: FacultySchool) => {
    setSelectedFacultyId(fac.id);
    setItManagerInput(fac.itManagerAssigned || 'Unassigned');
  };

  const handleSyncFacultyData = (facId: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    updateFacultySchool(facId, {
      itManagerAssigned: itManagerInput || activeFaculty.itManagerAssigned,
      lastSynced: `2026-11-25 ${timestamp}`
    });
    success('Faculty Data Synced & Saved', `Collected student, program, and IT controller telemetry for ${activeFaculty.name}.`);
  };

  const handleCreateFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addFacultySchool({
      code: newFac.code.toUpperCase(),
      name: newFac.name,
      deanName: newFac.deanName,
      established: '2026',
      departmentsCount: 1,
      studentsCount: 120,
      campus: newFac.campus,
      programs: newFac.programsText.split(',').map(s => s.trim()).filter(Boolean),
      itManagerAssigned: newFac.itManagerAssigned,
      focalEmail: 'admissions@uop.edu.pk',
      lastSynced: 'Just now',
      description: 'Newly registered University of Potohar academic faculty.'
    });
    setSelectedFacultyId(created.id);
    setIsAddOpen(false);
    setNewFac({
      code: '',
      name: '',
      deanName: '',
      programsText: '',
      itManagerAssigned: 'Engr. Bilal Ahmed (IT Lead)',
      campus: 'Tariq Sharif Smart City, Rawalpindi'
    });
    success('Faculty Created', `${created.name} added to UOP Academic Governance.`);
  };

  const totalStudents = faculties.reduce((s, f) => s + f.studentsCount, 0);
  const totalPrograms = faculties.reduce((s, f) => s + (f.programs?.length || 1), 0);

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* Website-Matched Hero Banner (#1E2E47 + #13408B + #DDAD65 + Real Campus Visual) */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DDAD65]/35 bg-[#1E2E47] text-white shadow-[0_18px_40px_-12px_rgba(30,46,71,0.5)]">
        <img
          src="/uop-campus.webp"
          alt="University of Potohar Campus"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />
        <div
          className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
          style={{
            background: 'linear-gradient(120deg, rgba(30,46,71,0.92) 0%, rgba(19,64,139,0.88) 100%)'
          }}
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#DDAD65] text-[#1E2E47] text-[10px] font-black uppercase tracking-widest">
                Faculties &amp; IT Manager Control Portal
              </span>
              <span className="text-xs text-[#DDAD65] font-semibold">
                Tariq Sharif Smart City &bull; Rawalpindi
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              University of Potohar — Academic Faculties &amp; Data Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
              Centralized IT Manager control over all {faculties.length} University Faculties &amp; Schools, {totalPrograms} degree programs, Deans, and collected faculty telemetry.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-extrabold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Register New Faculty
            </button>
            <button
              type="button"
              onClick={() =>
                exportToCsv(
                  'UOP_Faculties_IT_Data',
                  faculties.map(f => ({
                    Code: f.code,
                    FacultyName: f.name,
                    Dean: f.deanName,
                    Programs: (f.programs || []).join('; '),
                    Students: f.studentsCount,
                    ITCoordinator: f.itManagerAssigned,
                    Campus: f.campus,
                    LastSynced: f.lastSynced
                  }))
                )
              }
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-[#DDAD65]/40 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#DDAD65]" /> Collect &amp; Export Faculty Data
            </button>
          </div>
        </div>
      </div>

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#EAEAEA] shadow-sm">
          <span className="text-[10px] font-bold uppercase text-[#9F6E23] tracking-wider block">Active Faculties / Schools</span>
          <strong className="font-display text-2xl font-extrabold text-[#1E2E47]">{faculties.length}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#EAEAEA] shadow-sm">
          <span className="text-[10px] font-bold uppercase text-[#13408B] tracking-wider block">Offered Degree Programmes</span>
          <strong className="font-display text-2xl font-extrabold text-[#1E2E47]">{totalPrograms}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#EAEAEA] shadow-sm">
          <span className="text-[10px] font-bold uppercase text-emerald-700 tracking-wider block">Faculty Student Headcount</span>
          <strong className="font-display text-2xl font-extrabold text-[#1E2E47]">{totalStudents.toLocaleString()}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#EAEAEA] shadow-sm">
          <span className="text-[10px] font-bold uppercase text-[#9F6E23] tracking-wider block">IT Data Sync Status</span>
          <strong className="font-display text-lg font-extrabold text-emerald-700 flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-5 h-5" /> 100% Connected
          </strong>
        </div>
      </div>

      {/* Interactive 6 Faculties Selector + IT Manager Data Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {faculties.map(fac => {
            const isSelected = fac.id === activeFaculty.id;
            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => handleSelectFaculty(fac)}
                className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#1E2E47] text-white border-[#DDAD65] shadow-[0_14px_30px_-8px_rgba(30,46,71,0.45)] -translate-y-0.5'
                    : 'bg-white text-[#343434] border-[#EAEAEA] hover:border-[#DDAD65] hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`px-2.5 py-0.5 rounded font-mono text-[10px] font-black ${
                        isSelected ? 'bg-[#DDAD65] text-[#1E2E47]' : 'bg-[#1E2E47]/10 text-[#1E2E47]'
                      }`}
                    >
                      {fac.code}
                    </span>
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-[#DDAD65]' : 'text-[#9F6E23]'}`}>
                      {fac.programs?.length || fac.departmentsCount} Programs
                    </span>
                  </div>
                  <h3 className={`font-display font-bold text-sm leading-snug ${isSelected ? 'text-white' : 'text-[#1E2E47]'}`}>
                    {fac.name}
                  </h3>
                  <p className={`text-[11px] mt-1 line-clamp-2 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {fac.description || fac.campus}
                  </p>
                </div>

                <div className={`pt-2 border-t flex items-center justify-between text-[11px] ${isSelected ? 'border-white/15 text-slate-200' : 'border-slate-100 text-slate-600'}`}>
                  <span>Dean: <strong>{fac.deanName}</strong></span>
                  <span className="font-mono font-bold">{fac.studentsCount} Students</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: IT Manager Faculty Control & Data Collection Console */}
        <div className="lg:col-span-5 rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#9F6E23]">
                IT Manager Control Console
              </span>
              <h2 className="font-display font-extrabold text-lg text-[#1E2E47] mt-0.5">
                {activeFaculty.name}
              </h2>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#DDAD65]" /> {activeFaculty.campus}
              </p>
            </div>
            <Cpu className="w-7 h-7 text-[#13408B] shrink-0" />
          </div>

          {/* Degree Programmes Collected from Website */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E2E47] mb-2 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#DDAD65]" /> Degree Programmes Under This Faculty
            </h4>
            <div className="space-y-1.5">
              {(activeFaculty.programs || ['General Degree Programme']).map(prog => (
                <div key={prog} className="px-3 py-2 rounded-lg bg-[#F8F9FB] border border-[#EAEAEA] text-xs font-semibold text-[#1E2E47] flex items-center justify-between">
                  <span>{prog}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">HEC Active</span>
                </div>
              ))}
            </div>
          </div>

          {/* IT Officer / Clerk Control Assignment */}
          <div className="p-4 rounded-xl bg-[#1E2E47]/5 border border-[#1E2E47]/15 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#1E2E47] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#13408B]" /> Assigned IT Focal Controller
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Sync: {activeFaculty.lastSynced}</span>
            </div>

            <input
              type="text"
              value={itManagerInput}
              onChange={e => setItManagerInput(e.target.value)}
              placeholder="Assign IT Coordinator / Dept Clerk Name"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
            />

            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#9F6E23]" /> {activeFaculty.focalEmail || 'admissions@uop.edu.pk'}
              </span>
              <span>Dean: <strong>{activeFaculty.deanName}</strong></span>
            </div>

            <button
              type="button"
              onClick={() => handleSyncFacultyData(activeFaculty.id)}
              className="w-full py-2.5 rounded-xl bg-[#1E2E47] hover:bg-[#13408B] text-[#DDAD65] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Save IT Controller &amp; Collect Faculty Data
            </button>
          </div>
        </div>
      </div>

      {/* University Leadership & Statutory Offices Pitched from Website */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm">
          <h3 className="font-display font-bold text-base text-[#1E2E47] mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#DDAD65]" /> University of Potohar Executive Leadership
          </h3>
          <div className="space-y-3">
            {uopLeadership.map(leader => (
              <div key={leader.name} className="p-3.5 rounded-xl border border-[#EAEAEA] bg-[#F8F9FB] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div>
                  <span className="text-[10px] font-black uppercase text-[#9F6E23] block">{leader.role}</span>
                  <strong className="text-sm text-[#1E2E47] font-display">{leader.name}</strong>
                </div>
                <span className="text-slate-500 text-[11px]">{leader.office}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm">
          <h3 className="font-display font-bold text-base text-[#1E2E47] mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#13408B]" /> Statutory Directorates &amp; Offices
          </h3>
          <div className="space-y-2.5 text-xs">
            {uopStatutoryOffices.map(off => (
              <div key={off.name} className="p-3 rounded-xl border border-[#EAEAEA] bg-[#F8F9FB] flex items-center justify-between gap-2">
                <div>
                  <strong className="text-[#1E2E47] font-bold block">{off.name}</strong>
                  <span className="text-[11px] text-slate-500">{off.lead} &bull; {off.location}</span>
                </div>
                <span className="font-mono text-[10px] font-bold text-[#13408B] bg-white px-2 py-1 rounded border border-[#EAEAEA] shrink-0">
                  {off.contact}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Register Faculty Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Register Academic Faculty / School">
        <form onSubmit={handleCreateFaculty} className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Code</label>
              <input type="text" required placeholder="e.g. FENG" value={newFac.code} onChange={e => setNewFac({ ...newFac, code: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
            </div>
            <div className="col-span-2">
              <label className="font-bold text-slate-700 block mb-1">Faculty / School Name</label>
              <input type="text" required placeholder="Faculty of Engineering..." value={newFac.name} onChange={e => setNewFac({ ...newFac, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Dean Name</label>
              <input type="text" required placeholder="Prof. Dr..." value={newFac.deanName} onChange={e => setNewFac({ ...newFac, deanName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Assigned IT Manager</label>
              <input type="text" required value={newFac.itManagerAssigned} onChange={e => setNewFac({ ...newFac, itManagerAssigned: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Degree Programmes (comma-separated)</label>
            <input type="text" required placeholder="BS Civil Engineering, BS Electrical Engineering" value={newFac.programsText} onChange={e => setNewFac({ ...newFac, programsText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 font-bold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer">Save Faculty</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
