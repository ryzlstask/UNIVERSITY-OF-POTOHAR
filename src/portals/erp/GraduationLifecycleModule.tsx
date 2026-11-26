import React, { useState } from 'react';
import { ErpModuleShell, ErpTab } from '../../components/common/ErpModuleShell';
import { initialDegreeVerifications, DegreeVerificationRecord } from '../../data/erpData';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { triggerPrint } from '../../utils/formatters';
import { PrintHeader } from '../../components/common/PrintHeader';
import {
  GraduationCap,
  CheckSquare,
  ShieldCheck,
  FileText,
  Award,
  Search,
  Printer,
  CheckCircle2,
  XCircle,
  QrCode
} from 'lucide-react';

export const GraduationLifecycleModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState('audit');
  const { students } = useUniversityData();
  const { success } = useToast();

  const [records, setRecords] = useState<DegreeVerificationRecord[]>(initialDegreeVerifications);
  const [selectedRoll, setSelectedRoll] = useState(students[0]?.rollNo || 'S24-0151');
  const [verifyQuery, setVerifyQuery] = useState('UOP-DEG-2025-001482');

  const tabs: ErpTab[] = [
    { id: 'audit', label: 'Degree Audit', icon: CheckSquare },
    { id: 'eligibility', label: 'Graduation Eligibility', icon: GraduationCap },
    { id: 'clearance', label: 'Final Clearance (Acad & Fin)', icon: ShieldCheck },
    { id: 'transcripts', label: 'Transcripts & Certificates', icon: FileText },
    { id: 'generation', label: 'Degree Generation', icon: Award },
    { id: 'verification', label: 'Degree Verification', icon: Search, badge: 'QR Public' }
  ];

  const activeStudent = students.find(s => s.rollNo === selectedRoll) || students[0];
  const activeClearance = records.find(r => r.rollNo === activeStudent?.rollNo) || records[1];

  const toggleClearanceDept = (deptKey: keyof DegreeVerificationRecord['clearanceStatus']) => {
    setRecords(prev =>
      prev.map(r =>
        r.id === activeClearance.id
          ? {
              ...r,
              clearanceStatus: { ...r.clearanceStatus, [deptKey]: !r.clearanceStatus[deptKey] }
            }
          : r
      )
    );
    success('Clearance Updated', `${deptKey.toUpperCase()} clearance status toggled for ${activeClearance.studentName}.`);
  };

  const verifiedMatch = records.find(
    r =>
      r.degreeSerialNo.toLowerCase() === verifyQuery.trim().toLowerCase() ||
      r.rollNo.toLowerCase() === verifyQuery.trim().toLowerCase()
  );

  return (
    <ErpModuleShell
      domainNumber="15"
      title="Graduation & Alumni Lifecycle (Future Deployments Ready)"
      subtitle="Automated HEC credit hour degree audit, graduation eligibility validation, multi-department final clearance, official transcripts, convocation degree generation, and QR verification."
      icon={GraduationCap}
      accentColor="#4a0404"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      actions={
        <div className="flex items-center gap-2">
          <select
            value={selectedRoll}
            onChange={(e) => setSelectedRoll(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-white/15 border border-white/25 text-xs font-bold text-white focus:outline-none"
          >
            {students.map(s => (
              <option key={s.id} value={s.rollNo} className="text-slate-900">
                {s.rollNo} — {s.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={triggerPrint}
            className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Document
          </button>
        </div>
      }
    >
      <PrintHeader
        documentTitle="University of Potohar — Controller of Examinations Official Credential"
        referenceNo={`UOP/GRAD/${activeStudent?.rollNo}`}
        department="Office of Graduation Audit & Convocation"
      />

      {activeTab === 'audit' && activeStudent && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-serif font-bold text-lg text-slate-900">{activeStudent.name} ({activeStudent.rollNo})</h3>
              <p className="text-slate-500">Program: <strong>{activeStudent.program}</strong> &bull; Department of {activeStudent.department}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-bold">
              Credits Completed: {activeStudent.creditHoursCompleted} / 136 Cr
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { group: 'Computing Core & Math', req: 54, done: Math.min(54, activeStudent.creditHoursCompleted) },
              { group: 'Major Core & Engineering', req: 48, done: Math.max(0, Math.min(48, activeStudent.creditHoursCompleted - 54)) },
              { group: 'General Ed & FYP Thesis', req: 34, done: Math.max(0, activeStudent.creditHoursCompleted - 102) }
            ].map(item => {
              const pct = Math.round((item.done / item.req) * 100);
              return (
                <div key={item.group} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-slate-900 block">{item.group}</span>
                  <div className="flex justify-between font-mono text-slate-600">
                    <span>Completed: {item.done} Cr</span>
                    <span>Required: {item.req} Cr</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-700 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'eligibility' && activeStudent && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <h3 className="font-serif font-bold text-base text-slate-900">HEC &amp; UOP Statutory Graduation Eligibility Rules</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { rule: 'Minimum Cumulative GPA >= 2.00 / 4.00', pass: activeStudent.cgpa >= 2.0, val: `${activeStudent.cgpa.toFixed(2)} CGPA` },
              { rule: 'Zero Unresolved Fail (F) Grades in Core Courses', pass: true, val: '0 Active F-Grades' },
              { rule: 'Minimum 130–136 Credit Hours Fulfilled', pass: activeStudent.creditHoursCompleted >= 130, val: `${activeStudent.creditHoursCompleted} / 136 Cr` },
              { rule: 'All Tuition & Hostel Dues Cleared', pass: activeStudent.feeStatus === 'paid', val: activeStudent.feeStatus.toUpperCase() }
            ].map(check => (
              <div key={check.rule} className={`p-4 rounded-xl border flex items-center justify-between ${check.pass ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                <div>
                  <span className="font-bold text-slate-900 block">{check.rule}</span>
                  <span className="font-mono text-slate-600">{check.val}</span>
                </div>
                {check.pass ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <XCircle className="w-5 h-5 text-amber-600 shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'clearance' && activeClearance && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <h3 className="font-serif font-bold text-base text-slate-900">Multi-Department Final Clearance Sign-Off ({activeClearance.studentName})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {(['academic', 'finance', 'library', 'hostel', 'lab'] as const).map(dept => {
              const cleared = activeClearance.clearanceStatus[dept];
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => toggleClearanceDept(dept)}
                  className={`p-4 rounded-xl border text-center space-y-2 transition-all cursor-pointer ${
                    cleared ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'
                  }`}
                >
                  <span className="uppercase font-extrabold tracking-wider block">{dept}</span>
                  <span className="font-bold block">{cleared ? 'CLEARED' : 'PENDING'}</span>
                  <span className="text-[10px] opacity-75 block">Click to toggle</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'transcripts' && activeStudent && (
        <div className="rounded-2xl border-2 border-slate-800 bg-white p-8 shadow-md max-w-3xl mx-auto space-y-4 text-xs">
          <div className="text-center border-b-2 border-slate-900 pb-4">
            <h2 className="font-serif text-xl font-black tracking-widest text-slate-900 uppercase">University of Potohar</h2>
            <p className="font-bold text-slate-600 uppercase tracking-wider mt-1">Official Academic Transcript (Provisional)</p>
          </div>
          <div className="grid grid-cols-2 gap-3 font-medium">
            <div>Student Name: <strong>{activeStudent.name}</strong></div>
            <div>Roll Number: <strong className="font-mono">{activeStudent.rollNo}</strong></div>
            <div>Degree Program: <strong>{activeStudent.program}</strong></div>
            <div>Cumulative GPA: <strong className="font-mono text-teal-800">{activeStudent.cgpa.toFixed(2)} / 4.00</strong></div>
          </div>
          <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-500">
            <span>Controller of Examinations Seal</span>
            <span className="font-mono">Verified Digital Signature: UOP-TR-{activeStudent.rollNo}</span>
          </div>
        </div>
      )}

      {activeTab === 'generation' && activeStudent && (
        <div className="rounded-2xl border-4 border-double border-[#C8A66A] bg-[#FFFCF5] p-8 shadow-xl max-w-3xl mx-auto text-center space-y-5">
          <Award className="w-12 h-12 text-[#C8A66A] mx-auto" />
          <div>
            <h2 className="font-serif text-2xl font-black text-slate-900 tracking-widest uppercase">University of Potohar</h2>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-800 font-bold mt-1">Chartered by Government &bull; Recognized by HEC</p>
          </div>
          <p className="text-sm text-slate-700 italic">Upon the recommendation of the Academic Council and Syndicate, it is hereby certified that</p>
          <h3 className="font-serif text-2xl font-bold text-slate-900 underline decoration-[#C8A66A]">{activeStudent.name}</h3>
          <p className="text-xs text-slate-700 max-w-lg mx-auto leading-relaxed">
            having fulfilled all statutory requirements of the <strong>{activeStudent.program}</strong> with a Cumulative GPA of{' '}
            <strong>{activeStudent.cgpa.toFixed(2)}</strong>, is eligible for the award of the Degree at the Annual Convocation.
          </p>
          <div className="flex items-center justify-between pt-6 border-t border-amber-200/80 text-xs text-slate-600">
            <span>Vice Chancellor</span>
            <div className="p-1.5 bg-white border border-amber-300 rounded">
              <QrCode className="w-10 h-10 text-slate-900" />
            </div>
            <span>Controller of Examinations</span>
          </div>
        </div>
      )}

      {activeTab === 'verification' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm max-w-2xl mx-auto space-y-5 text-xs">
          <h3 className="font-serif font-bold text-base text-slate-900 text-center">Public Employer &amp; HEC Degree Verification Portal</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={verifyQuery}
              onChange={(e) => setVerifyQuery(e.target.value)}
              placeholder="Enter Degree Serial (e.g. UOP-DEG-2025-001482) or Roll No"
              className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono font-bold"
            />
          </div>
          {verifiedMatch ? (
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-300 space-y-2 text-emerald-950">
              <div className="flex items-center gap-2 font-black text-sm text-emerald-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" /> AUTHENTIC UOP CREDENTIAL VERIFIED
              </div>
              <p>Graduate Name: <strong>{verifiedMatch.studentName}</strong> S/O {verifiedMatch.fatherName}</p>
              <p>Degree Serial: <strong className="font-mono">{verifiedMatch.degreeSerialNo}</strong> &bull; Roll No: <strong className="font-mono">{verifiedMatch.rollNo}</strong></p>
              <p>Program: <strong>{verifiedMatch.program}</strong> &bull; CGPA: <strong>{verifiedMatch.cgpa}</strong></p>
              <p className="font-mono text-[10px] text-emerald-700">Cryptographic Hash: {verifiedMatch.verifiedHash}</p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold">
              No matching degree credential found for "{verifyQuery}". Try `UOP-DEG-2025-001482` or `S24-0151`.
            </div>
          )}
        </div>
      )}
    </ErpModuleShell>
  );
};
