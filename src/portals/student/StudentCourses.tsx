import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Course } from '../../types';
import {
  BookOpen,
  CheckCircle2,
  PlusCircle,
  AlertCircle,
  RotateCcw,
  Sun,
  Layers,
  Send,
  Sparkles,
  Info
} from 'lucide-react';

export const StudentCourses: React.FC = () => {
  const { user } = useAuth();
  const { courses, addCourseEnrollmentRequest } = useUniversityData();
  const { success, warning } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const typeParam = searchParams.get('type') || 'regular';
  const [selectedCategory, setSelectedCategory] = useState<string>(typeParam);
  const [activeTab, setActiveTab] = useState<'registered' | 'catalog'>('registered');

  useEffect(() => {
    if (typeParam) {
      setSelectedCategory(typeParam);
    }
  }, [typeParam]);

  const handleCategorySwitch = (cat: string) => {
    setSelectedCategory(cat);
    setSearchParams({ type: cat });
  };

  const [registeredIds, setRegisteredIds] = useState<string[]>([
    'crs_cs101',
    'crs_cs201',
    'crs_cs301',
    'crs_cs401',
    'crs_mth102'
  ]);

  // Request Course Form state
  const [requestTitle, setRequestTitle] = useState('');
  const [requestCode, setRequestCode] = useState('');
  const [requestReason, setRequestReason] = useState('Graduating Semester Obligatory Course');
  const [requestsList, setRequestsList] = useState([
    { id: 'req_1', code: 'CS-480', title: 'Deep Learning & Neural Networks', reason: 'Elective Prerequisite for FYP', status: 'Approved by HOD', date: '2026-02-14' },
    { id: 'req_2', code: 'HUM-301', title: 'Professional Ethics in Computing', reason: 'Credit hour shortfall resolution', status: 'Under Review', date: '2026-02-20' }
  ]);

  const registeredCourses = courses.filter(c => registeredIds.includes(c.id));
  const totalRegisteredCredits = registeredCourses.reduce((sum, c) => sum + c.creditHours, 0);

  const handleRegister = (course: Course) => {
    if (registeredIds.includes(course.id)) {
      warning('Already Registered', `${course.code} is already in your current semester courses.`);
      return;
    }
    if (totalRegisteredCredits + course.creditHours > 21) {
      warning('Credit Limit Exceeded', 'Maximum allowable limit is 21 credit hours per semester.');
      return;
    }
    setRegisteredIds(prev => [...prev, course.id]);
    success('Course Registered', `Successfully enrolled in ${course.code}: ${course.title}.`);
  };

  const handleDrop = (courseId: string, courseCode: string) => {
    if (registeredIds.length <= 3) {
      warning('Minimum Credits Required', 'You must maintain at least 3 courses (9 credit hours).');
      return;
    }
    setRegisteredIds(prev => prev.filter(id => id !== courseId));
    success('Course Dropped', `Withdrawn from ${courseCode}.`);
  };

  const handleCourseRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestCode.trim() || !requestTitle.trim()) {
      warning('Incomplete Request', 'Please fill in both the Course Code and Course Title.');
      return;
    }
    setRequestsList([
      {
        id: `req_${Date.now()}`,
        code: requestCode.toUpperCase(),
        title: requestTitle,
        reason: requestReason,
        status: 'Submitted to Dept Clerk & HOD',
        date: new Date().toISOString().split('T')[0]
      },
      ...requestsList
    ]);
    addCourseEnrollmentRequest({
      studentRollNo: user?.identifier || 'S24-0151',
      studentName: user?.name || 'Talha Khan',
      department: user?.department || 'Computer Science',
      courseCode: requestCode.toUpperCase(),
      courseTitle: requestTitle,
      creditHours: 3,
      semester: 6,
      enrollmentType: selectedCategory === 'repeat' ? 'Improvement' : selectedCategory === 'summer' ? 'Summer' : selectedCategory === 'deficiency' ? 'Deficiency' : 'Regular',
      reason: requestReason,
      status: 'Pending Clerk Approval'
    });
    setRequestCode('');
    setRequestTitle('');
    success('Course Request Submitted', 'Forwarded to your Department Clerk & HOD for enrollment and transcript sync.');
  };

  const catalogColumns: Column<Course>[] = [
    {
      key: 'code',
      header: 'Course Code',
      sortable: true,
      render: (c) => <span className="font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">{c.code}</span>
    },
    {
      key: 'title',
      header: 'Course Title',
      sortable: true,
      render: (c) => (
        <div>
          <span className="font-bold text-slate-800">{c.title}</span>
          <p className="text-[11px] text-slate-500 line-clamp-1">{c.syllabusOverview}</p>
        </div>
      )
    },
    {
      key: 'creditHours',
      header: 'Credits',
      sortable: true,
      render: (c) => <span className="font-semibold text-slate-700">{c.creditHours} Cr.</span>
    },
    {
      key: 'instructorName',
      header: 'Instructor',
      sortable: true,
      render: (c) => <span className="text-slate-700">{c.instructorName}</span>
    },
    {
      key: 'schedule',
      header: 'Slot & Venue',
      render: (c) => (
        <div className="text-[11px]">
          <span className="font-medium text-slate-800">{c.schedule}</span>
          <p className="text-slate-400">{c.classroom}</p>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Action',
      render: (c) => {
        const isRegistered = registeredIds.includes(c.id);
        return isRegistered ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md">
            <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
          </span>
        ) : (
          <button
            onClick={() => handleRegister(c)}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-uop-navy hover:bg-uop-blue rounded-md transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Enroll
          </button>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Course Management &amp; Offerings</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage regular semester workload, repeat/improve registrations, summer sessions, and custom course requests.</p>
        </div>

        {/* Categories matching Screenshot 3 submenu */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => handleCategorySwitch('regular')}
            className={`px-3 py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
              selectedCategory === 'regular' ? 'bg-[#1E2E47] text-white shadow-xs' : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            Regular
          </button>
          <button
            onClick={() => handleCategorySwitch('repeat')}
            className={`px-3 py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
              selectedCategory === 'repeat' ? 'bg-[#1E2E47] text-white shadow-xs' : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            Repeat/Improve
          </button>
          <button
            onClick={() => handleCategorySwitch('summer')}
            className={`px-3 py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
              selectedCategory === 'summer' ? 'bg-[#1E2E47] text-white shadow-xs' : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            Summer
          </button>
          <button
            onClick={() => handleCategorySwitch('deficiency')}
            className={`px-3 py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
              selectedCategory === 'deficiency' ? 'bg-[#1E2E47] text-white shadow-xs' : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            Deficiency Courses
          </button>
          <button
            onClick={() => handleCategorySwitch('request')}
            className={`px-3 py-1.5 font-bold rounded-lg transition-all cursor-pointer ${
              selectedCategory === 'request' ? 'bg-[#1E2E47] text-white shadow-xs' : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
            }`}
          >
            Request Courses
          </button>
        </div>
      </div>

      {/* 1. REGULAR COURSES VIEW */}
      {selectedCategory === 'regular' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-teal-700 shrink-0" />
              <div>
                <span className="font-bold text-teal-950 text-sm">
                  Current Regular Workload: {totalRegisteredCredits} Credit Hours (Semester 6th)
                </span>
                <p className="text-teal-800">Minimum requirement: 12 Cr. Hrs &bull; Maximum allowable: 21 Cr. Hrs</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-1 bg-white rounded-lg border border-teal-200 flex text-xs">
                <button
                  onClick={() => setActiveTab('registered')}
                  className={`px-2.5 py-1 font-bold rounded cursor-pointer ${
                    activeTab === 'registered' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  My Registered ({registeredCourses.length})
                </button>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className={`px-2.5 py-1 font-bold rounded cursor-pointer ${
                    activeTab === 'catalog' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Registration Catalog ({courses.length})
                </button>
              </div>
            </div>
          </div>

          {activeTab === 'registered' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {registeredCourses.map(course => (
                <div key={course.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {course.code}
                      </span>
                      <span className="text-xs font-bold text-slate-600">{course.creditHours} Credits</span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-slate-900">{course.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{course.syllabusOverview}</p>
                    <div className="pt-2 text-xs text-slate-600 space-y-1">
                      <p><strong>Faculty:</strong> {course.instructorName}</p>
                      <p><strong>Schedule:</strong> {course.schedule} ({course.classroom})</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled Active
                    </span>
                    <button
                      onClick={() => handleDrop(course.id, course.code)}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
                    >
                      Drop Course
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <DataTable
              title="University Course Registration Catalog"
              subtitle="Select from available faculty sections for Spring 2026 semester"
              data={courses}
              columns={catalogColumns}
              searchPlaceholder="Search course code or title..."
              searchKeys={['code', 'title', 'instructorName']}
              exportFilename="uop_course_catalog"
            />
          )}
        </div>
      )}

      {/* 2. REPEAT / IMPROVE VIEW */}
      {selectedCategory === 'repeat' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 flex items-start gap-3">
            <RotateCcw className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-amber-950">HEC Policy on Course Repetition &amp; Grade Improvement</h4>
              <p>
                Students who obtained a grade of <strong>D, C-, or F</strong> in any previous semester course are eligible to repeat the course for grade improvement. The higher grade attained will supersede the previous grade on the academic transcript. Maximum allowable repeat courses: 6 throughout the degree program.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900">Eligible Previous Courses for Improvement</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                { code: 'CS-105', title: 'Discrete Structures', previousGrade: 'D (1.00 GPA)', semester: 'Fall 2024', credits: 3, offeredIn: 'Spring 2026 Section B' },
                { code: 'MATH-202', title: 'Linear Algebra & Differential Equations', previousGrade: 'C- (1.70 GPA)', semester: 'Spring 2025', credits: 3, offeredIn: 'Spring 2026 Section A' }
              ].map(item => (
                <div key={item.code} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-slate-900">{item.code}</span>
                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px]">
                        Grade: {item.previousGrade}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                    <p className="text-slate-500 mt-1">Taken in: {item.semester} &bull; {item.credits} Credit Hours</p>
                    <p className="text-teal-700 font-medium mt-1">Available in: {item.offeredIn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => success('Improvement Enrollment Requested', `Challan generated for repeating ${item.code}. Awaiting fee verification.`)}
                    className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Register for Grade Improvement
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. SUMMER SEMESTER VIEW */}
      {selectedCategory === 'summer' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-orange-950 flex items-start gap-3">
            <Sun className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-sm">Summer Semester 2026 Pre-Registration Portal</h4>
              <p>
                Summer Term runs for 8 intensive weeks from July to August 2026. A student can enroll in a maximum of <strong>2 courses (up to 8 credit hours)</strong> for deficiency removal or grade enhancement.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {[
              { code: 'CS-201', title: 'Data Structures & Algorithms', credits: 4, fee: 'PKR 14,000', faculty: 'Dr. Ayesha Tariq' },
              { code: 'CS-301', title: 'Database Systems', credits: 4, fee: 'PKR 14,000', faculty: 'Ms. Rabia Khan' },
              { code: 'MATH-102', title: 'Calculus & Analytical Geometry', credits: 3, fee: 'PKR 10,500', faculty: 'Dr. Farhana Siddiqui' }
            ].map(s => (
              <div key={s.code} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between space-y-3">
                <div>
                  <span className="font-mono font-bold text-orange-800 bg-orange-50 px-2 py-0.5 rounded text-[11px]">{s.code}</span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1.5">{s.title}</h4>
                  <p className="text-slate-500 mt-1">{s.credits} Credits &bull; Fee: <strong className="text-slate-800">{s.fee}</strong></p>
                  <p className="text-slate-600 mt-0.5">Instructor: {s.faculty}</p>
                </div>
                <button
                  type="button"
                  onClick={() => success('Summer Pre-Registration Logged', `Pre-enrolled in ${s.code} for Summer 2026.`)}
                  className="w-full py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer shadow-xs"
                >
                  Pre-Register Summer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. DEFICIENCY COURSES VIEW */}
      {selectedCategory === 'deficiency' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Deficiency Courses Audit Status</h3>
              <p className="text-xs text-slate-500">Bridging courses assigned by Equivalence / Admissions Committee for transferred or inter-disciplinary entrants</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
            <p className="font-bold text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Zero Deficiency Courses Pending
            </p>
            <p>
              Your academic credentials (F.Sc Pre-Engineering / ICS 85% aggregate) have been verified by the UOP Equivalence Committee. No deficiency prerequisite courses are required for your Bachelor of Science in Software Engineering program.
            </p>
          </div>
        </div>
      )}

      {/* 5. REQUEST COURSES VIEW */}
      {selectedCategory === 'request' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900">Request New Course Offering</h3>
              <p className="text-xs text-slate-500 mt-1">Submit request to Head of Department (HOD) for section opening or elective addition</p>
            </div>

            <form onSubmit={handleCourseRequestSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS-455"
                  value={requestCode}
                  onChange={(e) => setRequestCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:border-teal-600 bg-slate-50"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cloud Native Architecture"
                  value={requestTitle}
                  onChange={(e) => setRequestTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-teal-600 bg-slate-50"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Justification Reason</label>
                <select
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-teal-600 bg-slate-50"
                >
                  <option value="Graduating Semester Obligatory Course">Graduating Semester Obligatory Course</option>
                  <option value="Timetable Conflict Resolution">Timetable Conflict Resolution</option>
                  <option value="Pre-requisite for Final Year Project (FYP)">Pre-requisite for Final Year Project (FYP)</option>
                  <option value="Special Elective Request">Special Elective Request</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#1E2E47] hover:bg-[#124236] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Send className="w-4 h-4" /> Submit Course Request
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-base text-slate-900">Your Submitted Course Requests</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border border-slate-200">
                <thead className="bg-slate-50 text-slate-800 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Course Title</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3">Submitted</th>
                    <th className="py-2.5 px-3 text-center">HOD Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {requestsList.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{r.code}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{r.title}</td>
                      <td className="py-2.5 px-3 text-slate-600">{r.reason}</td>
                      <td className="py-2.5 px-3 text-slate-500 font-mono">{r.date}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status.includes('Approved')
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
