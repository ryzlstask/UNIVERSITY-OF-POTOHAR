import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { FacultyMember } from '../../types';

export const HodFaculty: React.FC = () => {
  const { user } = useAuth();
  const { faculty } = useUniversityData();

  const dept = user?.department || 'Computer Science';
  const deptFaculty = faculty.filter(f => f.department === dept);

  const columns: Column<FacultyMember>[] = [
    {
      key: 'employeeId',
      header: 'Employee ID',
      sortable: true,
      render: (f) => <span className="font-mono font-bold text-rose-950 bg-rose-50 px-2 py-0.5 rounded">{f.employeeId}</span>
    },
    {
      key: 'name',
      header: 'Faculty Member',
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
      key: 'qualification',
      header: 'Academic Credentials',
      render: (f) => <span className="text-xs text-slate-600 line-clamp-1">{f.qualification}</span>
    },
    {
      key: 'specialization',
      header: 'Domain Specialization',
      render: (f) => <span className="text-xs text-slate-700 line-clamp-1">{f.specialization}</span>
    },
    {
      key: 'coursesAssigned',
      header: 'Allocated Modules',
      render: (f) => (
        <div className="flex flex-wrap gap-1">
          {f.coursesAssigned.map(c => (
            <span key={c} className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-800">
              {c}
            </span>
          ))}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">Department Faculty Roster</h1>
        <p className="text-xs text-slate-500 mt-0.5">Academic profile and teaching load of {dept} faculty.</p>
      </div>

      <DataTable
        title={`${dept} Department Faculty`}
        subtitle="Restricted strictly to departmental personnel (HOD Scope)"
        data={deptFaculty}
        columns={columns}
        searchPlaceholder="Search faculty name, ID, or specialization..."
        searchKeys={['employeeId', 'name', 'specialization', 'designation']}
        exportFilename={`hod_${dept.toLowerCase().replace(/\s+/g, '_')}_faculty`}
      />
    </div>
  );
};
