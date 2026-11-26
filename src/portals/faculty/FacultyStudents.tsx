import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Student } from '../../types';

export const FacultyStudents: React.FC = () => {
  const { user } = useAuth();
  const { students } = useUniversityData();
  const [showAllDepts, setShowAllDepts] = useState(false);

  const dept = user?.department || 'Computer Science';
  const filteredStudents = showAllDepts
    ? students
    : students.filter(s => s.department.toLowerCase() === dept.toLowerCase());
  const displayedStudents = filteredStudents.length > 0 ? filteredStudents : students;

  const columns: Column<Student>[] = [
    {
      key: 'rollNo',
      header: 'Roll Number',
      sortable: true,
      render: (s) => <span className="font-mono font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded">{s.rollNo}</span>
    },
    {
      key: 'name',
      header: 'Student Name',
      sortable: true,
      render: (s) => <span className="font-bold text-slate-900">{s.name}</span>
    },
    {
      key: 'program',
      header: 'Program',
      sortable: true,
      render: (s) => <span>{s.program} (Sem {s.currentSemester})</span>
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      sortable: true,
      render: (s) => <span className="font-mono font-bold text-slate-800">{s.cgpa.toFixed(2)}</span>
    },
    {
      key: 'attendancePercentage',
      header: 'Attendance',
      sortable: true,
      render: (s) => (
        <span className={`font-bold ${s.attendancePercentage < 75 ? 'text-rose-600' : 'text-emerald-700'}`}>
          {s.attendancePercentage}%
        </span>
      )
    },
    {
      key: 'email',
      header: 'Email / Contact',
      render: (s) => (
        <div className="text-[11px] text-slate-600">
          <p>{s.email}</p>
          <p className="text-slate-400 font-mono">{s.phone}</p>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1E2E47]">Concerned Department Student Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Showing students in <strong>{showAllDepts ? 'All UOP Departments' : dept}</strong> ({displayedStudents.length} students).
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold bg-slate-100 px-3 py-2 rounded-lg cursor-pointer self-start sm:self-auto">
          <input type="checkbox" checked={showAllDepts} onChange={e => setShowAllDepts(e.target.checked)} />
          Show All Departments
        </label>
      </div>

      <DataTable
        title={`Student Directory (${showAllDepts ? 'All University' : dept})`}
        subtitle="Automatically shows students provisioned by Super Admin or admitted by Registrar"
        data={displayedStudents}
        columns={columns}
        searchPlaceholder="Search student roll no, name or email..."
        searchKeys={['rollNo', 'name', 'email', 'program', 'department']}
        exportFilename="faculty_student_directory"
      />
    </div>
  );
};
