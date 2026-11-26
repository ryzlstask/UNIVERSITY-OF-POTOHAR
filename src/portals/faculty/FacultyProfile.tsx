import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { User, Mail, Phone, BookOpen, Award, ShieldCheck, Calendar, Briefcase } from 'lucide-react';

export const FacultyProfile: React.FC = () => {
  const { user } = useAuth();
  const { faculty } = useUniversityData();

  const currentFaculty = faculty.find(f => f.employeeId === user?.identifier || f.email === user?.email) || faculty[0];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Faculty Academic Profile</h1>
        <p className="text-xs text-slate-500 mt-0.5">Teaching credentials, research specialization, and university employee identity.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-[#1e1b4b] to-indigo-700 text-[#C8A66A] flex items-center justify-center font-bold text-3xl ring-4 ring-indigo-50">
            {currentFaculty.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
          </div>

          <div>
            <h2 className="font-serif text-lg font-bold text-slate-900">{currentFaculty.name}</h2>
            <p className="text-xs font-mono font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-full inline-block mt-1">
              {currentFaculty.employeeId}
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-1">{currentFaculty.designation}</p>
          </div>

          <div className="pt-3 border-t border-slate-100 text-left space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{currentFaculty.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{currentFaculty.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Joined: {currentFaculty.joiningDate}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-700" /> Academic &amp; Research Portfolio
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Department</span>
                <p className="font-bold text-slate-900 mt-0.5">{currentFaculty.department}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Highest Qualification</span>
                <p className="font-bold text-slate-900 mt-0.5">{currentFaculty.qualification}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Research Specialization</span>
                <p className="font-semibold text-indigo-900 bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-100 mt-1">
                  {currentFaculty.specialization}
                </p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Assigned Teaching Modules</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {currentFaculty.coursesAssigned.map(code => (
                    <span key={code} className="px-2.5 py-1 rounded-md font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
