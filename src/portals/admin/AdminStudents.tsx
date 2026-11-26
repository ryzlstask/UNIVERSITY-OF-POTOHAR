import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Student } from '../../types';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Users, PlusCircle, Edit3, Trash2, CheckCircle2, ShieldCheck } from 'lucide-react';

export const AdminStudents: React.FC = () => {
  const { students, addStudent, updateStudent, deleteStudent, departments, programs } = useUniversityData();
  const { success, warning } = useToast();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+92 300 0000000');
  const [cnic, setCnic] = useState('37405-0000000-1');
  const [department, setDepartment] = useState('Computer Science');
  const [program, setProgram] = useState('BSCS');
  const [guardianName, setGuardianName] = useState('');
  const [address, setAddress] = useState('Rawalpindi / Islamabad');

  const handleOpenAdd = () => {
    setName('');
    setEmail('');
    setGuardianName('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (stu: Student) => {
    setSelectedStudent(stu);
    setName(stu.name);
    setEmail(stu.email);
    setPhone(stu.phone);
    setCnic(stu.cnic);
    setDepartment(stu.department);
    setProgram(stu.program);
    setGuardianName(stu.guardianName);
    setAddress(stu.address);
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (stu: Student) => {
    setSelectedStudent(stu);
    setIsDeleteOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !guardianName) {
      warning('Missing Information', 'Please complete all required fields.');
      return;
    }

    // Connected Workflow 1: Administration creates a student!
    const newStudent = addStudent({
      name,
      email,
      phone,
      cnic,
      department,
      program,
      session: '2025–2026',
      currentSemester: 1,
      cgpa: 0.0,
      creditHoursCompleted: 0,
      attendancePercentage: 100,
      feeStatus: 'unpaid',
      advisor: 'Assigned by HOD',
      guardianName,
      address,
      status: 'active',
      enrollmentDate: new Date().toISOString().slice(0, 10)
    });

    setIsAddModalOpen(false);
    success(
      'Student Enrolled (Workflow 1)',
      `Assigned Roll No: ${newStudent.rollNo}. Student record is now available in Student Directory and HOD roster.`
    );
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    updateStudent(selectedStudent.id, {
      name,
      email,
      phone,
      cnic,
      department,
      program,
      guardianName,
      address
    });

    setIsEditModalOpen(false);
    success('Student Updated', `Academic record for ${selectedStudent.rollNo} successfully modified.`);
  };

  const handleDeleteConfirm = () => {
    if (!selectedStudent) return;
    deleteStudent(selectedStudent.id);
    setIsDeleteOpen(false);
    success('Student Record Removed', `${selectedStudent.name} (${selectedStudent.rollNo}) has been deleted from university registry.`);
  };

  const columns: Column<Student>[] = [
    {
      key: 'rollNo',
      header: 'Roll Number',
      sortable: true,
      render: (s) => <span className="font-mono font-bold text-uop-navy bg-slate-100 px-2 py-0.5 rounded">{s.rollNo}</span>
    },
    {
      key: 'name',
      header: 'Student Name',
      sortable: true,
      render: (s) => (
        <div>
          <span className="font-bold text-slate-900 block">{s.name}</span>
          <span className="text-[11px] text-slate-400">{s.email}</span>
        </div>
      )
    },
    {
      key: 'department',
      header: 'Department & Program',
      sortable: true,
      render: (s) => (
        <div>
          <span className="font-semibold text-slate-800">{s.program}</span>
          <p className="text-[11px] text-slate-500">{s.department}</p>
        </div>
      )
    },
    {
      key: 'currentSemester',
      header: 'Semester',
      sortable: true,
      render: (s) => <span>Sem {s.currentSemester}</span>
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      sortable: true,
      render: (s) => <span className="font-mono font-bold">{s.cgpa.toFixed(2)}</span>
    },
    {
      key: 'feeStatus',
      header: 'Fee Standing',
      sortable: true,
      render: (s) => (
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${
          s.feeStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
        }`}>
          {s.feeStatus}
        </span>
      )
    },
    {
      key: 'status',
      header: 'Account Status',
      sortable: true,
      render: (s) => (
        <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> {s.status}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(s)}
            className="p-1 text-slate-500 hover:text-uop-blue rounded hover:bg-slate-100"
            title="Edit student"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleOpenDelete(s)}
            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
            title="Delete student record"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Student Enrollment &amp; Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Admit new students, update biographical dossiers, and inspect university rosters (Connected to Workflow 1).
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg shadow-xs transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Enroll New Student (Workflow 1)
        </button>
      </div>

      {/* Students Data Table */}
      <DataTable
        title="Official Student Registry"
        subtitle="Live centralized records synchronized with faculty directories, financial ledgers, and HOD departments"
        data={students}
        columns={columns}
        searchPlaceholder="Search roll number, name, CNIC, or email..."
        searchKeys={['rollNo', 'name', 'email', 'cnic', 'department', 'program']}
        exportFilename="uop_registered_students"
      />

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Enroll New Student (Workflow 1)"
          subtitle="Generates unique institutional Roll Number and registers credentials"
          maxWidth="lg"
        >
          <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Asad Ullah Khan"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Student Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. asad.khan@uop.edu.pk"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Degree Program</label>
                <select
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
                >
                  {programs.map(p => (
                    <option key={p.id} value={p.code}>{p.code} — {p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">National CNIC / Form-B</label>
                <input
                  type="text"
                  required
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Father / Guardian Name</label>
                <input
                  type="text"
                  required
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="e.g. Tariq Khan"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Residential Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg shadow-sm"
              >
                Confirm Admission &amp; Generate Roll No
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Student Modal */}
      {isEditModalOpen && selectedStudent && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title={`Edit Student: ${selectedStudent.rollNo}`}
          subtitle="Modify biographical details or degree program"
          maxWidth="lg"
        >
          <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-white bg-uop-navy hover:bg-uop-blue rounded-lg"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation */}
      {isDeleteOpen && selectedStudent && (
        <ConfirmDialog
          isOpen={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
          onConfirm={handleDeleteConfirm}
          title="Revoke Student Enrollment"
          message={`Are you sure you want to permanently delete ${selectedStudent.name} (${selectedStudent.rollNo}) from the university database? This action cannot be undone.`}
          confirmText="Delete Student"
          confirmVariant="danger"
        />
      )}
    </div>
  );
};
