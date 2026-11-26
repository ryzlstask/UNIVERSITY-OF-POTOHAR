import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { StatsCard } from '../../components/common/StatsCard';
import {
  Building2,
  Users,
  GraduationCap,
  BookOpen,
  Award,
  FlaskConical,
  CheckCircle2,
  ArrowRight,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const DeanDashboard: React.FC = () => {
  const { user } = useAuth();
  const { faculties, departments, programs, faculty, students, courses, assessmentMarks } = useUniversityData();

  const facultyTitle = user?.department || faculties[0]?.name || 'Faculty of Computer Sciences and Information Technology';
  const matchedSchool =
    faculties.find(f => f.name.toLowerCase() === facultyTitle.toLowerCase()) || faculties[0];

  // Match departments belonging to this Dean's Faculty School (or fallback cleanly)
  const schoolPrograms = matchedSchool?.programs || [];
  const schoolDepts = departments.filter(d => {
    const fn = facultyTitle.toLowerCase();
    if (fn.includes('computer')) return ['CS', 'SE', 'IT'].includes(d.code);
    if (fn.includes('business')) return ['BA', 'MGT', 'BBA'].includes(d.code);
    if (fn.includes('basic')) return ['MATH', 'PHY', 'CHEM'].includes(d.code);
    if (fn.includes('arts')) return ['ENG', 'IS'].includes(d.code);
    return d.name.toLowerCase().includes(fn.split(' ')[2] || '');
  });

  const effectiveDepts = schoolDepts.length > 0 ? schoolDepts : departments.slice(0, 2);
  const deptNames = effectiveDepts.map(d => d.name);

  const facultyMembers = faculty.filter(f => deptNames.includes(f.department));
  const schoolStudents = students.filter(s => deptNames.includes(s.department));
  const schoolCourses = courses.filter(c => deptNames.includes(c.department));
  const pendingMarks = assessmentMarks.filter(m => m.status === 'submitted').length;

  const deptChartData = effectiveDepts.map(d => ({
    code: d.code,
    name: d.name,
    students: d.studentCount,
    faculty: d.facultyCount
  }));

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* 3D Dean of Faculty Executive Banner */}
      <div
        className="relative overflow-hidden rounded-2xl text-white p-6 sm:p-8 shadow-[0_20px_45px_-12px_rgba(30,46,71,0.5)] border border-[#DDAD65]/40"
        style={{
          background: 'linear-gradient(125deg, #1E2E47 0%, #13408B 58%, #9F6E23 100%)'
        }}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="px-3 py-1 rounded-full bg-[#DDAD65] text-[#1E2E47] text-[10px] font-black uppercase tracking-widest inline-block">
              Office of the Dean of Faculty &bull; Executive Oversight
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              {user?.name || 'Dean of Faculty'}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/95">
              {facultyTitle} &bull; ID: <span className="font-mono font-bold text-white">{user?.identifier || 'UOP-DEAN-01'}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/dean/curriculum"
              className="px-4 py-2.5 rounded-xl bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-extrabold text-xs flex items-center gap-1.5 shadow-md"
            >
              <Layers className="w-4 h-4" /> Curriculum &amp; OBE
            </Link>
            <Link
              to="/dean/research"
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-xs flex items-center gap-1.5"
            >
              <FlaskConical className="w-4 h-4 text-[#DDAD65]" /> Research &amp; ORIC
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Departments & Programs"
          value={effectiveDepts.length}
          subtitle={`${schoolPrograms.length || programs.length} Degree Roadmaps`}
          icon={Building2}
          accentColor="#9F6E23"
        />
        <StatsCard
          title="Faculty & HODs"
          value={facultyMembers.length || faculty.length}
          subtitle="Academic & Research Staff"
          icon={Users}
          accentColor="#13408B"
        />
        <StatsCard
          title="Enrolled Students"
          value={matchedSchool?.studentsCount || schoolStudents.length}
          subtitle="Across All Active Semesters"
          icon={GraduationCap}
          accentColor="#0f766e"
        />
        <StatsCard
          title="Courses & Moderation"
          value={schoolCourses.length || courses.length}
          subtitle={`${pendingMarks} Marks Pending HOD/Dean`}
          icon={BookOpen}
          accentColor="#1E2E47"
        />
      </div>

      {/* Departments & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#1E2E47]">
                Departmental Enrollment &amp; Faculty Strength
              </h3>
              <p className="text-xs text-slate-500">Under {facultyTitle}</p>
            </div>
            <Link to="/dean/faculties" className="text-xs font-bold text-[#13408B] hover:underline flex items-center gap-1">
              View All Faculties <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="code" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1E2E47', color: '#fff', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="students" fill="#13408B" radius={[6, 6, 0, 0]} name="Students" />
                <Bar dataKey="faculty" fill="#DDAD65" radius={[6, 6, 0, 0]} name="Faculty" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Programs & Quality Standing */}
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-base text-[#1E2E47] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#DDAD65]" /> Degree Programmes Governed
          </h3>
          <div className="space-y-2 text-xs">
            {(schoolPrograms.length > 0 ? schoolPrograms : programs.map(p => p.name)).map(prog => (
              <div key={prog} className="p-3 rounded-xl border border-[#EAEAEA] bg-[#F8F9FB] flex items-center justify-between">
                <span className="font-bold text-[#1E2E47]">{prog}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  <CheckCircle2 className="w-3 h-3" /> Active
                </span>
              </div>
            ))}
          </div>
          <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
            <Link to="/dean/exams" className="p-2.5 rounded-xl bg-[#1E2E47] text-[#DDAD65] text-center font-bold hover:bg-[#13408B]">
              Exam Gazette
            </Link>
            <Link to="/dean/graduation" className="p-2.5 rounded-xl border border-[#1E2E47] text-[#1E2E47] text-center font-bold hover:bg-slate-50">
              Degree Audit
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
