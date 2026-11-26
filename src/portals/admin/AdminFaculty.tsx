import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { FacultyMember } from '../../types';
import { Modal } from '../../components/common/Modal';
import { Users, PlusCircle, Award, CheckCircle2 } from 'lucide-react';

export const AdminFaculty: React.FC = () => {
  const { faculty, addFaculty, departments } = useUniversityData();
  const { success, warning } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+92 300 1234567');
  const [department, setDepartment] = useState('Computer Science');
  const [designation, setDesignation] = useState<FacultyMember['designation']>('Assistant Professor');
  const [qualification, setQualification] = useState('Ph.D. in Computer Science');
  const [specialization, setSpecialization] = useState('Cloud Computing & Distributed Systems');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      warning('Fields Required', 'Please complete name and official email.');
      return;
    }

    const newFaculty = addFaculty({
      name,
      email,
      phone,
      department,
      designation,
      qualification,
      specialization,
      coursesAssigned: [],
      status: 'active',
      joiningDate: new Date().toISOString().slice(0, 10)
    });

    setIsAddOpen(false);
    success('Faculty Member Appointed', `Created record with ID ${newFaculty.employeeId} for ${name}.`);
  };

  const columns: Column<FacultyMember>[] = [
    {
      key: 'employeeId',
      header: 'Employee ID',
      sortable: true,
      render: (f) => <span className="font-mono font-bold text-uop-navy bg-slate-100 px-2 py-0.5 rounded">{f.employeeId}</span>
    },
    {
      key: 'name',
      header: 'Faculty Name',
      sortable: true,
      render: (f) => (
        <div>
          <span className="font-bold text-slate-900 block">{f.name}</span>
          <span className="text-[11px] text-slate-500">{f.email}</span>
        </div>
      )
    },
    {
      key: 'designation',
      header: 'Designation',
      sortable: true,
      render: (f) => <span className="font-semibold text-slate-800">{f.designation}</span>
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      render: (f) => <span className="text-slate-700">{f.department}</span>
    },
    {
      key: 'qualification',
      header: 'Highest Degree',
      render: (f) => <span className="text-xs text-slate-600 line-clamp-1">{f.qualification}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (f) => (
        <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" /> {f.status}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Faculty &amp; Employee Registry</h1>
          <p className="text-xs text-slate-500 mt-0.5">Maintain university academic roster, appointments, and departmental allocations.</p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg shadow-xs"
        >
          <PlusCircle className="w-4 h-4" /> Appoint Faculty Member
        </button>
      </div>

      <DataTable
        title="University Academic Faculty Roster"
        subtitle="Active professors, lecturers, and department heads across all university faculties"
        data={faculty}
        columns={columns}
        searchPlaceholder="Search faculty name, ID, or department..."
        searchKeys={['employeeId', 'name', 'email', 'department', 'designation']}
        exportFilename="uop_faculty_members"
      />

      {isAddOpen && (
        <Modal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          title="Appoint New Faculty Member"
          subtitle="Generate UOP Employee ID and assign academic department"
          maxWidth="md"
        >
          <form onSubmit={handleAdd} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Haris Mahmood"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="haris@uop.edu.pk"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
                <label className="block font-bold text-slate-700 mb-1">Designation</label>
                <select
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-semibold"
                >
                  <option value="Professor">Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Lecturer">Lecturer</option>
                  <option value="Visiting Faculty">Visiting Faculty</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Highest Qualification</label>
              <input
                type="text"
                required
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Research Specialization</label>
              <input
                type="text"
                required
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg"
              >
                Appoint &amp; Save
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
