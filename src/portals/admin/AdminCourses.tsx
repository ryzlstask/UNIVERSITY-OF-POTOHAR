import React, { useState } from 'react';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { DataTable, Column } from '../../components/common/DataTable';
import { Course } from '../../types';
import { Modal } from '../../components/common/Modal';
import { BookOpen, PlusCircle } from 'lucide-react';

export const AdminCourses: React.FC = () => {
  const { courses, addCourse, faculty, departments } = useUniversityData();
  const { success, warning } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [creditHours, setCreditHours] = useState(3);
  const [semester, setSemester] = useState(1);
  const [instructorName, setInstructorName] = useState('Dr. Ayesha Tariq');
  const [classroom, setClassroom] = useState('Hall B, Academic Wing');
  const [schedule, setSchedule] = useState('Mon & Wed (11:00 - 12:30)');
  const [syllabusOverview, setSyllabusOverview] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !title) {
      warning('Fields Required', 'Please provide course code and course title.');
      return;
    }

    addCourse({
      code,
      title,
      department,
      creditHours: Number(creditHours),
      semester: Number(semester),
      instructorId: 'UOP-FAC-001',
      instructorName,
      classroom,
      schedule,
      enrolledStudents: 0,
      maxCapacity: 60,
      syllabusOverview: syllabusOverview || 'Course syllabus defined by University Academic Council.'
    });

    setIsAddOpen(false);
    setCode('');
    setTitle('');
    success('Course Added', `Course ${code}: ${title} added to curriculum database.`);
  };

  const columns: Column<Course>[] = [
    {
      key: 'code',
      header: 'Course Code',
      sortable: true,
      render: (c) => <span className="font-mono font-bold text-uop-navy bg-slate-100 px-2 py-0.5 rounded">{c.code}</span>
    },
    {
      key: 'title',
      header: 'Course Title',
      sortable: true,
      render: (c) => <span className="font-bold text-slate-900">{c.title}</span>
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      render: (c) => <span>{c.department}</span>
    },
    {
      key: 'creditHours',
      header: 'Credits',
      sortable: true,
      render: (c) => <span>{c.creditHours} Cr.</span>
    },
    {
      key: 'instructorName',
      header: 'Instructor',
      sortable: true,
      render: (c) => <span className="text-slate-700 font-medium">{c.instructorName}</span>
    },
    {
      key: 'enrolledStudents',
      header: 'Capacity',
      render: (c) => <span>{c.enrolledStudents} / {c.maxCapacity}</span>
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Curriculum &amp; Course Catalog Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">Configure course offerings, syllabus descriptions, and lecture venues.</p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-[#C8A66A] hover:bg-[#d9be8b] rounded-lg shadow-xs"
        >
          <PlusCircle className="w-4 h-4" /> Add New Course
        </button>
      </div>

      <DataTable
        title="Institutional Course Catalog"
        subtitle="Catalog available to students for semester registration"
        data={courses}
        columns={columns}
        searchPlaceholder="Search course code, title or instructor..."
        searchKeys={['code', 'title', 'department', 'instructorName']}
        exportFilename="uop_courses_master"
      />

      {isAddOpen && (
        <Modal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          title="Add New Course to Catalog"
          subtitle="Define course metadata and allocate classroom"
          maxWidth="md"
        >
          <form onSubmit={handleAdd} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. CS-305"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Credit Hours</label>
                <input
                  type="number"
                  min="1"
                  max="4"
                  required
                  value={creditHours}
                  onChange={(e) => setCreditHours(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Course Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Operating Systems & Architecture"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Assigned Instructor</label>
                <select
                  value={instructorName}
                  onChange={(e) => setInstructorName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  {faculty.map(f => (
                    <option key={f.id} value={f.name}>{f.name} ({f.department})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Classroom / Venue</label>
                <input
                  type="text"
                  required
                  value={classroom}
                  onChange={(e) => setClassroom(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Lecture Schedule</label>
                <input
                  type="text"
                  required
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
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
                Add Course
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
