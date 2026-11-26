import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { initialFaculties, FacultySchool } from '../../data/erpData';
import { Modal } from '../../components/common/Modal';
import {
  Building2,
  Layers,
  Settings2,
  Plus,
  MapPin,
  Users,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export const CoreAdminModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('faculties');
  const { departments } = useUniversityData();
  const { success } = useToast();

  const [faculties, setFaculties] = useState<FacultySchool[]>(initialFaculties);
  const [isAddFacultyOpen, setIsAddFacultyOpen] = useState(false);
  const [newFac, setNewFac] = useState({ code: '', name: '', deanName: '', campus: 'Main Campus (Potohar)' });

  const [univConfig, setUnivConfig] = useState({
    universityName: 'University of Potohar (UOP)',
    charterNo: 'HEC/POT/2012-084',
    currentSession: 'Spring 2026',
    academicYear: '2025–2026',
    minAttendancePct: 75,
    passingGpa: 2.0,
    workingDays: 'Monday – Friday',
    mainCampusAddress: 'Potohar Academic Enclave, Rawalpindi / Islamabad'
  });

  const tabs: ErpTab[] = [
    { id: 'faculties', label: 'Faculties & Schools', icon: Layers },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'setup', label: 'University Setup', icon: Settings2 }
  ];

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    const created: FacultySchool = {
      id: `fac_sch_${Date.now()}`,
      code: newFac.code.toUpperCase(),
      name: newFac.name,
      deanName: newFac.deanName,
      established: '2026',
      departmentsCount: 1,
      studentsCount: 0,
      campus: newFac.campus
    };
    setFaculties([...faculties, created]);
    setIsAddFacultyOpen(false);
    setNewFac({ code: '', name: '', deanName: '', campus: 'Main Campus (Potohar)' });
    success('Faculty Created', `${created.name} added to UOP organizational hierarchy.`);
  };

  return (
    <ErpModuleShell
      domainNumber="02"
      title="Core Administration & Organization"
      subtitle="Configure university-wide organizational hierarchy across Faculties, Schools, Academic Departments, Campuses, and Charter Policies."
      icon={Building2}
      accentColor="#102B46"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        activeTab === 'faculties' && (
          <button
            type="button"
            onClick={() => setIsAddFacultyOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 hover:bg-amber-300 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Register Faculty / School
          </button>
        )
      }
    >
      {activeTab === 'faculties' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {faculties.map((fac) => (
            <div key={fac.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-1 rounded-md text-xs font-black bg-navy-50 bg-slate-900 text-amber-300 font-mono">
                  {fac.code}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Est. {fac.established}</span>
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">{fac.name}</h3>
              <p className="text-xs text-slate-600 mt-1">
                Dean: <strong className="text-slate-800">{fac.deanName}</strong>
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Departments</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{fac.departmentsCount}</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Enrollment</span>
                  <span className="font-mono font-bold text-teal-800 text-sm">{fac.studentsCount}</span>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-teal-600" />
                <span>{fac.campus}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'departments' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">Academic Departments Registry</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department Title</th>
                <th className="py-3 px-4">Chairperson / HOD</th>
                <th className="py-3 px-4 text-center">Faculty</th>
                <th className="py-3 px-4 text-center">Students</th>
                <th className="py-3 px-4 text-center">Est.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {departments.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-bold text-teal-800">{d.code}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{d.name}</td>
                  <td className="py-3 px-4 text-slate-700">{d.headName}</td>
                  <td className="py-3 px-4 text-center font-mono">{d.facultyCount}</td>
                  <td className="py-3 px-4 text-center font-mono font-bold">{d.studentCount}</td>
                  <td className="py-3 px-4 text-center text-slate-500">{d.established}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'setup' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Institutional Charter &amp; Session Setup</h3>
              <p className="text-xs text-slate-500">Global university governance rules synchronized across all 6 portals</p>
            </div>
            <button
              type="button"
              onClick={() => success('Configuration Saved', 'University setup rules updated and broadcast to all portals.')}
              className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Master Setup
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">University Official Name</label>
              <input
                type="text"
                value={univConfig.universityName}
                onChange={(e) => setUnivConfig({ ...univConfig, universityName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">HEC Charter Reference</label>
              <input
                type="text"
                value={univConfig.charterNo}
                onChange={(e) => setUnivConfig({ ...univConfig, charterNo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Active Semester Session</label>
              <input
                type="text"
                value={univConfig.currentSession}
                onChange={(e) => setUnivConfig({ ...univConfig, currentSession: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Mandatory Attendance Threshold (%)</label>
              <input
                type="number"
                value={univConfig.minAttendancePct}
                onChange={(e) => setUnivConfig({ ...univConfig, minAttendancePct: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Minimum Graduation CGPA</label>
              <input
                type="number"
                step="0.1"
                value={univConfig.passingGpa}
                onChange={(e) => setUnivConfig({ ...univConfig, passingGpa: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Main Campus Address</label>
              <input
                type="text"
                value={univConfig.mainCampusAddress}
                onChange={(e) => setUnivConfig({ ...univConfig, mainCampusAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center gap-3 text-xs text-amber-900">
            <Calendar className="w-5 h-5 text-amber-700 shrink-0" />
            <span>
              <strong>Campuses Active:</strong> Main Campus (Potohar Academic Enclave) &bull; City Executive Campus (Rawalpindi) &bull; Teaching Schedule: {univConfig.workingDays}
            </span>
          </div>
        </div>
      )}

      <Modal isOpen={isAddFacultyOpen} onClose={() => setIsAddFacultyOpen(false)} title="Register New Faculty / School">
        <form onSubmit={handleAddFaculty} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Faculty Code</label>
            <input required placeholder="e.g., FHS" value={newFac.code} onChange={(e) => setNewFac({ ...newFac, code: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Faculty / School Title</label>
            <input required placeholder="e.g., Faculty of Health Sciences" value={newFac.name} onChange={(e) => setNewFac({ ...newFac, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Appointed Dean</label>
            <input required placeholder="Prof. Dr. ..." value={newFac.deanName} onChange={(e) => setNewFac({ ...newFac, deanName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 cursor-pointer">
            Create Faculty School
          </button>
        </form>
      </Modal>
    </ErpModuleShell>
  );
};
