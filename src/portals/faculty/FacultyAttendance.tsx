import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useUniversityData } from '../../context/UniversityDataContext';
import { useToast } from '../../context/ToastContext';
import { CheckSquare, Save, Calendar, Users, AlertCircle } from 'lucide-react';

export const FacultyAttendance: React.FC = () => {
  const { user } = useAuth();
  const { courses, students, bulkMarkAttendance } = useUniversityData();
  const { success, warning } = useToast();

  const dept = user?.department || 'Computer Science';
  const assigned = courses.filter(c => c.instructorId === user?.identifier || c.instructorName === user?.name);
  const facultyCourses = assigned.length > 0 ? assigned : courses;
  const [selectedCourse, setSelectedCourse] = useState<string>(facultyCourses[0]?.code || 'CS-201');
  const [lectureDate, setLectureDate] = useState<string>(new Date().toISOString().slice(0, 10));

  // Students enrolled in selected department
  const enrolledStudents = students.filter(s => s.department === dept).length > 0
    ? students.filter(s => s.department === dept)
    : students;

  // Attendance state map: studentRollNo -> 'present' | 'absent' | 'leave'
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'present' | 'absent' | 'leave'>>(() => {
    const initial: Record<string, 'present' | 'absent' | 'leave'> = {};
    enrolledStudents.forEach(s => {
      initial[s.rollNo] = 'present';
    });
    return initial;
  });

  const handleStatusChange = (rollNo: string, status: 'present' | 'absent' | 'leave') => {
    setAttendanceMap(prev => ({ ...prev, [rollNo]: status }));
  };

  const handleMarkAll = (status: 'present' | 'absent') => {
    const updated: Record<string, 'present' | 'absent' | 'leave'> = {};
    enrolledStudents.forEach(s => {
      updated[s.rollNo] = status;
    });
    setAttendanceMap(updated);
  };

  const handleSaveAttendance = () => {
    const courseObj = courses.find(c => c.code === selectedCourse);
    if (!courseObj) return;

    const recordsToSave = enrolledStudents.map(s => ({
      courseCode: selectedCourse,
      courseTitle: courseObj.title,
      studentRollNo: s.rollNo,
      studentName: s.name,
      date: lectureDate,
      status: attendanceMap[s.rollNo] || 'present',
      markedBy: user?.name || 'Dr. Ayesha Tariq'
    }));

    // Connected Workflow 2: Save attendance -> automatically reflects in student portal!
    bulkMarkAttendance(recordsToSave);
    success(
      'Attendance Successfully Logged (Workflow 2)',
      `Marked attendance for ${enrolledStudents.length} students in ${selectedCourse}. Records are now immediately updated on each student's portal.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">Lecture Attendance Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Record official daily class attendance. Synchronizes live with student records (Workflow 2).
          </p>
        </div>

        <button
          onClick={handleSaveAttendance}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg shadow-sm transition-all"
        >
          <Save className="w-4 h-4" /> Save &amp; Publish Attendance
        </button>
      </div>

      {/* Control Bar: Course, Date, Bulk Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Select Course</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
            >
              <option value="CS-201">CS-201: Data Structures &amp; Algorithms</option>
              <option value="CS-101">CS-101: Introduction to Computing</option>
              <option value="CS-401">CS-401: Artificial Intelligence &amp; ML</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Lecture Date</label>
            <input
              type="date"
              value={lectureDate}
              onChange={(e) => setLectureDate(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
            >
            </input>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <span className="text-xs text-slate-500 font-medium">Quick Mark:</span>
          <button
            type="button"
            onClick={() => handleMarkAll('present')}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('absent')}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition-colors"
          >
            Mark All Absent
          </button>
        </div>
      </div>

      {/* Student Attendance Marking Roster */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-serif font-bold text-base text-slate-900">
            Class Roster: {selectedCourse} ({enrolledStudents.length} Students)
          </h3>
          <span className="text-xs font-semibold text-slate-500">Date: {lectureDate}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
              <tr>
                <th className="p-3.5">Roll Number</th>
                <th className="p-3.5">Student Name</th>
                <th className="p-3.5">Program</th>
                <th className="p-3.5">Overall Attendance</th>
                <th className="p-3.5 text-center">Status Selection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enrolledStudents.map(student => {
                const currentStatus = attendanceMap[student.rollNo] || 'present';
                return (
                  <tr key={student.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-indigo-900">{student.rollNo}</td>
                    <td className="p-3.5 font-bold text-slate-900">{student.name}</td>
                    <td className="p-3.5 text-slate-500">{student.program} (Sem {student.currentSemester})</td>
                    <td className="p-3.5">
                      <span className={`font-bold ${student.attendancePercentage < 75 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {student.attendancePercentage}%
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.rollNo, 'present')}
                          className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                            currentStatus === 'present'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.rollNo, 'absent')}
                          className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                            currentStatus === 'absent'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(student.rollNo, 'leave')}
                          className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                            currentStatus === 'leave'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          Leave
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
