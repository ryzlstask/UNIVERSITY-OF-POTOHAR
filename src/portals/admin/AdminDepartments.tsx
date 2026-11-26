import React from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { Building, Users, Calendar, Award } from 'lucide-react';

export const AdminDepartments: React.FC = () => {
  const { departments, programs } = useUniversityData();

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Academic Departments &amp; Programs</h1>
        <p className="text-xs text-slate-500 mt-0.5">University faculties, departmental leadership, and active degree programs.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map(dept => {
          const deptPrograms = programs.filter(p => p.department === dept.name);
          return (
            <div key={dept.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-uop-navy bg-slate-100 px-2 py-0.5 rounded">
                    Code: {dept.code}
                  </span>
                  <span className="text-[11px] text-slate-400">Est. {dept.established}</span>
                </div>

                <h3 className="font-serif text-base font-bold text-slate-900">{dept.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{dept.description}</p>

                <div className="pt-2 text-xs text-slate-600 space-y-1">
                  <p><strong>Head of Dept:</strong> {dept.headName}</p>
                  <p><strong>Faculty Count:</strong> {dept.facultyCount} Professors</p>
                  <p><strong>Student Body:</strong> {dept.studentCount} Students</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Offered Degree Programs:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {deptPrograms.map(p => (
                    <span key={p.id} className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                      {p.code}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
