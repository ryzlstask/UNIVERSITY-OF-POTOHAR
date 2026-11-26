import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { UOPLogo } from '../../components/common/UOPLogo';
import { triggerPrint } from '../../utils/formatters';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  Printer,
  ShieldCheck,
  CreditCard,
  QrCode
} from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { user } = useAuth();
  const { students, programs } = useUniversityData();

  const student = students.find(s => s.rollNo === user?.identifier || s.email === user?.email) || students[0];
  const progInfo = programs.find(p => p.code === student.program || p.name === student.program);
  const [activeTab, setActiveTab] = useState<'profile' | 'idcard'>('profile');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Student Profile &amp; Smart ID</h1>
          <p className="text-xs text-slate-500 mt-0.5">Verified academic records, advisor details, and biometric identity badge.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'profile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Academic Profile
            </button>
            <button
              onClick={() => setActiveTab('idcard')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'idcard' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Digital Smart ID
            </button>
          </div>

          <button
            onClick={triggerPrint}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors shadow-xs no-print"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Card / Records
          </button>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Quick Profile Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs text-center space-y-4">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-uop-navy to-teal-700 text-[#C8A66A] flex items-center justify-center font-bold text-3xl ring-4 ring-slate-100 shadow-md">
              {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>

            <div>
              <h2 className="font-serif text-lg font-bold text-slate-900">{student.name}</h2>
              <p className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full inline-block mt-1">
                {student.rollNo}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-left">
              <div className="p-2.5 rounded-lg bg-slate-50">
                <span className="text-[10px] uppercase font-bold text-slate-400">CGPA</span>
                <p className="text-base font-extrabold text-slate-900">{student.cgpa.toFixed(2)}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50">
                <span className="text-[10px] uppercase font-bold text-slate-400">Attendance</span>
                <p className="text-base font-extrabold text-teal-700">{student.attendancePercentage}%</p>
              </div>
            </div>

            <div className="pt-2 text-left space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{student.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{student.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="line-clamp-1">{student.address}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Academic Breakdown */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-uop-blue" /> Academic Registration Records
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Department</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.department}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Degree Program</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.program} ({progInfo?.durationYears || 4} Years)</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Academic Session</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.session}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Current Semester</span>
                  <p className="text-slate-800 font-bold mt-0.5">Semester {student.currentSemester}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Earned Credit Hours</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.creditHoursCompleted} Cr. Hrs</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Faculty Advisor</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.advisor}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-uop-blue" /> Personal &amp; Emergency Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">National CNIC / B-Form</span>
                  <p className="text-slate-800 font-mono font-bold mt-0.5">{student.cnic}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Guardian / Father Name</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.guardianName}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Date of Admission</span>
                  <p className="text-slate-800 font-bold mt-0.5">{student.enrollmentDate}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">University Fee Status</span>
                  <p className={`font-bold mt-0.5 capitalize ${student.feeStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {student.feeStatus === 'paid' ? 'Paid • Cleared' : `${student.feeStatus} • Action Required`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Digital Smart ID Card View */
        <div className="max-w-xl mx-auto space-y-6">
          <div className="rounded-2xl border-2 border-uop-gold/50 bg-gradient-to-br from-uop-navy via-uop-navy-light to-uop-blue text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
            {/* Top Bar with Logo & University Name */}
            <div className="flex items-center justify-between border-b border-white/20 pb-4">
              <UOPLogo size="md" variant="light" />
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8A66A] block">
                  STUDENT SMART ID
                </span>
                <span className="text-[11px] font-mono text-slate-300">VALID THRU: 2027</span>
              </div>
            </div>

            {/* Center Content: Photo, Details, QR */}
            <div className="flex flex-col sm:flex-row items-center gap-6 my-6">
              <div className="w-28 h-28 rounded-xl bg-white/10 border-2 border-[#C8A66A] flex items-center justify-center font-serif text-3xl font-extrabold text-[#C8A66A] shadow-inner shrink-0">
                {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
              </div>

              <div className="space-y-1.5 text-center sm:text-left flex-1">
                <h3 className="font-serif text-xl font-bold tracking-tight text-[#F7F5EF]">{student.name}</h3>
                <p className="text-xs font-mono font-bold text-teal-300">{student.rollNo}</p>
                <p className="text-xs text-slate-200">{student.program} &bull; {student.department}</p>
                <p className="text-[11px] text-slate-300 font-mono">CNIC: {student.cnic}</p>
              </div>

              {/* Barcode/QR Mockup */}
              <div className="bg-white p-2 rounded-lg shrink-0 shadow-xs flex flex-col items-center">
                <QrCode className="w-16 h-16 text-slate-900" />
                <span className="text-[8px] font-mono text-slate-500 mt-1">UOP-SECURE</span>
              </div>
            </div>

            {/* Bottom Strip */}
            <div className="border-t border-white/15 pt-3 flex items-center justify-between text-[10px] text-slate-300">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#C8A66A]" /> Authorized Smart Campus Card
              </span>
              <span>Registrar Signature: Verified</span>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500 no-print">
            Click <strong>Print Card</strong> above to generate an official verification printout.
          </div>
        </div>
      )}
    </div>
  );
};
