import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import {
  GraduationCap,
  BookOpen,
  GitBranch,
  History,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const CurriculumModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('programmes');
  const { programs, courses } = useUniversityData();
  const { success } = useToast();
  const [selectedVersion, setSelectedVersion] = useState<'v2026' | 'v2023'>('v2026');

  const tabs: ErpTab[] = [
    { id: 'programmes', label: 'Degree Programmes & Structure', icon: GraduationCap },
    { id: 'catalogue', label: 'Course Catalogue & Subjects', icon: BookOpen },
    { id: 'prerequisites', label: 'Credit Hours & Prerequisites', icon: GitBranch },
    { id: 'versioning', label: 'Curriculum Versioning', icon: History },
    { id: 'accreditation', label: 'Accreditation Mapping', icon: ShieldCheck, badge: 'NCEAC/HEC' }
  ];

  const prerequisiteMap = [
    { course: 'CS-301 Database System', credits: '3+1', prerequisite: 'CS-201 Data Structures & Algorithms', semester: 6, core: true },
    { course: 'CS-304 Theory of Automata', credits: '3+0', prerequisite: 'CS-105 Discrete Structures', semester: 6, core: true },
    { course: 'CS-401 Artificial Intelligence', credits: '3+1', prerequisite: 'CS-201 Data Structures & Probability', semester: 6, core: true },
    { course: 'SE-306 Software Design & Arch.', credits: '3+0', prerequisite: 'SE-302 Software Requirement Engg.', semester: 6, core: true },
    { course: 'CS-308 Mobile App Development', credits: '2+1', prerequisite: 'CS-104 Object Oriented Programming', semester: 6, core: false }
  ];

  const ploMapping = [
    { plo: 'PLO-1: Engineering & Computing Knowledge', body: 'NCEAC / HEC', compliance: '100% Aligned', mappedCourses: 'CS-101, CS-201, CS-301, CS-304' },
    { plo: 'PLO-2: Problem Analysis & Modeling', body: 'NCEAC / PEC', compliance: '100% Aligned', mappedCourses: 'SE-302, CS-401, MATH-202' },
    { plo: 'PLO-3: Design & Development of Solutions', body: 'NCEAC / PEC', compliance: '96% Aligned', mappedCourses: 'SE-305, SE-306, CS-308' },
    { plo: 'PLO-8: Ethics & Academic Integrity', body: 'HEC QEC', compliance: '100% Aligned', mappedCourses: 'HUM-101, SE-305' }
  ];

  return (
    <ErpModuleShell
      domainNumber="03"
      title="Academic & Curriculum Management"
      subtitle="OBE degree programme roadmaps, prerequisite dependency trees, curriculum revision control, and HEC / NCEAC / PEC accreditation mapping."
      icon={BookOpen}
      accentColor="#1e3a8a"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'programmes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {programs.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-800 font-mono font-bold text-xs">{p.code}</span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">{p.degreeType}</span>
              </div>
              <h3 className="font-serif font-bold text-base text-slate-900">{p.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{p.department}</p>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center text-xs">
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-[10px] text-slate-400 block">Duration</span>
                  <strong className="text-slate-900">{p.durationYears} Yrs</strong>
                </div>
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-[10px] text-slate-400 block">Credits</span>
                  <strong className="text-slate-900">{p.totalCredits} Cr</strong>
                </div>
                <div className="bg-slate-50 p-2 rounded">
                  <span className="text-[10px] text-slate-400 block">Enrolled</span>
                  <strong className="text-teal-700">{p.activeStudents}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'catalogue' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm overflow-x-auto">
          <h3 className="font-serif font-bold text-base text-slate-900 mb-4">University Master Course Catalogue</h3>
          <table className="w-full text-xs text-left border border-slate-200">
            <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Code</th>
                <th className="py-2.5 px-3">Course Subject Title</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3 text-center">Credit Hrs</th>
                <th className="py-2.5 px-3 text-center">Semester</th>
                <th className="py-2.5 px-3">Assigned Instructor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-indigo-800">{c.code}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{c.title}</td>
                  <td className="py-2.5 px-3 text-slate-600">{c.department}</td>
                  <td className="py-2.5 px-3 text-center font-mono">{c.creditHours}</td>
                  <td className="py-2.5 px-3 text-center font-mono">{c.semester}th</td>
                  <td className="py-2.5 px-3 text-slate-700">{c.instructorName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'prerequisites' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">Credit Hours Breakdown &amp; Prerequisite Dependency Matrix</h3>
          <div className="space-y-2.5">
            {prerequisiteMap.map((item) => (
              <div key={item.course} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{item.course}</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-mono font-bold">Credits: {item.credits}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">Semester {item.semester}</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${item.core ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800'}`}>
                      {item.core ? 'Computing Core' : 'Domain Elective'}
                    </span>
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Mandatory Prerequisite</span>
                  <span className="font-semibold text-rose-700">{item.prerequisite}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'versioning' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Curriculum Revision Control (HEC Undergraduate Policy)</h3>
              <p className="text-xs text-slate-500">Compare active batch syllabi and approve version rollouts</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedVersion('v2026')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${selectedVersion === 'v2026' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                HEC Policy v2026 (Active)
              </button>
              <button
                type="button"
                onClick={() => setSelectedVersion('v2023')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${selectedVersion === 'v2023' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                Legacy Batch v2023
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2">
              <span className="font-bold text-indigo-900 text-sm block">Selected Schema: {selectedVersion.toUpperCase()}</span>
              <p className="text-slate-700">Total Required Credit Hours: <strong>{selectedVersion === 'v2026' ? '134 Cr' : '130 Cr'}</strong></p>
              <p className="text-slate-700">Mandatory Internship / Capstone: <strong>{selectedVersion === 'v2026' ? '3 Cr Industry Internship + 6 Cr FYP' : '6 Cr FYP Only'}</strong></p>
              <p className="text-slate-700">General Education Cluster: <strong>{selectedVersion === 'v2026' ? '30 Cr (HEC UG-2023/26 Compliant)' : '19 Cr'}</strong></p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
              <div>
                <span className="font-bold text-slate-900 text-sm block">Academic Council Endorsement</span>
                <p className="text-slate-600 mt-1">Approved by Board of Studies &amp; Academic Council Meeting #24.</p>
              </div>
              <button
                type="button"
                onClick={() => success('Curriculum Snapshot Exported', `Syllabus schema ${selectedVersion} locked for current intake.`)}
                className="mt-3 px-3 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs self-start cursor-pointer"
              >
                Verify &amp; Lock Version
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'accreditation' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-slate-900">NCEAC / PEC / HEC Outcome-Based Education (OBE) PLO Mapping</h3>
          <div className="space-y-2.5">
            {ploMapping.map((item) => (
              <div key={item.plo} className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{item.plo}</span>
                  <p className="text-slate-500 mt-0.5">Mapped Courses: <span className="font-mono text-indigo-800 font-semibold">{item.mappedCourses}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">{item.body}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {item.compliance}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ErpModuleShell>
  );
};
