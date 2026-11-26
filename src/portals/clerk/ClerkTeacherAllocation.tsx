import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { Course } from '../../types';
import {
  UserCheck,
  BookOpen,
  PlusCircle,
  Clock,
  MapPin,
  Users,
  CheckCircle2
} from 'lucide-react';

export const ClerkTeacherAllocation: React.FC = () => {
  const { user } = useAuth();
  const { courses, faculty, updateCourse, updateFaculty, addCourse } = useUniversityData();
  const { success, warning } = useToast();

  const dept = user?.department || 'Computer Science';
  const [showAllDepts, setShowAllDepts] = useState(false);

  const visibleCourses = showAllDepts
    ? courses
    : courses.filter(c => c.department === dept).length > 0
    ? courses.filter(c => c.department === dept)
    : courses;

  const visibleFaculty = showAllDepts
    ? faculty
    : faculty.filter(f => f.department === dept).length > 0
    ? faculty.filter(f => f.department === dept)
    : faculty;

  const [selectedCourseId, setSelectedCourseId] = useState<string>(visibleCourses[0]?.id || courses[0]?.id || '');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(visibleFaculty[0]?.id || faculty[0]?.id || '');
  const [classroom, setClassroom] = useState('Lecture Hall B-204');
  const [schedule, setSchedule] = useState('Mon / Wed • 09:00 - 10:30 AM');

  // Quick Add New Course State
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseCredits, setNewCourseCredits] = useState(3);
  const [newCourseSemester, setNewCourseSemester] = useState(6);

  const handleAssignToTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const course = courses.find(c => c.id === selectedCourseId);
    const teacher = faculty.find(f => f.id === selectedTeacherId);
    if (!course || !teacher) {
      warning('Selection Needed', 'Select both a course and the concerned faculty member.');
      return;
    }

    updateCourse(course.id, {
      instructorId: teacher.employeeId,
      instructorName: teacher.name,
      classroom,
      schedule
    });

    if (!teacher.coursesAssigned.includes(course.code)) {
      updateFaculty(teacher.id, {
        coursesAssigned: [...teacher.coursesAssigned, course.code]
      });
    }

    success(
      'Course Assigned to Teacher',
      `${course.code} (${course.title}) is now assigned to ${teacher.name}. Visible immediately in their Faculty Portal!`
    );
  };

  const handleCreateAndAssignCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = faculty.find(f => f.id === selectedTeacherId) || faculty[0];
    if (!newCourseCode.trim() || !newCourseTitle.trim() || !teacher) return;

    const created: Course = addCourse({
      code: newCourseCode.trim().toUpperCase(),
      title: newCourseTitle.trim(),
      department: dept,
      creditHours: Number(newCourseCredits) || 3,
      semester: Number(newCourseSemester) || 6,
      instructorId: teacher.employeeId,
      instructorName: teacher.name,
      classroom,
      schedule,
      enrolledStudents: 42,
      maxCapacity: 60,
      syllabusOverview: `Department of ${dept} syllabus authored under UOP OBE curriculum.`
    });

    if (!teacher.coursesAssigned.includes(created.code)) {
      updateFaculty(teacher.id, {
        coursesAssigned: [...teacher.coursesAssigned, created.code]
      });
    }

    setNewCourseCode('');
    setNewCourseTitle('');
    setSelectedCourseId(created.id);
    success(
      'Course Created & Allocated',
      `${created.code} created under ${dept} and assigned to ${teacher.name}.`
    );
  };

  return (
    <div className="space-y-6 font-sans animate-fade-in">
      {/* Header Banner */}
      <div
        className="rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#DDAD65]/35"
        style={{ background: 'linear-gradient(120deg, #1E2E47 0%, #13408B 100%)' }}
      >
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#DDAD65]">
            Department Clerk Course &amp; Faculty Registry &bull; {dept}
          </span>
          <h1 className="font-display text-2xl font-extrabold mt-0.5">
            Assign Courses to Concerned Teachers
          </h1>
          <p className="text-xs text-slate-200 mt-1">
            Allocate existing or new courses, lecture halls, and time slots to department faculty. Synchronizes live to each teacher&apos;s Faculty Portal.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold bg-white/15 px-3 py-2 rounded-xl border border-[#DDAD65]/35 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={showAllDepts}
            onChange={e => setShowAllDepts(e.target.checked)}
          />
          Show All UOP Depts
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form 1: Assign Existing Course to Teacher */}
        <form
          onSubmit={handleAssignToTeacher}
          className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserCheck className="w-5 h-5 text-[#13408B]" />
            <h3 className="font-display font-bold text-base text-[#1E2E47]">
              Allocate Course to Concerned Faculty Member
            </h3>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Select Course ({visibleCourses.length})</label>
            <select
              value={selectedCourseId}
              onChange={e => setSelectedCourseId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50"
            >
              {visibleCourses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title} (Currently: {c.instructorName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">Concerned Teacher / Faculty ({visibleFaculty.length})</label>
            <select
              value={selectedTeacherId}
              onChange={e => setSelectedTeacherId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DDAD65] bg-amber-50/40 text-xs font-bold text-[#1E2E47]"
            >
              {visibleFaculty.map(f => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.employeeId}) — {f.department}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Classroom / Lab</label>
              <input
                type="text"
                required
                value={classroom}
                onChange={e => setClassroom(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Timetable Slot</label>
              <input
                type="text"
                required
                value={schedule}
                onChange={e => setSchedule(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1E2E47] hover:bg-[#13408B] text-[#DDAD65] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Assign Course to Concerned Teacher
          </button>
        </form>

        {/* Form 2: Add New Course & Assign Immediately */}
        <form
          onSubmit={handleCreateAndAssignCourse}
          className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <PlusCircle className="w-5 h-5 text-[#9F6E23]" />
            <h3 className="font-display font-bold text-base text-[#1E2E47]">
              Create New Course &amp; Assign to Teacher
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Course Code</label>
              <input
                type="text"
                required
                placeholder="SE-402"
                value={newCourseCode}
                onChange={e => setNewCourseCode(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold uppercase"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Course Title</label>
              <input
                type="text"
                required
                placeholder="Cloud Native Architecture"
                value={newCourseTitle}
                onChange={e => setNewCourseTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Credit Hours</label>
              <input
                type="number"
                min={1}
                max={6}
                value={newCourseCredits}
                onChange={e => setNewCourseCredits(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Target Semester</label>
              <input
                type="number"
                min={1}
                max={8}
                value={newCourseSemester}
                onChange={e => setNewCourseSemester(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#DDAD65] hover:bg-[#eac68d] text-[#1E2E47] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" /> + Add Course &amp; Assign Selected Teacher
          </button>
        </form>
      </div>

      {/* Live Course-Teacher Allocation Table */}
      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-6 shadow-sm overflow-x-auto">
        <h3 className="font-display font-bold text-base text-[#1E2E47] mb-4">
          Active Teacher Course Allocations ({visibleCourses.length})
        </h3>
        <table className="w-full text-xs text-left border border-slate-200">
          <thead className="bg-slate-50 font-bold border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3">Code</th>
              <th className="py-2.5 px-3">Course Title</th>
              <th className="py-2.5 px-3">Department</th>
              <th className="py-2.5 px-3">Assigned Teacher</th>
              <th className="py-2.5 px-3">Venue &amp; Schedule</th>
              <th className="py-2.5 px-3 text-center">Enrolled</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {visibleCourses.map(c => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 font-mono font-bold text-[#13408B]">{c.code}</td>
                <td className="py-2.5 px-3 font-bold text-[#1E2E47]">{c.title} <span className="text-[10px] font-normal text-slate-400">({c.creditHours} Cr)</span></td>
                <td className="py-2.5 px-3 text-slate-600">{c.department}</td>
                <td className="py-2.5 px-3">
                  <span className="font-bold text-emerald-800 block">{c.instructorName}</span>
                  <span className="font-mono text-[10px] text-slate-400">{c.instructorId}</span>
                </td>
                <td className="py-2.5 px-3 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[#9F6E23]" /> {c.classroom}</span>
                  <span className="flex items-center gap-1 text-slate-400"><Clock className="w-3 h-3" /> {c.schedule}</span>
                </td>
                <td className="py-2.5 px-3 text-center font-mono font-bold">
                  <span className="inline-flex items-center gap-1"><Users className="w-3 h-3 text-slate-400" /> {c.enrolledStudents}/{c.maxCapacity}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
