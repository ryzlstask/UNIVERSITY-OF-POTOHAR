import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { GripVertical, Copy, Check, ExternalLink } from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { success } = useToast();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const rollNumber = user?.identifier || 'S24-0151';

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    success('Copied to Clipboard', text);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto font-sans select-none animate-fade-in">
      {/* 1. Official Email / Wifi Credentials Card matching Image 2 */}
      <div className="rounded-xl border border-slate-300/80 bg-white shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.03)] overflow-hidden transition-all hover:shadow-[0_16px_36px_-6px_rgba(0,0,0,0.12)]">
        {/* 3D Gradient Header Banner */}
        <div
          className="py-3 px-4 sm:px-5 text-white font-bold text-sm tracking-wide flex items-center justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span className="drop-shadow-sm font-sans font-extrabold text-sm tracking-wide">Official Email/Wifi Credentials</span>
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded text-white font-mono font-bold tracking-wider">
            PORTAL ACCESS
          </span>
        </div>

        {/* Card Body with Two Columns */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-800">
          {/* Email Credentials */}
          <div className="space-y-2">
            <h4 className="font-extrabold text-sm text-slate-900 border-b border-slate-200 pb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-600" />
              Email Credentials
            </h4>
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/70">
                <div>
                  <span className="font-bold text-slate-900 block text-[11px]">Email Address</span>
                  <span className="font-mono text-teal-800 font-bold text-xs">{rollNumber}@student.uop.edu.pk</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(`${rollNumber}@student.uop.edu.pk`, 'email')}
                  className="text-slate-400 hover:text-teal-700 p-1.5 rounded hover:bg-white transition-all shadow-xs"
                  title="Copy email"
                >
                  {copiedKey === 'email' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/70">
                <div>
                  <span className="font-bold text-slate-900 block text-[11px]">Password</span>
                  <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs">
                    rv885a
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard('rv885a', 'epass')}
                  className="text-slate-400 hover:text-teal-700 p-1.5 rounded hover:bg-white transition-all shadow-xs"
                  title="Copy password"
                >
                  {copiedKey === 'epass' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Wifi Credentials */}
          <div className="space-y-2">
            <h4 className="font-extrabold text-sm text-slate-900 border-b border-slate-200 pb-1.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sky-600" />
              Wifi Credentials
            </h4>
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/70">
                <div>
                  <span className="font-bold text-slate-900 block text-[11px]">Username</span>
                  <span className="font-mono text-sky-800 font-bold text-xs">{rollNumber}@uop.edu.pk</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(`${rollNumber}@uop.edu.pk`, 'wifiuser')}
                  className="text-slate-400 hover:text-teal-700 p-1.5 rounded hover:bg-white transition-all shadow-xs"
                  title="Copy username"
                >
                  {copiedKey === 'wifiuser' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/70">
                <div>
                  <span className="font-bold text-slate-900 block text-[11px]">Password</span>
                  <span className="font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs">
                    ac334l
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard('ac334l', 'wifipass')}
                  className="text-slate-400 hover:text-teal-700 p-1.5 rounded hover:bg-white transition-all shadow-xs"
                  title="Copy password"
                >
                  {copiedKey === 'wifipass' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Campus Awareness Slogans Card matching Image 2 */}
      <div className="rounded-xl border border-slate-300/80 bg-white shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.03)] overflow-hidden">
        <div
          className="py-3 px-4 sm:px-5 text-white font-bold text-sm tracking-wide flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span className="font-extrabold">Campus Awareness Slogans</span>
          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-[#ea580c] text-white tracking-wider shadow-xs">
            NEW
          </span>
        </div>

        <div className="p-4 sm:p-5 text-xs text-slate-700 leading-relaxed space-y-2.5">
          <p className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0 shadow-xs" />
            <span><strong className="text-slate-900 font-bold">Academic Integrity:</strong> Say NO to plagiarism. Genuine scholarship shapes visionary leaders.</span>
          </p>
          <p className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0 shadow-xs" />
            <span><strong className="text-slate-900 font-bold">Drug-Free &amp; Smoke-Free Campus:</strong> UOP maintains zero-tolerance policy against smoking and illicit substances.</span>
          </p>
          <p className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-600 shrink-0 shadow-xs" />
            <span><strong className="text-slate-900 font-bold">Mandatory Attendance:</strong> 75% attendance in each course is required by University of Potohar rules to appear in semester examinations.</span>
          </p>
        </div>
      </div>

      {/* 3. Latest Notifications Card matching exact screenshot Image 2 */}
      <div className="rounded-xl border border-slate-300/80 bg-white shadow-[0_12px_28px_-6px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.03)] overflow-hidden">
        <div
          className="py-3 px-4 sm:px-5 text-white font-bold text-sm tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
          style={{
            background: 'linear-gradient(90deg, #1E2E47 0%, #13408B 100%)'
          }}
        >
          <span className="font-extrabold tracking-wide">Latest Notifications</span>
        </div>

        <div className="p-4 sm:p-5 space-y-5 text-xs text-slate-800 leading-relaxed">
          {/* Notification 1 */}
          <div className="flex items-start gap-2.5">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-slate-900 text-[13px] block">
                Khyber Pakhtunkhwa / Potohar Education Foundation Merit-cum-Inaffordability Scholarship Scheme 2026-27
              </span>
              <p className="text-slate-600">
                For more details of Khyber Pakhtunkhwa / Potohar Education Foundation Merit-cum-Inaffordability Scholarship Scheme 2026-27, please visit UOP website for more details:{' '}
                <a
                  href="https://www.uop.edu.pk/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-700 font-semibold hover:underline"
                >
                  https://www.uop.edu.pk/
                </a>{' '}
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#ea580c] text-white">
                  📢 New
                </span>
              </p>
            </div>
          </div>

          {/* Notification 2 */}
          <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-slate-900 text-[13px] block">
                Update Your Profile Before Applying for Any Scholarship
              </span>
              <p className="text-slate-600">
                Before applying for any scholarship, review your profile and make sure your Father's CNIC (13 digits), Father's Status and contact details are correct. Your account details must also be filled, and the account must be in your own name — an account in the name of a family member is not accepted. Incomplete or incorrect information may delay or disqualify your application. Update at Profile &gt; Edit Profile, or visit YDC Block 8 if you face any issue.{' '}
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#ea580c] text-white">
                  📢 New
                </span>
              </p>
            </div>
          </div>

          {/* Notification 3 */}
          <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 text-[13px] inline">
                Class Attendance:{' '}
              </span>
              <span className="text-slate-600">
                A minimum of 75% attendance is mandatory; otherwise, you will not be allowed to sit in the examinations.
              </span>
            </div>
          </div>

          {/* Notification 4 */}
          <div className="flex items-start gap-2.5 border-t border-slate-100 pt-4">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 text-[13px] inline">
                Midterm Examinations Spring 2026 Schedule:{' '}
              </span>
              <span className="text-slate-600">
                Midterm Examinations are scheduled to commence from March 23, 2026. Students are advised to print and verify their Examination Card from the Examination module.{' '}
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#ea580c] text-white">
                  📢 New
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
