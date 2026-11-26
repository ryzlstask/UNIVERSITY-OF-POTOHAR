import React, { useState, useEffect } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { RefreshCw, Database, Server, Download, Cloud, CheckCircle2 } from 'lucide-react';

interface PortalDbHealth {
  portal: string;
  key: string;
  filename: string;
  sizeKB: number;
  collections: Record<string, number>;
  totalRecords: number;
  status: string;
}

export const SuperAdminSettings: React.FC = () => {
  const {
    students,
    faculty,
    departments,
    programs,
    courses,
    onlineExams,
    onlineExamSubmissions,
    resetToDefaultData
  } = useUniversityData();
  const { success } = useToast();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [databases, setDatabases] = useState<PortalDbHealth[]>([]);

  const loadDbHealth = async () => {
    try {
      const res = await fetch('/api/databases/status', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setDatabases(data.databases || []);
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadDbHealth();
  }, []);

  const handleConfirmResetData = () => {
    resetToDefaultData();
    setConfirmResetOpen(false);
    setTimeout(loadDbHealth, 500);
    success('All 8 Portal Databases Reinitialized', 'Students, attendance, marks, vouchers, online exams, and faculty rosters restored to factory seed state.');
  };

  const handleExportSystemBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      institution: 'University of Potohar (UOP)',
      databasesCount: databases.length || 8,
      counts: {
        students: students.length,
        faculty: faculty.length,
        departments: departments.length,
        programs: programs.length,
        courses: courses.length,
        onlineExams: onlineExams.length,
        onlineExamSubmissions: onlineExamSubmissions.length
      },
      data: { students, faculty, departments, programs, courses, onlineExams, onlineExamSubmissions }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UOP_ERP_Full_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    success('System Backup Exported', 'Complete institutional JSON snapshot downloaded.');
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-display text-2xl font-bold text-[#1E2E47]">System Master Configuration &amp; Multi-Database Hosting</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Isolated SQLite database engine per portal, live health diagnostics, JSON backup export, and GitHub cloud deployment configuration.
        </p>
      </div>

      {/* 8 Separate Portal SQLite Databases Monitor */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#9F6E23]" /> Dedicated Portal SQLite Databases ({databases.length || 8} Active)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Each UOP portal reads &amp; persists records in its own dedicated <code className="font-mono text-slate-700">server/databases/*.db</code> SQLite database file (WAL mode).
            </p>
          </div>
          <button
            type="button"
            onClick={loadDbHealth}
            className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh DB Status
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {databases.map(db => (
            <div key={db.key} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[#13408B] bg-sky-50 px-2 py-0.5 rounded border border-sky-100 truncate">
                  {db.filename}
                </span>
                <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-0.5 shrink-0">
                  <CheckCircle2 className="w-3 h-3" /> {db.status}
                </span>
              </div>
              <p className="font-bold text-slate-900 leading-snug">{db.portal}</p>
              <div className="text-[11px] text-slate-600 space-y-0.5">
                {Object.entries(db.collections).map(([col, count]) => (
                  <div key={col} className="flex justify-between font-mono">
                    <span>{col}</span>
                    <strong className="text-slate-800">{count}</strong>
                  </div>
                ))}
              </div>
              <div className="pt-1.5 border-t border-slate-200 flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Rows: {db.totalRecords}</span>
                <span>{db.sizeKB} KB</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2">
          <Server className="w-4 h-4 text-[#13408B]" /> University ERP Environment
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400">University Title</span>
            <p className="font-bold text-slate-900 mt-0.5">University of Potohar (UOP) — Tariq Sharif Smart City</p>
          </div>
          <div>
            <span className="text-slate-400">Current Academic Session</span>
            <p className="font-bold text-slate-900 mt-0.5">2025–2026 (Spring &amp; Fall Launch)</p>
          </div>
          <div>
            <span className="text-slate-400">Unified Server Mode</span>
            <p className="font-bold text-slate-900 mt-0.5">Node.js + Express + 8 Portal SQLite DBs + Static dist/</p>
          </div>
          <div>
            <span className="text-slate-400">Client Engine</span>
            <p className="font-bold text-slate-900 mt-0.5">React 19 + TypeScript + Vite + Montserrat/Manrope</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2">
          <Cloud className="w-4 h-4 text-emerald-700" /> Backup &amp; Deployment Maintenance
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Export a complete JSON snapshot of all students, faculty, courses, exams, and submissions, or restore all 8 portal SQLite databases cleanly.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportSystemBackup}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#DDAD65] bg-[#1E2E47] hover:bg-[#13408B] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Full JSON System Backup
          </button>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Reset Application State to Default Seeds
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleConfirmResetData}
        title="Reset University Demo Data"
        message="Are you sure you want to reset all students, attendance records, vouchers, online exams, and marks across all 8 portal SQLite databases back to factory default UOP seeds?"
        confirmText="Reset to Defaults"
        confirmVariant="warning"
      />
    </div>
  );
};
