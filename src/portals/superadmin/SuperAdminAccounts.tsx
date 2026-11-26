import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { User, Role } from '../../types';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  UserPlus,
  Building2,
  Trash2,
  KeyRound,
  GraduationCap,
  Plus
} from 'lucide-react';

interface SuperAdminAccountsProps {
  initialRole?: Role | 'all';
}

const ROLE_META: Record<
  Role,
  {
    title: string;
    subtitle: string;
    badge: string;
    defaultPass: string;
    prefix: string;
  }
> = {
  hod: {
    title: 'Add & Manage Heads of Department (HODs)',
    subtitle: 'Create department-scoped HOD accounts so each HOD oversees their concerned department faculty, students & results.',
    badge: 'HOD Portal',
    defaultPass: 'Hod123',
    prefix: 'UOP-HOD'
  },
  faculty: {
    title: 'Add & Manage Faculty Teachers',
    subtitle: 'Create Faculty Teacher accounts and sync directly to department rosters & course assignment dropdowns.',
    badge: 'Teacher Portal',
    defaultPass: 'Faculty123',
    prefix: 'UOP-FAC'
  },
  clerk: {
    title: 'Add & Manage Department Clerks',
    subtitle: 'Create department-scoped Clerk accounts for Course Improvements, Auto-Transcripts & Course-to-Teacher allocation.',
    badge: 'Clerk Portal',
    defaultPass: 'Clerk123',
    prefix: 'UOP-CLK'
  },
  dean: {
    title: 'Add & Manage Faculty Deans',
    subtitle: 'Create Executive Dean accounts for each University of Potohar Faculty & School.',
    badge: 'Dean Portal',
    defaultPass: 'Dean123',
    prefix: 'UOP-DEAN'
  },
  student: {
    title: 'Add & Manage Student Accounts',
    subtitle: 'Create Student SIS login accounts linked to concerned Department & Degree Programme.',
    badge: 'Student SIS',
    defaultPass: 'Student123',
    prefix: 'S26'
  },
  administration: {
    title: 'Administration & Registrar Accounts',
    subtitle: 'Manage Registrar & Admissions administrative staff accounts.',
    badge: 'Admin',
    defaultPass: 'Admin123',
    prefix: 'UOP-ADM'
  },
  finance: {
    title: 'Finance & Treasury Accounts',
    subtitle: 'Manage Finance Officers & Fee Management accounts.',
    badge: 'Finance',
    defaultPass: 'Finance123',
    prefix: 'UOP-FIN'
  },
  superadmin: {
    title: 'IT Directorate & Super Admin Accounts',
    subtitle: 'Full enterprise governance & provisioning administrators.',
    badge: 'Super Admin',
    defaultPass: 'Admin123',
    prefix: 'UOP-DIR'
  }
};

export const SuperAdminAccounts: React.FC<SuperAdminAccountsProps> = ({ initialRole = 'all' }) => {
  const { fetchAllAccounts, updateAccountStatus, createAccount, deleteAccount, resetAccountPassword, user: currentUser } = useAuth();
  const {
    faculties,
    departments,
    programs,
    addFaculty,
    addStudent,
    addDepartment,
    addFacultySchool,
    addProgram,
    updateFacultySchool
  } = useUniversityData();
  const { success, error, warning } = useToast();

  const [accounts, setAccounts] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>(initialRole);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [resetPasswordInput, setResetPasswordInput] = useState('UopReset123');

  const activeProvisionRole: Role = initialRole === 'all' ? 'hod' : initialRole;

  const buildDefaults = (targetRole: Role, deptOrFacName?: string, existingCount = 1) => {
    const meta = ROLE_META[targetRole];
    const targetDept =
      deptOrFacName ||
      (targetRole === 'dean' ? faculties[0]?.name : departments[0]?.name) ||
      'Computer Science';
    const shortCode = targetDept
      .replace(/[^A-Z]/gi, '')
      .slice(0, 4)
      .toUpperCase() || 'UOP';
    const num = existingCount + 1;
    const idStr =
      targetRole === 'student'
        ? `S26-${String(1000 + num)}`
        : `${meta.prefix}-${shortCode}-${String(num).padStart(2, '0')}`;
    const emailStr = `${targetRole}.${shortCode.toLowerCase()}${num}@uop.edu.pk`;
    return {
      name: '',
      email: emailStr,
      password: meta.defaultPass,
      role: targetRole,
      identifier: idStr,
      department: targetDept,
      programCode: programs.find(p => p.department === targetDept)?.code || programs[0]?.code || 'BS-CS',
      phone: '+92 300 0000000'
    };
  };

  const [formState, setFormState] = useState(() => buildDefaults(activeProvisionRole));

  // Quick University Entity Builders Modal
  const [builderModal, setBuilderModal] = useState<'none' | 'dept' | 'faculty_school' | 'program'>('none');
  const [newDeptForm, setNewDeptForm] = useState({ code: '', name: '', headName: '', description: '' });
  const [newSchoolForm, setNewSchoolForm] = useState({ code: '', name: '', deanName: '', programsText: '', campus: 'Tariq Sharif Smart City, Rawalpindi' });
  const [newProgramForm, setNewProgramForm] = useState({
    code: '',
    name: '',
    department: departments[0]?.name || 'Computer Science',
    degreeType: 'Undergraduate' as const,
    durationYears: 4,
    totalCredits: 134,
    semesters: 8
  });

  useEffect(() => {
    setRoleFilter(initialRole);
    const nextRole: Role = initialRole === 'all' ? 'hod' : initialRole;
    setFormState(buildDefaults(nextRole, undefined, accounts.filter(a => a.role === nextRole).length));
  }, [initialRole]);

  const loadAccounts = async () => {
    setLoading(true);
    const data = await fetchAllAccounts();
    setAccounts(data);
    setLoading(false);
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleRoleSwitch = (nextRole: Role) => {
    setFormState(buildDefaults(nextRole, undefined, accounts.filter(a => a.role === nextRole).length));
  };

  const openProvisionForDept = (deptName: string, deptCode: string, presetRole: Role) => {
    const seq = accounts.filter(a => a.role === presetRole).length + 1;
    const meta = ROLE_META[presetRole];
    const cleanCode = deptCode.toUpperCase();
    const idStr =
      presetRole === 'student'
        ? `S26-${String(1000 + seq)}`
        : `${meta.prefix}-${cleanCode}-${String(seq).padStart(2, '0')}`;
    setFormState({
      name: '',
      email: `${presetRole}.${deptCode.toLowerCase()}${seq}@uop.edu.pk`,
      password: meta.defaultPass,
      role: presetRole,
      identifier: idStr,
      department: deptName,
      programCode: programs.find(p => p.department === deptName)?.code || 'BS-CS',
      phone: '+92 306 5550100'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProvisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) {
      error('Missing Information', 'Please enter Full Name and Official Email.');
      return;
    }

    const res = await createAccount(formState);
    if (res.ok && res.account) {
      setAccounts(prev => [res.account!, ...prev]);
      const today = new Date().toISOString().slice(0, 10);

      // Sync newly provisioned Faculty Teachers, Students & Deans into shared UniversityDataContext!
      if (res.account.role === 'faculty') {
        addFaculty({
          employeeId: res.account.identifier,
          name: res.account.name,
          email: res.account.email,
          phone: res.account.phone || '+92 300 0000000',
          department: res.account.department || 'Computer Science',
          designation: 'Lecturer',
          qualification: 'MS / PhD Qualified',
          specialization: res.account.department || 'Academic Teaching',
          coursesAssigned: [],
          status: 'active',
          joiningDate: today
        });
      } else if (res.account.role === 'student') {
        addStudent({
          rollNo: res.account.identifier,
          name: res.account.name,
          email: res.account.email,
          phone: res.account.phone || '+92 300 0000000',
          cnic: '37405-0000000-1',
          department: res.account.department || 'Computer Science',
          program: formState.programCode || 'BS-CS',
          session: '2025–2026',
          currentSemester: 1,
          cgpa: 0,
          creditHoursCompleted: 0,
          attendancePercentage: 100,
          feeStatus: 'unpaid',
          advisor: 'Department Advisor',
          guardianName: 'Guardian On Record',
          address: 'Tariq Sharif Smart City, Potohar',
          status: 'active',
          enrollmentDate: today
        });
      } else if (res.account.role === 'dean') {
        const matchedFac = faculties.find(
          f => f.name.toLowerCase() === (res.account?.department || '').toLowerCase()
        );
        if (matchedFac) {
          updateFacultySchool(matchedFac.id, { deanName: res.account.name });
        }
      }

      success(
        `${ROLE_META[res.account.role].badge} Created`,
        `${res.account.name} (${res.account.email} / ID: ${res.account.identifier}) assigned to ${res.account.department}. Ready to sign in!`
      );

      // Prepare clean form for next entry of same role
      setFormState(buildDefaults(formState.role, formState.department, accounts.filter(a => a.role === formState.role).length + 1));
    } else {
      error('Provisioning Failed', res.error || 'Unable to create account.');
    }
  };

  const handleDeleteUser = async (target: User) => {
    const ok = await deleteAccount(target.id);
    if (ok) {
      setAccounts(prev => prev.filter(a => a.id !== target.id));
      success('Account Deleted', `${target.email} removed from authentication directory.`);
    } else {
      error('Delete Failed', 'Could not remove account.');
    }
  };

  const handleToggleStatus = async (targetUser: User) => {
    if (targetUser.id === currentUser?.id) {
      warning('Action Restricted', 'You cannot disable your own Super Administrator account.');
      return;
    }

    const newStatus = targetUser.status === 'active' ? 'disabled' : 'active';
    const ok = await updateAccountStatus(targetUser.id, newStatus);
    if (ok) {
      setAccounts(prev => prev.map(u => (u.id === targetUser.id ? { ...u, status: newStatus } : u)));
      if (newStatus === 'disabled') {
        warning('Account Disabled', `${targetUser.email} is now blocked from logging in.`);
      } else {
        success('Account Re-activated', `Access restored for ${targetUser.email}.`);
      }
    } else {
      error('Failed to Update', 'Could not update account status.');
    }
  };

  const filteredAccounts = roleFilter === 'all' ? accounts : accounts.filter(a => a.role === roleFilter);

  const columns: Column<User>[] = [
    {
      key: 'identifier',
      header: 'ID / Roll No',
      sortable: true,
      render: u => <span className="font-mono font-bold text-[#13408B] bg-sky-50 px-2 py-0.5 rounded">{u.identifier}</span>
    },
    {
      key: 'name',
      header: 'Account Holder',
      sortable: true,
      render: u => (
        <div>
          <span className="font-bold text-slate-900 block">{u.name}</span>
          <span className="text-[11px] text-slate-500">{u.email}</span>
        </div>
      )
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: u => (
        <span className="font-bold text-[11px] uppercase text-[#1E2E47] bg-[#DDAD65]/30 px-2.5 py-0.5 rounded-full">
          {u.role}
        </span>
      )
    },
    {
      key: 'department',
      header: 'Concerned Dept / Faculty',
      sortable: true,
      render: u => <span className="font-semibold text-slate-700">{u.department || 'Central Directorate'}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: u =>
        u.status === 'active' ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-full">
            <XCircle className="w-3.5 h-3.5" /> Disabled
          </span>
        )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: u => {
        const isMe = u.id === currentUser?.id;
        return (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleToggleStatus(u)}
              disabled={isMe}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                isMe
                  ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                  : u.status === 'active'
                  ? 'bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200'
              }`}
            >
              {u.status === 'active' ? 'Disable' : 'Enable'}
            </button>
            {!isMe && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setResetTarget(u);
                    setResetPasswordInput('UopReset123');
                  }}
                  title="Reset user password"
                  className="p-1.5 text-sky-700 hover:bg-sky-50 rounded-lg border border-transparent hover:border-sky-200 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setConfirmDeleteTarget(u)}
                  title="Remove user account"
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-transparent hover:border-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        );
      }
    }
  ];

  const pageMeta =
    initialRole !== 'all'
      ? ROLE_META[initialRole]
      : {
          title: 'Super Admin — User Accounts, HODs, Teachers, Deans & Clerks',
          subtitle: 'Create portal accounts for HODs, Faculty Teachers, Department Clerks, Faculty Deans & Students linked to all UOP Faculties & Programmes.',
          badge: 'Master IT Control'
        };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Official Website-Matched Super Admin Banner */}
      <div
        className="rounded-2xl text-white p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[#DDAD65]/35"
        style={{ background: 'linear-gradient(120deg, #1E2E47 0%, #13408B 100%)' }}
      >
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#DDAD65] text-[#1E2E47] text-[10px] font-black uppercase tracking-widest">
            {pageMeta.badge} &bull; University of Potohar
          </span>
          <h1 className="font-display text-2xl font-extrabold mt-1">{pageMeta.title}</h1>
          <p className="text-xs text-slate-200 mt-1 max-w-3xl">{pageMeta.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setBuilderModal('faculty_school')}
            className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#DDAD65]" /> + Faculty
          </button>
          <button
            type="button"
            onClick={() => setBuilderModal('dept')}
            className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#DDAD65]" /> + Department
          </button>
          <button
            type="button"
            onClick={() => setBuilderModal('program')}
            className="px-3 py-2 rounded-xl bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-extrabold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> + Degree Programme
          </button>
        </div>
      </div>

      {/* ALWAYS-VISIBLE INLINE ACCOUNT CREATION PANEL (HOD / TEACHER / CLERK / DEAN / STUDENT) */}
      <form
        onSubmit={handleProvisionSubmit}
        className="rounded-2xl border-2 border-[#DDAD65]/60 bg-white p-5 sm:p-6 shadow-[0_12px_30px_-8px_rgba(30,46,71,0.12)] space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#9F6E23]" />
            <div>
              <h2 className="font-display font-extrabold text-base text-[#1E2E47]">
                Create New {ROLE_META[formState.role].badge} Account (Direct SQLite &amp; Roster Sync)
              </h2>
              <p className="text-[11px] text-slate-500">
                Select role, assign concerned Faculty / Department, enter Name, Email &amp; Password — account becomes active immediately.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {(['hod', 'faculty', 'clerk', 'dean', 'student'] as Role[]).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleSwitch(r)}
                className={`px-2.5 py-1 rounded-lg font-bold capitalize cursor-pointer transition-all ${
                  formState.role === r
                    ? 'bg-[#1E2E47] text-[#DDAD65] shadow'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r === 'hod' ? 'HOD' : r === 'faculty' ? 'Teacher' : r === 'clerk' ? 'Dept Clerk' : r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Portal Role</label>
            <select
              value={formState.role}
              onChange={e => handleRoleSwitch(e.target.value as Role)}
              className="w-full px-3 py-2 rounded-lg border border-[#DDAD65] bg-amber-50/40 font-bold text-[#1E2E47]"
            >
              <option value="hod">Head of Department (HOD)</option>
              <option value="faculty">Faculty Teacher / Lecturer</option>
              <option value="clerk">Department Clerk (Courses &amp; Transcripts)</option>
              <option value="dean">Dean of Faculty</option>
              <option value="student">Student (SIS Portal)</option>
              <option value="administration">Administration / Registrar</option>
              <option value="finance">Finance Officer</option>
              <option value="superadmin">Super Admin / IT Manager</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {formState.role === 'dean' ? 'Concerned Faculty / School' : 'Concerned Academic Department'}
            </label>
            <select
              value={formState.department}
              onChange={e => setFormState({ ...formState, department: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold text-slate-900"
            >
              <optgroup label="Departments (All UOP Website Programmes)">
                {departments.map(d => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </optgroup>
              <optgroup label="University Faculties & Schools (For Deans)">
                {faculties.map(f => (
                  <option key={f.id} value={f.name}>
                    {f.name} ({f.code})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Central Offices">
                <option value="Examination Directorate">Examination Directorate</option>
                <option value="Registrar Office">Registrar Office</option>
                <option value="Information Technology Directorate">Information Technology Directorate</option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formState.name}
              onChange={e => setFormState({ ...formState, name: e.target.value })}
              placeholder={
                formState.role === 'hod'
                  ? 'e.g. Dr. Ahmed Hassan (HOD)'
                  : formState.role === 'faculty'
                  ? 'e.g. Dr. Sanaullah Qureshi'
                  : formState.role === 'clerk'
                  ? 'e.g. Bilal Ahmed (Dept Clerk)'
                  : formState.role === 'dean'
                  ? 'e.g. Prof. Dr. Naila Kausar'
                  : 'e.g. Hira Zahid'
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Official Email (Login Username)</label>
            <input
              type="email"
              required
              value={formState.email}
              onChange={e => setFormState({ ...formState, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              {formState.role === 'student' ? 'Student Roll Number' : 'Employee / Staff ID'}
            </label>
            <input
              type="text"
              required
              value={formState.identifier}
              onChange={e => setFormState({ ...formState, identifier: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Password (min 6 chars)</label>
            <input
              type="text"
              required
              minLength={6}
              value={formState.password}
              onChange={e => setFormState({ ...formState, password: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
            />
          </div>

          {formState.role === 'student' && (
            <div>
              <label className="font-bold text-slate-700 block mb-1">Enrolled Degree Programme (Website Programmes)</label>
              <select
                value={formState.programCode}
                onChange={e => setFormState({ ...formState, programCode: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold"
              >
                {programs.map(p => (
                  <option key={p.id} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#1E2E47] hover:bg-[#13408B] text-[#DDAD65] font-extrabold text-xs flex items-center gap-2 shadow-md cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" /> + Create {ROLE_META[formState.role].badge} Account &amp; Activate Portal
          </button>
        </div>
      </form>

      {/* Faculty Deans Provisioning Matrix (All 6 UOP Website Faculties) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <GraduationCap className="w-5 h-5 text-[#9F6E23]" />
          <div>
            <h3 className="font-display font-bold text-base text-[#1E2E47]">
              University Faculties &amp; Deans ({faculties.length} Faculties from UOP Website)
            </h3>
            <p className="text-xs text-slate-500">Click + Add Dean to load that Faculty directly into the account creator above</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {faculties.map(fac => {
            const assignedDeans = accounts.filter(
              a => a.role === 'dean' && (a.department || '').toLowerCase() === fac.name.toLowerCase()
            );
            return (
              <div key={fac.id} className="p-3.5 rounded-xl border border-[#EAEAEA] bg-[#F8F9FB] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-[#13408B] text-white font-mono font-bold text-[10px]">{fac.code}</span>
                    <span className="font-bold text-xs text-[#1E2E47] truncate">{fac.name}</span>
                  </div>
                  <p className="text-[11px] text-[#9F6E23] font-semibold mt-1 truncate">
                    Dean: {assignedDeans.length > 0 ? assignedDeans.map(d => d.name).join(', ') : fac.deanName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openProvisionForDept(fac.name, fac.code, 'dean')}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1E2E47] hover:bg-[#13408B] text-[#DDAD65] text-[10px] font-bold shrink-0 cursor-pointer"
                >
                  + Add Dean
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Department-by-Department Coverage Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Building2 className="w-5 h-5 text-amber-700" />
          <div>
            <h3 className="font-display font-bold text-base text-[#1E2E47]">
              Department-Wise HOD, Clerk, Teacher &amp; Student Provisioning ({departments.length} Departments)
            </h3>
            <p className="text-xs text-slate-500">Click any role button below to auto-fill that department in the creator form above</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {departments.map(dept => {
            const assignedClerks = accounts.filter(
              a => a.role === 'clerk' && (a.department || '').toLowerCase() === dept.name.toLowerCase()
            );
            const assignedHods = accounts.filter(
              a => a.role === 'hod' && (a.department || '').toLowerCase() === dept.name.toLowerCase()
            );
            const deptFacCount = accounts.filter(
              a => a.role === 'faculty' && (a.department || '').toLowerCase() === dept.name.toLowerCase()
            ).length;
            const deptStuCount = accounts.filter(
              a => a.role === 'student' && (a.department || '').toLowerCase() === dept.name.toLowerCase()
            ).length;

            return (
              <div key={dept.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-[#1E2E47] text-[#DDAD65] font-mono font-bold text-[10px]">{dept.code}</span>
                      <span className="font-bold text-xs text-[#1E2E47] truncate">{dept.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{deptFacCount}T / {deptStuCount}S</span>
                  </div>
                  <p className="text-[11px] text-rose-900 font-semibold mt-1 truncate">
                    HOD: {assignedHods.length > 0 ? assignedHods.map(h => h.name).join(', ') : dept.headName}
                  </p>
                  <p className="text-[11px] text-slate-600 truncate">
                    Clerk: {assignedClerks.length > 0 ? assignedClerks.map(c => c.name).join(', ') : 'None yet'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => openProvisionForDept(dept.name, dept.code, 'hod')}
                    className="py-1 rounded bg-rose-800 hover:bg-rose-900 text-white text-[10px] font-bold cursor-pointer"
                  >
                    + Add HOD
                  </button>
                  <button
                    type="button"
                    onClick={() => openProvisionForDept(dept.name, dept.code, 'faculty')}
                    className="py-1 rounded bg-indigo-700 hover:bg-indigo-800 text-white text-[10px] font-bold cursor-pointer"
                  >
                    + Add Teacher
                  </button>
                  <button
                    type="button"
                    onClick={() => openProvisionForDept(dept.name, dept.code, 'clerk')}
                    className="py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold cursor-pointer"
                  >
                    + Add Clerk
                  </button>
                  <button
                    type="button"
                    onClick={() => openProvisionForDept(dept.name, dept.code, 'student')}
                    className="py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-[10px] font-bold cursor-pointer"
                  >
                    + Add Student
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Role Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {['all', 'hod', 'faculty', 'clerk', 'dean', 'student', 'finance', 'administration', 'superadmin'].map(r => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`px-3 py-1.5 font-semibold rounded-lg capitalize transition-colors cursor-pointer ${
              roleFilter === r
                ? 'bg-[#1E2E47] text-[#DDAD65]'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {r === 'clerk' ? 'Dept Clerks' : r === 'dean' ? 'Faculty Deans' : r === 'faculty' ? 'Teachers' : r}
          </button>
        ))}
      </div>

      <DataTable
        title={`Accounts Directory (${filteredAccounts.length})`}
        subtitle="Connected to SQLite Database on port 5000. Supports password resets, disable/enable & instant login."
        data={filteredAccounts}
        columns={columns}
        searchPlaceholder="Search email, name, department or ID..."
        searchKeys={['email', 'name', 'identifier', 'role', 'department']}
        exportFilename="uop_user_accounts"
      />

      {/* Quick Add Faculty / Department / Programme Modals */}
      <Modal
        isOpen={builderModal !== 'none'}
        onClose={() => setBuilderModal('none')}
        title={
          builderModal === 'faculty_school'
            ? 'Add New University Faculty / School'
            : builderModal === 'dept'
            ? 'Add New Academic Department'
            : 'Add New Degree Programme'
        }
      >
        {builderModal === 'dept' && (
          <form
            onSubmit={e => {
              e.preventDefault();
              addDepartment({
                code: newDeptForm.code.toUpperCase(),
                name: newDeptForm.name,
                headName: newDeptForm.headName || 'To Be Appointed',
                facultyCount: 1,
                studentCount: 0,
                established: '2026',
                description: newDeptForm.description || `Department of ${newDeptForm.name} at University of Potohar.`
              });
              setBuilderModal('none');
              setNewDeptForm({ code: '', name: '', headName: '', description: '' });
              success('Department Created', `${newDeptForm.name} added to UOP!`);
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-3 gap-2">
              <input type="text" required placeholder="Code (AI)" value={newDeptForm.code} onChange={e => setNewDeptForm({ ...newDeptForm, code: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold uppercase" />
              <input type="text" required placeholder="Department Name" value={newDeptForm.name} onChange={e => setNewDeptForm({ ...newDeptForm, name: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <input type="text" placeholder="HOD Name (optional)" value={newDeptForm.headName} onChange={e => setNewDeptForm({ ...newDeptForm, headName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            <input type="text" placeholder="Description" value={newDeptForm.description} onChange={e => setNewDeptForm({ ...newDeptForm, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer">Save Department</button>
          </form>
        )}

        {builderModal === 'faculty_school' && (
          <form
            onSubmit={e => {
              e.preventDefault();
              addFacultySchool({
                code: newSchoolForm.code.toUpperCase(),
                name: newSchoolForm.name,
                deanName: newSchoolForm.deanName || 'To Be Appointed',
                established: '2026',
                departmentsCount: 1,
                studentsCount: 0,
                campus: newSchoolForm.campus,
                programs: newSchoolForm.programsText.split(',').map(p => p.trim()).filter(Boolean),
                itManagerAssigned: 'IT Directorate'
              });
              setBuilderModal('none');
              setNewSchoolForm({ code: '', name: '', deanName: '', programsText: '', campus: 'Tariq Sharif Smart City, Rawalpindi' });
              success('Faculty / School Added', `${newSchoolForm.name} added!`);
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-3 gap-2">
              <input type="text" required placeholder="Code (FENG)" value={newSchoolForm.code} onChange={e => setNewSchoolForm({ ...newSchoolForm, code: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold uppercase" />
              <input type="text" required placeholder="Faculty / School Name" value={newSchoolForm.name} onChange={e => setNewSchoolForm({ ...newSchoolForm, name: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <input type="text" placeholder="Dean Name" value={newSchoolForm.deanName} onChange={e => setNewSchoolForm({ ...newSchoolForm, deanName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            <input type="text" placeholder="Programmes (comma separated)" value={newSchoolForm.programsText} onChange={e => setNewSchoolForm({ ...newSchoolForm, programsText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer">Save Faculty / School</button>
          </form>
        )}

        {builderModal === 'program' && (
          <form
            onSubmit={e => {
              e.preventDefault();
              addProgram({ ...newProgramForm, activeStudents: 0 });
              setBuilderModal('none');
              setNewProgramForm({ code: '', name: '', department: departments[0]?.name || 'Computer Science', degreeType: 'Undergraduate', durationYears: 4, totalCredits: 134, semesters: 8 });
              success('Degree Programme Added', `${newProgramForm.name} registered!`);
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-3 gap-2">
              <input type="text" required placeholder="Code (BSAI)" value={newProgramForm.code} onChange={e => setNewProgramForm({ ...newProgramForm, code: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold uppercase" />
              <input type="text" required placeholder="Programme Name" value={newProgramForm.name} onChange={e => setNewProgramForm({ ...newProgramForm, name: e.target.value })} className="col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <select value={newProgramForm.department} onChange={e => setNewProgramForm({ ...newProgramForm, department: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
              {departments.map(d => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer">Save Degree Programme</button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmDeleteTarget)}
        onClose={() => setConfirmDeleteTarget(null)}
        onConfirm={async () => {
          if (confirmDeleteTarget) {
            await handleDeleteUser(confirmDeleteTarget);
            setConfirmDeleteTarget(null);
          }
        }}
        title="Confirm Account Deletion"
        message={
          confirmDeleteTarget
            ? `Permanently delete portal account "${confirmDeleteTarget.name}" (${confirmDeleteTarget.email} / ${confirmDeleteTarget.identifier})? This removes authentication access immediately.`
            : ''
        }
        confirmText="Delete Account"
        confirmVariant="danger"
      />

      <Modal
        isOpen={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Account Password"
        subtitle={resetTarget ? `${resetTarget.name} (${resetTarget.email})` : ''}
        maxWidth="sm"
      >
        <form
          onSubmit={async e => {
            e.preventDefault();
            if (!resetTarget || resetPasswordInput.length < 6) {
              error('Invalid Password', 'Password must be at least 6 characters.');
              return;
            }
            const ok = await resetAccountPassword(resetTarget.id, resetPasswordInput);
            if (ok) {
              success('Password Updated', `Password reset cleanly for ${resetTarget.email}.`);
              setResetTarget(null);
            } else {
              error('Reset Failed', 'Could not update password.');
            }
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label className="block font-bold text-slate-700 mb-1">New Password (min 6 characters)</label>
            <input
              type="text"
              required
              minLength={6}
              value={resetPasswordInput}
              onChange={e => setResetPasswordInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="px-3 py-2 rounded-lg border border-slate-200 font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1E2E47] text-[#DDAD65] font-bold cursor-pointer"
            >
              Save New Password
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
