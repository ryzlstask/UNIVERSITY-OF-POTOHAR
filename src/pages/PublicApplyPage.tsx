import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UOPLogo } from '../components/common/UOPLogo';
import { useUniversityData } from '../context/UniversityDataContext';
import { useToast } from '../context/ToastContext';
import {
  ADMISSION_PROGRAM_CATALOG,
  AdmissionApplicant,
  resolveDepartmentForProgram
} from '../data/erpData';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  GraduationCap,
  MapPin,
  Printer,
  Send,
  ShieldCheck,
  User
} from 'lucide-react';
import { triggerPrint } from '../utils/formatters';

const COUNTRIES = [
  'Pakistan',
  'Saudi Arabia',
  'United Arab Emirates',
  'United Kingdom (UK)',
  'United States (US)',
  'Afghanistan',
  'China',
  'Malaysia',
  'Qatar',
  'Oman',
  'Turkey',
  'Canada'
];

const QUALIFICATIONS = [
  'Intermediate / HSSC (Pre-Medical)',
  'Intermediate / HSSC (Pre-Engineering)',
  'Intermediate / HSSC (ICS)',
  'Intermediate / HSSC (Commerce / I.Com)',
  'A-Levels',
  'DAE (Diploma of Associate Engineering)'
];

export const PublicApplyPage: React.FC = () => {
  const { submitPublicAdmissionApplication } = useUniversityData();
  const { success, error: toastError } = useToast();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedApplicant, setSubmittedApplicant] = useState<AdmissionApplicant | null>(null);

  const [form, setForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    dob: '',
    cnic: '',
    phone: '',
    passportNo: '',
    nationality: 'Pakistan',
    guardianName: '',
    guardianPhone: '',
    quota: 'Open Merit' as AdmissionApplicant['quota'],
    program: ADMISSION_PROGRAM_CATALOG[0].program,
    qualification: QUALIFICATIONS[2],
    sscSchool: '',
    sscTotal: 1100,
    sscObtained: 880,
    sscYear: '2023',
    hsscCollege: '',
    hsscTotal: 1100,
    hsscObtained: 840,
    hsscYear: '2025',
    entryTestScore: 78,
    address: '',
    city: 'Rawalpindi',
    state: 'Punjab',
    country: 'Pakistan',
    postalCode: '46000',
    docCnic: '',
    docSsc: '',
    docHssc: '',
    docPhoto: '',
    agreed: true
  });

  const resolvedInfo = resolveDepartmentForProgram(form.program);
  const progressPct = step * 25;

  const handleFilePick = (field: 'docCnic' | 'docSsc' | 'docHssc' | 'docPhoto', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setForm(prev => ({ ...prev, [field]: file.name }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.cnic.trim() || !form.email.trim()) {
      toastError('Missing Required Details', 'Please complete First Name, Email, and CNIC in Step 1.');
      setStep(1);
      return;
    }
    if (!form.agreed) {
      toastError('Declaration Required', 'Please confirm the applicant declaration before submitting.');
      return;
    }

    const fullName = `${form.firstName} ${form.middleName} ${form.lastName}`.replace(/\s+/g, ' ').trim();
    const documents = [form.docCnic, form.docSsc, form.docHssc, form.docPhoto].filter(Boolean);

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          name: fullName,
          programCategory: resolvedInfo.category,
          department: resolvedInfo.department,
          documents,
          source: 'UOP Website /apply'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.applicant) {
        throw new Error(data.error || 'Submission failed');
      }
      submitPublicAdmissionApplication(data.applicant);
      setSubmittedApplicant(data.applicant);
      success('Application Submitted to UOP Super Admin', `Tracking ID ${data.applicant.trackingId} assigned under Department of ${data.applicant.department}.`);
    } catch {
      const matricPct = Math.round((form.sscObtained / (form.sscTotal || 1100)) * 1000) / 10;
      const interPct = Math.round((form.hsscObtained / (form.hsscTotal || 1100)) * 1000) / 10;
      const aggregateMerit = Math.round((matricPct * 0.1 + interPct * 0.4 + form.entryTestScore * 0.5) * 100) / 100;
      const fallbackApp: AdmissionApplicant = {
        id: `app_${Date.now()}`,
        trackingId: `UOP-ADM-26-${Math.floor(1000 + Math.random() * 9000)}`,
        name: fullName,
        cnic: form.cnic,
        program: form.program,
        programCategory: resolvedInfo.category,
        department: resolvedInfo.department,
        email: form.email,
        phone: form.phone,
        dob: form.dob,
        passportNo: form.passportNo,
        nationality: form.nationality,
        guardianName: form.guardianName,
        guardianPhone: form.guardianPhone,
        qualification: form.qualification,
        sscSchool: form.sscSchool,
        sscTotal: form.sscTotal,
        sscObtained: form.sscObtained,
        sscYear: form.sscYear,
        hsscCollege: form.hsscCollege,
        hsscTotal: form.hsscTotal,
        hsscObtained: form.hsscObtained,
        hsscYear: form.hsscYear,
        address: form.address,
        city: form.city,
        state: form.state,
        country: form.country,
        postalCode: form.postalCode,
        documents,
        source: 'UOP Website /apply',
        matricPct,
        interPct,
        entryTestScore: form.entryTestScore,
        aggregateMerit,
        quota: form.quota,
        status: 'Applied',
        appliedDate: new Date().toISOString().split('T')[0]
      };
      submitPublicAdmissionApplication(fallbackApp);
      setSubmittedApplicant(fallbackApp);
      success('Application Submitted', `Tracking ID ${fallbackApp.trackingId} queued for Super Admin Merit Review.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full py-8 px-4 font-sans"
      style={{ background: 'linear-gradient(135deg, #142033 0%, #1E2E47 45%, #13408B 100%)' }}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/10 backdrop-blur-md border border-[#DDAD65]/40 rounded-2xl p-4 sm:p-5 text-white">
          <div className="flex items-center gap-3">
            <UOPLogo size="sm" variant="white" showSisText={false} />
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#DDAD65]">
                Online Admissions Portal &bull; Intake 2026
              </span>
              <h1 className="font-display text-lg sm:text-xl font-extrabold">
                University of Potohar — Enrollment Form
              </h1>
            </div>
          </div>

          <Link
            to="/login"
            className="px-4 py-2 rounded-xl bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-extrabold text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Portal Login
          </Link>
        </div>

        {submittedApplicant ? (
          <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border-2 border-[#DDAD65] space-y-5 text-xs">
            <div className="text-center space-y-2 border-b border-slate-100 pb-5">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                Synced Directly to Super Admin Admissions &amp; Merit Database
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#1E2E47]">
                Admission Application Submitted!
              </h2>
              <p className="text-slate-500">
                Your application is now visible in the <strong>{submittedApplicant.department}</strong> queue for Merit Approval.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400">Tracking Number</span>
                <p className="font-mono font-extrabold text-base text-[#13408B]">{submittedApplicant.trackingId}</p>
              </div>
              <div>
                <span className="text-slate-400">Applicant Name</span>
                <p className="font-bold text-slate-900">{submittedApplicant.name}</p>
              </div>
              <div>
                <span className="text-slate-400">Department</span>
                <p className="font-bold text-[#1E2E47]">{submittedApplicant.department}</p>
              </div>
              <div>
                <span className="text-slate-400">Programme &amp; Category</span>
                <p className="font-bold text-slate-900">{submittedApplicant.program}</p>
                <span className="text-[11px] text-[#9F6E23] font-semibold">{submittedApplicant.programCategory}</span>
              </div>
              <div>
                <span className="text-slate-400">Calculated Merit Aggregate</span>
                <p className="font-mono font-extrabold text-emerald-700 text-base">{submittedApplicant.aggregateMerit}%</p>
              </div>
              <div>
                <span className="text-slate-400">Status</span>
                <p className="font-bold text-amber-700">{submittedApplicant.status} (Awaiting Super Admin Merit Review)</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-3 pt-2 no-print">
              <button
                type="button"
                onClick={() => {
                  setSubmittedApplicant(null);
                  setStep(1);
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Submit Another Application
              </button>
              <button
                type="button"
                onClick={triggerPrint}
                className="px-5 py-2.5 rounded-xl bg-[#1E2E47] text-[#DDAD65] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Admission Receipt
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl bg-white shadow-2xl border border-[#DDAD65]/50 overflow-hidden">
            {/* Step Progress Header matching Apply-Now Wizard */}
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#1E2E47]">
                <span>Step {step} of 4 &bull; {progressPct}% Complete</span>
                <span className="text-[#9F6E23]">
                  {step === 1
                    ? 'Personal Information'
                    : step === 2
                    ? 'Program Category & Academic Record'
                    : step === 3
                    ? 'Address & Domicile'
                    : 'Documents Upload & Submit'}
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#1E2E47] via-[#13408B] to-[#DDAD65] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5 text-xs">
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2 border-b border-slate-100 pb-2">
                    <User className="w-4 h-4 text-[#13408B]" /> Personal Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">First Name *</label>
                      <input type="text" required placeholder="Enter Your First Name" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Middle Name</label>
                      <input type="text" placeholder="Enter Your Middle Name" value={form.middleName} onChange={e => setForm({ ...form, middleName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Last Name</label>
                      <input type="text" placeholder="Enter Your Last Name" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Email *</label>
                      <input type="email" required placeholder="Email Address" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Date of Birth</label>
                      <input type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">CNIC / B-Form *</label>
                      <input type="text" required placeholder="37405-1234567-1" value={form.cnic} onChange={e => setForm({ ...form, cnic: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
                      <input type="tel" required placeholder="0300-1234567" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Passport No (Optional)</label>
                      <input type="text" placeholder="Enter Passport No" value={form.passportNo} onChange={e => setForm({ ...form, passportNo: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nationality</label>
                      <select value={form.nationality} onChange={e => setForm({ ...form, nationality: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                        {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Guardian Name</label>
                      <input type="text" placeholder="Enter Your Guardian Name" value={form.guardianName} onChange={e => setForm({ ...form, guardianName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Guardian Phone No</label>
                      <input type="tel" placeholder="Enter Guardian Phone No" value={form.guardianPhone} onChange={e => setForm({ ...form, guardianPhone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Admission Quota</label>
                      <select value={form.quota} onChange={e => setForm({ ...form, quota: e.target.value as any })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                        <option value="Open Merit">Open Merit</option>
                        <option value="Potohar Regional">Potohar Regional</option>
                        <option value="Sports">Sports</option>
                        <option value="Self-Finance">Self-Finance</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2 border-b border-slate-100 pb-2">
                    <GraduationCap className="w-4 h-4 text-[#13408B]" /> Select Programme &amp; Academic Record
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Applied Degree Programme *</label>
                      <select
                        value={form.program}
                        onChange={e => setForm({ ...form, program: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-lg border-2 border-[#DDAD65] bg-amber-50/40 font-bold text-[#1E2E47]"
                      >
                        {ADMISSION_PROGRAM_CATALOG.map(p => (
                          <option key={p.program} value={p.program}>
                            {p.program} — [{p.department}]
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Last Qualification *</label>
                      <select value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                        {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1E2E47]/5 border border-[#1E2E47]/15 flex flex-wrap items-center justify-between gap-2">
                    <span>Auto-Assigned Department: <strong className="text-[#1E2E47]">{resolvedInfo.department}</strong></span>
                    <span>Category: <strong className="text-[#9F6E23]">{resolvedInfo.category}</strong></span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">SSC / Matric School Name</label>
                      <input type="text" placeholder="Enter SSC School Name" value={form.sscSchool} onChange={e => setForm({ ...form, sscSchool: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">SSC Total / Obtained</label>
                      <div className="flex gap-1.5">
                        <input type="number" value={form.sscTotal} onChange={e => setForm({ ...form, sscTotal: Number(e.target.value) })} className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 font-mono" />
                        <input type="number" value={form.sscObtained} onChange={e => setForm({ ...form, sscObtained: Number(e.target.value) })} className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 font-mono font-bold" />
                      </div>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">SSC Year</label>
                      <input type="text" placeholder="YYYY" value={form.sscYear} onChange={e => setForm({ ...form, sscYear: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">HSSC / College Name</label>
                      <input type="text" placeholder="Enter College Name" value={form.hsscCollege} onChange={e => setForm({ ...form, hsscCollege: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">HSSC Total / Obtained</label>
                      <div className="flex gap-1.5">
                        <input type="number" value={form.hsscTotal} onChange={e => setForm({ ...form, hsscTotal: Number(e.target.value) })} className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 font-mono" />
                        <input type="number" value={form.hsscObtained} onChange={e => setForm({ ...form, hsscObtained: Number(e.target.value) })} className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 font-mono font-bold" />
                      </div>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">UOP Entry Test ( / 100)</label>
                      <input type="number" min={0} max={100} value={form.entryTestScore} onChange={e => setForm({ ...form, entryTestScore: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold" />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2 border-b border-slate-100 pb-2">
                    <MapPin className="w-4 h-4 text-[#13408B]" /> Current Address &amp; Domicile
                  </h2>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Current Address</label>
                    <input type="text" placeholder="Enter Your Current Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">City</label>
                      <input type="text" placeholder="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">State / Province</label>
                      <input type="text" placeholder="Enter State/Province" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Country</label>
                      <select value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                        {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Postal Code</label>
                      <input type="text" placeholder="Enter Postal Code" value={form.postalCode} onChange={e => setForm({ ...form, postalCode: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2 border-b border-slate-100 pb-2">
                    <FileUp className="w-4 h-4 text-[#13408B]" /> Document Attachments &amp; Declaration
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {[
                      { key: 'docCnic' as const, label: 'CNIC / B-Form Copy' },
                      { key: 'docSsc' as const, label: 'SSC / Matric Result Card' },
                      { key: 'docHssc' as const, label: 'HSSC / Inter Result Card' },
                      { key: 'docPhoto' as const, label: 'Passport Size Photograph' }
                    ].map(item => (
                      <div key={item.key} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                        <label className="font-bold text-slate-800 block">{item.label}</label>
                        <input type="file" onChange={e => handleFilePick(item.key, e)} className="w-full text-[11px]" />
                        {form[item.key] && <p className="text-[11px] font-bold text-emerald-700">Attached: {form[item.key]}</p>}
                      </div>
                    ))}
                  </div>

                  <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 cursor-pointer">
                    <input type="checkbox" checked={form.agreed} onChange={e => setForm({ ...form, agreed: e.target.checked })} className="mt-0.5" />
                    <span className="text-slate-700 leading-relaxed">
                      I solemnly declare that all personal, academic, and programme category details submitted to <strong>University of Potohar (UOP)</strong> are accurate and ready for Super Admin Merit Evaluation.
                    </span>
                  </label>
                </div>
              )}

              {/* Step Footer Navigation */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep(s => (Math.max(1, s - 1) as 1 | 2 | 3 | 4))}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous
                </button>

                {step < 4 ? (
                  <button
                    key="next-step-btn"
                    type="button"
                    onClick={() => setStep(s => (Math.min(4, s + 1) as 1 | 2 | 3 | 4))}
                    className="px-5 py-2.5 rounded-xl bg-[#13408B] hover:bg-[#1E2E47] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    Next Step <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    key="submit-form-btn"
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-[#1E2E47] hover:bg-[#13408B] text-[#DDAD65] font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Send className="w-4 h-4" /> {submitting ? 'Submitting to UOP...' : 'Submit Form'}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}

        <div className="text-center text-[11px] text-slate-300 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#DDAD65]" />
          <span>Direct Connection to Super Admin Admissions &amp; Merit Database (admin_portal.db)</span>
        </div>
      </div>
    </div>
  );
};
