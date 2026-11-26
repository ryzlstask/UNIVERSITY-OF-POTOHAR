import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Department,
  DegreeProgram,
  Course,
  Student,
  FacultyMember,
  AttendanceRecord,
  AssessmentMark,
  FeeVoucher,
  AcademicApplication,
  Announcement,
  TimetableSlot,
  Assignment,
  ExamScheduleItem,
  OnlineExam,
  OnlineExamQuestion,
  OnlineExamSubmission,
  CourseEnrollmentRequest
} from '../types';
import {
  initialDepartments,
  initialPrograms,
  initialCourses,
  initialStudents,
  initialFaculty,
  initialAttendanceRecords,
  initialAssessmentMarks,
  initialFeeVouchers,
  initialApplications,
  initialAnnouncements,
  initialTimetable,
  initialAssignments,
  initialExamSchedule
} from '../data/mockData';
import { initialOnlineExams, initialOnlineExamSubmissions } from '../data/onlineExamData';
import { initialFaculties, initialApplicants, FacultySchool, AdmissionApplicant } from '../data/erpData';
import { calculateGrade } from '../utils/formatters';
import {
  computeStudentTranscript,
  ComputedTranscript,
  initialCourseEnrollmentRequests
} from '../utils/transcriptEngine';

interface UniversityDataContextType {
  faculties: FacultySchool[];
  departments: Department[];
  programs: DegreeProgram[];
  courses: Course[];
  students: Student[];
  faculty: FacultyMember[];
  attendanceRecords: AttendanceRecord[];
  assessmentMarks: AssessmentMark[];
  feeVouchers: FeeVoucher[];
  applications: AcademicApplication[];
  announcements: Announcement[];
  timetable: TimetableSlot[];
  assignments: Assignment[];
  examSchedule: ExamScheduleItem[];
  onlineExams: OnlineExam[];
  onlineExamSubmissions: OnlineExamSubmission[];
  courseEnrollmentRequests: CourseEnrollmentRequest[];
  admissionsApplicants: AdmissionApplicant[];

  // Workflow actions
  addFacultySchool: (school: Omit<FacultySchool, 'id'>) => FacultySchool;
  updateFacultySchool: (id: string, updates: Partial<FacultySchool>) => void;
  addDepartment: (dept: Omit<Department, 'id'>) => Department;
  addProgram: (prog: Omit<DegreeProgram, 'id'>) => DegreeProgram;

  addStudent: (student: Omit<Student, 'id' | 'rollNo'> & { rollNo?: string }) => Student;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  addFaculty: (faculty: Omit<FacultyMember, 'id' | 'employeeId'> & { employeeId?: string }) => FacultyMember;
  updateFaculty: (id: string, updates: Partial<FacultyMember>) => void;

  addCourse: (course: Omit<Course, 'id'>) => Course;
  updateCourse: (id: string, updates: Partial<Course>) => void;

  markAttendance: (record: Omit<AttendanceRecord, 'id'>) => void;
  bulkMarkAttendance: (records: Omit<AttendanceRecord, 'id'>[]) => void;

  submitMarks: (marksData: {
    courseCode: string;
    courseTitle: string;
    studentRollNo: string;
    studentName: string;
    semester: number;
    assignmentScore: number;
    quizScore: number;
    midtermScore: number;
    finalExamScore: number;
    submittedBy: string;
  }) => void;
  approveMarks: (id: string, approverName: string) => void;
  rejectMarks: (id: string, remarks: string) => void;

  generateFeeVoucher: (voucherData: Omit<FeeVoucher, 'id' | 'voucherNo' | 'status'>) => FeeVoucher;
  recordFeePayment: (voucherId: string, details: { paymentMethod: FeeVoucher['paymentMethod']; transactionId: string }) => void;
  verifyFeeVoucher: (voucherId: string) => void;

  submitApplication: (appData: Omit<AcademicApplication, 'id' | 'applicationNo' | 'submissionDate' | 'status'>) => AcademicApplication;
  reviewApplication: (id: string, status: 'approved' | 'rejected', remarks: string, reviewerName: string) => void;

  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'date'>) => void;

  // Online Examination Workflow Actions (Faculty Upload & Schedule <-> Student Attempt <-> Teacher Inspect & Print)
  createOnlineExam: (exam: Omit<OnlineExam, 'id' | 'createdAt' | 'questions'> & { questions?: OnlineExamQuestion[] }) => OnlineExam;
  updateOnlineExam: (examId: string, updates: Partial<OnlineExam>) => void;
  deleteOnlineExam: (examId: string) => void;
  addQuestionToExam: (examId: string, question: Omit<OnlineExamQuestion, 'id'>) => void;
  bulkAddQuestionsToExam: (examId: string, questions: Omit<OnlineExamQuestion, 'id'>[]) => void;
  deleteQuestionFromExam: (examId: string, questionId: string) => void;
  submitOnlineExam: (payload: {
    examId: string;
    studentRollNo: string;
    studentName: string;
    fatherName?: string;
    program?: string;
    section?: string;
    answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
    submissionCodeUsed?: string;
    timeTakenSeconds: number;
  }) => OnlineExamSubmission;

  // Department Clerk Course Improvement, Auto-Transcript & Examination Support
  addCourseEnrollmentRequest: (req: Omit<CourseEnrollmentRequest, 'id' | 'submittedDate'>) => CourseEnrollmentRequest;
  processCourseEnrollmentRequest: (id: string, status: 'Approved' | 'Rejected', processedBy: string, remarks?: string) => void;
  upsertClerkMarkAndRecalculate: (payload: {
    studentRollNo: string;
    studentName: string;
    courseCode: string;
    courseTitle: string;
    semester: number;
    assignmentScore: number;
    quizScore: number;
    midtermScore: number;
    finalExamScore: number;
    submittedBy: string;
    attemptType: 'Regular' | 'Improvement' | 'Repeat' | 'Summer' | 'Deficiency';
  }) => ComputedTranscript;
  getComputedTranscript: (studentRollNo: string) => ComputedTranscript;
  addExamScheduleSlot: (slot: Omit<ExamScheduleItem, 'id'>) => ExamScheduleItem;

  submitPublicAdmissionApplication: (applicant: AdmissionApplicant) => void;
  updateAdmissionApplicant: (id: string, updates: Partial<AdmissionApplicant>) => void;
  refreshAdmissionsApplicants: () => Promise<void>;

  resetToDefaultData: () => void;
}

const UniversityDataContext = createContext<UniversityDataContextType | undefined>(undefined);

const STORAGE_KEY = 'uop_university_management_data_v2';

export const UniversityDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state from localStorage or default seeds
  const [dataLoaded, setDataLoaded] = useState(false);

  const [faculties, setFaculties] = useState<FacultySchool[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_faculties`);
    return saved ? JSON.parse(saved) : initialFaculties;
  });

  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_departments`);
    return saved ? JSON.parse(saved) : initialDepartments;
  });

  const [programs, setPrograms] = useState<DegreeProgram[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_programs`);
    return saved ? JSON.parse(saved) : initialPrograms;
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_courses`);
    return saved ? JSON.parse(saved) : initialCourses;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_students`);
    return saved ? JSON.parse(saved) : initialStudents;
  });

  const [faculty, setFaculty] = useState<FacultyMember[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_faculty`);
    return saved ? JSON.parse(saved) : initialFaculty;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_attendance`);
    return saved ? JSON.parse(saved) : initialAttendanceRecords;
  });

  const [assessmentMarks, setAssessmentMarks] = useState<AssessmentMark[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_marks`);
    return saved ? JSON.parse(saved) : initialAssessmentMarks;
  });

  const [feeVouchers, setFeeVouchers] = useState<FeeVoucher[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_vouchers`);
    return saved ? JSON.parse(saved) : initialFeeVouchers;
  });

  const [applications, setApplications] = useState<AcademicApplication[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_applications`);
    return saved ? JSON.parse(saved) : initialApplications;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_announcements`);
    return saved ? JSON.parse(saved) : initialAnnouncements;
  });

  const [timetable] = useState<TimetableSlot[]>(initialTimetable);
  const [assignments] = useState<Assignment[]>(initialAssignments);
  const [examSchedule, setExamSchedule] = useState<ExamScheduleItem[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_exam_schedule`);
    return saved ? JSON.parse(saved) : initialExamSchedule;
  });

  const [onlineExams, setOnlineExams] = useState<OnlineExam[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_online_exams`);
    return saved ? JSON.parse(saved) : initialOnlineExams;
  });

  const [onlineExamSubmissions, setOnlineExamSubmissions] = useState<OnlineExamSubmission[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_online_exam_submissions`);
    return saved ? JSON.parse(saved) : initialOnlineExamSubmissions;
  });

  const [courseEnrollmentRequests, setCourseEnrollmentRequests] = useState<CourseEnrollmentRequest[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_course_enrollments`);
    return saved ? JSON.parse(saved) : initialCourseEnrollmentRequests;
  });

  const [admissionsApplicants, setAdmissionsApplicants] = useState<AdmissionApplicant[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_admissions_applicants`);
    return saved ? JSON.parse(saved) : initialApplicants;
  });

  const hydrationDoneRef = useRef(false);
  const skipNextSyncRef = useRef(false);

  useEffect(() => {
    setDataLoaded(true);

    let cancelled = false;
    const hydrateFromPortalDatabases = async () => {
      try {
        const res = await fetch('/api/portal-data', { credentials: 'include' });
        if (!res.ok || cancelled) {
          hydrationDoneRef.current = true;
          return;
        }
        const data = await res.json();
        if (data?.seeded && data.collections && Object.keys(data.collections).length > 0) {
          skipNextSyncRef.current = true;
          const c = data.collections;
          if (Array.isArray(c.faculties)) setFaculties(c.faculties);
          if (Array.isArray(c.departments)) setDepartments(c.departments);
          if (Array.isArray(c.programs)) setPrograms(c.programs);
          if (Array.isArray(c.courses)) setCourses(c.courses);
          if (Array.isArray(c.students)) setStudents(c.students);
          if (Array.isArray(c.faculty)) setFaculty(c.faculty);
          if (Array.isArray(c.attendanceRecords)) setAttendanceRecords(c.attendanceRecords);
          if (Array.isArray(c.assessmentMarks)) setAssessmentMarks(c.assessmentMarks);
          if (Array.isArray(c.feeVouchers)) setFeeVouchers(c.feeVouchers);
          if (Array.isArray(c.applications)) setApplications(c.applications);
          if (Array.isArray(c.announcements)) setAnnouncements(c.announcements);
          if (Array.isArray(c.onlineExams)) setOnlineExams(c.onlineExams);
          if (Array.isArray(c.onlineExamSubmissions)) setOnlineExamSubmissions(c.onlineExamSubmissions);
          if (Array.isArray(c.courseEnrollmentRequests)) setCourseEnrollmentRequests(c.courseEnrollmentRequests);
          if (Array.isArray(c.examSchedule)) setExamSchedule(c.examSchedule);
          if (Array.isArray(c.admissionsApplicants)) setAdmissionsApplicants(c.admissionsApplicants);
        } else {
          // Initial seed push into the 7 operational portal SQLite DBs on first server boot
          await fetch('/api/portal-data/seed', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              collections: {
                faculties,
                departments,
                programs,
                courses,
                students,
                faculty,
                attendanceRecords,
                assessmentMarks,
                feeVouchers,
                applications,
                announcements,
                timetable,
                assignments,
                onlineExams,
                onlineExamSubmissions,
                courseEnrollmentRequests,
                examSchedule,
                admissionsApplicants
              }
            })
          });
        }
      } catch {
        // Offline / localStorage fallback mode
      } finally {
        if (!cancelled) hydrationDoneRef.current = true;
      }
    };

    hydrateFromPortalDatabases();
    return () => {
      cancelled = true;
    };
  }, []);

  // Save to localStorage + sync changes to each portal's dedicated SQLite database
  useEffect(() => {
    if (!dataLoaded) return;

    localStorage.setItem(`${STORAGE_KEY}_faculties`, JSON.stringify(faculties));
    localStorage.setItem(`${STORAGE_KEY}_departments`, JSON.stringify(departments));
    localStorage.setItem(`${STORAGE_KEY}_programs`, JSON.stringify(programs));
    localStorage.setItem(`${STORAGE_KEY}_courses`, JSON.stringify(courses));
    localStorage.setItem(`${STORAGE_KEY}_students`, JSON.stringify(students));
    localStorage.setItem(`${STORAGE_KEY}_faculty`, JSON.stringify(faculty));
    localStorage.setItem(`${STORAGE_KEY}_attendance`, JSON.stringify(attendanceRecords));
    localStorage.setItem(`${STORAGE_KEY}_marks`, JSON.stringify(assessmentMarks));
    localStorage.setItem(`${STORAGE_KEY}_vouchers`, JSON.stringify(feeVouchers));
    localStorage.setItem(`${STORAGE_KEY}_applications`, JSON.stringify(applications));
    localStorage.setItem(`${STORAGE_KEY}_announcements`, JSON.stringify(announcements));
    localStorage.setItem(`${STORAGE_KEY}_online_exams`, JSON.stringify(onlineExams));
    localStorage.setItem(`${STORAGE_KEY}_online_exam_submissions`, JSON.stringify(onlineExamSubmissions));
    localStorage.setItem(`${STORAGE_KEY}_course_enrollments`, JSON.stringify(courseEnrollmentRequests));
    localStorage.setItem(`${STORAGE_KEY}_exam_schedule`, JSON.stringify(examSchedule));
    localStorage.setItem(`${STORAGE_KEY}_admissions_applicants`, JSON.stringify(admissionsApplicants));

    if (!hydrationDoneRef.current) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (!localStorage.getItem('uop_active_user_session')) return;
      fetch('/api/portal-data/sync', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          collections: {
            faculties,
            departments,
            programs,
            courses,
            students,
            faculty,
            attendanceRecords,
            assessmentMarks,
            feeVouchers,
            applications,
            announcements,
            onlineExams,
            onlineExamSubmissions,
            courseEnrollmentRequests,
            examSchedule,
            admissionsApplicants
          }
        })
      }).catch(() => {
        // Offline safe
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [
    faculties,
    departments,
    programs,
    courses,
    students,
    faculty,
    attendanceRecords,
    assessmentMarks,
    feeVouchers,
    applications,
    announcements,
    onlineExams,
    onlineExamSubmissions,
    courseEnrollmentRequests,
    examSchedule,
    admissionsApplicants,
    dataLoaded
  ]);

  // Institutional Structure Builders (Faculties, Departments, Programs)
  const addFacultySchool = (schoolData: Omit<FacultySchool, 'id'>): FacultySchool => {
    const created: FacultySchool = { ...schoolData, id: `fac_sch_${Date.now()}` };
    setFaculties(prev => [created, ...prev]);
    return created;
  };

  const updateFacultySchool = (id: string, updates: Partial<FacultySchool>) => {
    setFaculties(prev => prev.map(f => (f.id === id ? { ...f, ...updates } : f)));
  };

  const addDepartment = (deptData: Omit<Department, 'id'>): Department => {
    const created: Department = { ...deptData, id: `dept_${Date.now()}` };
    setDepartments(prev => [...prev, created]);
    return created;
  };

  const addProgram = (progData: Omit<DegreeProgram, 'id'>): DegreeProgram => {
    const created: DegreeProgram = { ...progData, id: `prog_${Date.now()}` };
    setPrograms(prev => [...prev, created]);
    return created;
  };

  // Workflow 1: Administration / SuperAdmin creates a student
  const addStudent = (studentData: Omit<Student, 'id' | 'rollNo'> & { rollNo?: string }): Student => {
    const nextNumber = students.length + 1;
    const rollNo = studentData.rollNo || `UOP-STU-2026-${String(nextNumber).padStart(3, '0')}`;
    const newStudent: Student = {
      ...studentData,
      id: `stu_${Date.now()}`,
      rollNo
    };
    setStudents(prev => [newStudent, ...prev]);
    return newStudent;
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const addFaculty = (facultyData: Omit<FacultyMember, 'id' | 'employeeId'> & { employeeId?: string }): FacultyMember => {
    const nextNum = faculty.length + 1;
    const employeeId = facultyData.employeeId || `UOP-FAC-${String(nextNum).padStart(3, '0')}`;
    const newFaculty: FacultyMember = {
      ...facultyData,
      id: `fac_${Date.now()}`,
      employeeId
    };
    setFaculty(prev => [newFaculty, ...prev]);
    return newFaculty;
  };

  const updateFaculty = (id: string, updates: Partial<FacultyMember>) => {
    setFaculty(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const addCourse = (courseData: Omit<Course, 'id'>): Course => {
    const newCourse: Course = {
      ...courseData,
      id: `crs_${Date.now()}`
    };
    setCourses(prev => [...prev, newCourse]);
    return newCourse;
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  // Workflow 2: Faculty marks attendance -> updates student portal
  const markAttendance = (record: Omit<AttendanceRecord, 'id'>) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    };
    setAttendanceRecords(prev => [newRecord, ...prev]);

    // Recalculate student attendance percentage
    const studentRecords = [newRecord, ...attendanceRecords.filter(r => r.studentRollNo === record.studentRollNo)];
    const presentCount = studentRecords.filter(r => r.status === 'present').length;
    const percentage = Math.round((presentCount / studentRecords.length) * 100 * 10) / 10;

    setStudents(prev => prev.map(s => s.rollNo === record.studentRollNo ? { ...s, attendancePercentage: percentage } : s));
  };

  const bulkMarkAttendance = (records: Omit<AttendanceRecord, 'id'>[]) => {
    const newRecords: AttendanceRecord[] = records.map(r => ({
      ...r,
      id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    }));
    setAttendanceRecords(prev => [...newRecords, ...prev]);

    // Recalculate attendance percentages for affected students
    const uniqueRollNos = Array.from(new Set(records.map(r => r.studentRollNo)));
    const allAtt = [...newRecords, ...attendanceRecords];

    setStudents(prev => prev.map(stu => {
      if (uniqueRollNos.includes(stu.rollNo)) {
        const studentAtt = allAtt.filter(r => r.studentRollNo === stu.rollNo);
        const presents = studentAtt.filter(r => r.status === 'present').length;
        const newPct = studentAtt.length > 0 ? Math.round((presents / studentAtt.length) * 100 * 10) / 10 : stu.attendancePercentage;
        return { ...stu, attendancePercentage: newPct };
      }
      return stu;
    }));
  };

  // Workflow 3: Examination results (Faculty submits -> HOD approves -> Student sees results & CGPA)
  const submitMarks = (marksData: {
    courseCode: string;
    courseTitle: string;
    studentRollNo: string;
    studentName: string;
    semester: number;
    assignmentScore: number;
    quizScore: number;
    midtermScore: number;
    finalExamScore: number;
    submittedBy: string;
  }) => {
    const totalScore = marksData.assignmentScore + marksData.quizScore + marksData.midtermScore + marksData.finalExamScore;
    const { letter, gpa } = calculateGrade(totalScore);

    const newMark: AssessmentMark = {
      id: `mrk_${Date.now()}`,
      courseCode: marksData.courseCode,
      courseTitle: marksData.courseTitle,
      studentRollNo: marksData.studentRollNo,
      studentName: marksData.studentName,
      semester: marksData.semester,
      assignmentScore: marksData.assignmentScore,
      quizScore: marksData.quizScore,
      midtermScore: marksData.midtermScore,
      finalExamScore: marksData.finalExamScore,
      totalScore,
      letterGrade: letter,
      gpaPoint: gpa,
      status: 'submitted', // HOD approval pending
      submittedBy: marksData.submittedBy,
      submissionDate: new Date().toISOString().slice(0, 10),
      remarks: 'Submitted by course faculty. Awaiting departmental HOD endorsement.'
    };

    setAssessmentMarks(prev => [newMark, ...prev]);
  };

  const approveMarks = (id: string, approverName: string) => {
    setAssessmentMarks(prev => {
      const updated = prev.map(m => {
        if (m.id === id) {
          return {
            ...m,
            status: 'approved' as const,
            approvedBy: approverName,
            approvalDate: new Date().toISOString().slice(0, 10),
            remarks: 'Formally endorsed by Head of Department.'
          };
        }
        return m;
      });

      // Recalculate credit-weighted CGPA + improvement replacement for affected student
      const targetMark = prev.find(m => m.id === id);
      if (targetMark) {
        const transcript = computeStudentTranscript(targetMark.studentRollNo, updated, courses);
        if (transcript.semesters.length > 0) {
          setStudents(sList =>
            sList.map(s =>
              s.rollNo === targetMark.studentRollNo
                ? { ...s, cgpa: transcript.cumulativeCgpa, creditHoursCompleted: Math.max(s.creditHoursCompleted, transcript.totalCreditsEarned) }
                : s
            )
          );
        }
      }

      return updated;
    });
  };

  const rejectMarks = (id: string, remarks: string) => {
    setAssessmentMarks(prev => prev.map(m => m.id === id ? {
      ...m,
      status: 'rejected' as const,
      remarks: remarks || 'Returned for re-moderation by Head of Department.'
    } : m));
  };

  // Workflow 4: Fee vouchers (Finance generates -> Student views & pays -> Finance verifies)
  const generateFeeVoucher = (voucherData: Omit<FeeVoucher, 'id' | 'voucherNo' | 'status'>): FeeVoucher => {
    const nextSeq = Math.floor(1000 + Math.random() * 9000);
    const voucherNo = `UOP-VCH-2026-${nextSeq}`;
    const newVoucher: FeeVoucher = {
      ...voucherData,
      id: `vch_${Date.now()}`,
      voucherNo,
      status: 'unpaid'
    };

    setFeeVouchers(prev => [newVoucher, ...prev]);
    return newVoucher;
  };

  const recordFeePayment = (voucherId: string, details: { paymentMethod: FeeVoucher['paymentMethod']; transactionId: string }) => {
    setFeeVouchers(prev => prev.map(v => {
      if (v.id === voucherId) {
        return {
          ...v,
          status: 'paid',
          paidDate: new Date().toISOString().slice(0, 10),
          paymentMethod: details.paymentMethod,
          transactionId: details.transactionId
        };
      }
      return v;
    }));

    // Update student fee status
    const targetVoucher = feeVouchers.find(v => v.id === voucherId);
    if (targetVoucher) {
      setStudents(sList => sList.map(s => s.rollNo === targetVoucher.studentRollNo ? { ...s, feeStatus: 'paid' } : s));
    }
  };

  const verifyFeeVoucher = (voucherId: string) => {
    setFeeVouchers(prev => prev.map(v => v.id === voucherId ? {
      ...v,
      status: 'paid',
      paidDate: new Date().toISOString().slice(0, 10)
    } : v));
  };

  // Workflow 5: Student application (Student submits -> HOD / Admin reviews)
  const submitApplication = (appData: Omit<AcademicApplication, 'id' | 'applicationNo' | 'submissionDate' | 'status'>): AcademicApplication => {
    const nextSeq = 100 + applications.length + 1;
    const applicationNo = `UOP-APP-2026-${nextSeq}`;
    const newApp: AcademicApplication = {
      ...appData,
      id: `app_${Date.now()}`,
      applicationNo,
      submissionDate: new Date().toISOString().slice(0, 10),
      status: 'pending'
    };

    setApplications(prev => [newApp, ...prev]);
    return newApp;
  };

  const reviewApplication = (id: string, status: 'approved' | 'rejected', remarks: string, reviewerName: string) => {
    setApplications(prev => prev.map(a => a.id === id ? {
      ...a,
      status,
      remarks,
      reviewedBy: reviewerName,
      reviewDate: new Date().toISOString().slice(0, 10)
    } : a));
  };

  const createAnnouncement = (announcementData: Omit<Announcement, 'id' | 'date'>) => {
    const newAnnouncement: Announcement = {
      ...announcementData,
      id: `anc_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10)
    };
    setAnnouncements(prev => [newAnnouncement, ...prev]);
  };

  // Online Examination Workflow implementations
  const createOnlineExam = (
    examData: Omit<OnlineExam, 'id' | 'createdAt' | 'questions'> & { questions?: OnlineExamQuestion[] }
  ): OnlineExam => {
    const newExam: OnlineExam = {
      ...examData,
      id: `oex_${Date.now()}`,
      questions: examData.questions || [],
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setOnlineExams(prev => [newExam, ...prev]);
    return newExam;
  };

  const updateOnlineExam = (examId: string, updates: Partial<OnlineExam>) => {
    setOnlineExams(prev => prev.map(e => (e.id === examId ? { ...e, ...updates } : e)));
  };

  const deleteOnlineExam = (examId: string) => {
    setOnlineExams(prev => prev.filter(e => e.id !== examId));
  };

  const addQuestionToExam = (examId: string, questionData: Omit<OnlineExamQuestion, 'id'>) => {
    const newQ: OnlineExamQuestion = {
      ...questionData,
      id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    };
    setOnlineExams(prev =>
      prev.map(e => (e.id === examId ? { ...e, questions: [...e.questions, newQ] } : e))
    );
  };

  const bulkAddQuestionsToExam = (examId: string, questionsData: Omit<OnlineExamQuestion, 'id'>[]) => {
    const newQs: OnlineExamQuestion[] = questionsData.map((q, idx) => ({
      ...q,
      id: `q_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`
    }));
    setOnlineExams(prev =>
      prev.map(e => (e.id === examId ? { ...e, questions: [...e.questions, ...newQs] } : e))
    );
  };

  const deleteQuestionFromExam = (examId: string, questionId: string) => {
    setOnlineExams(prev =>
      prev.map(e =>
        e.id === examId ? { ...e, questions: e.questions.filter(q => q.id !== questionId) } : e
      )
    );
  };

  const submitOnlineExam = (payload: {
    examId: string;
    studentRollNo: string;
    studentName: string;
    fatherName?: string;
    program?: string;
    section?: string;
    answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
    submissionCodeUsed?: string;
    timeTakenSeconds: number;
  }): OnlineExamSubmission => {
    const exam = onlineExams.find(e => e.id === payload.examId);
    let score = 0;
    let totalMarks = 0;
    if (exam) {
      for (const q of exam.questions) {
        totalMarks += q.marks;
        if (payload.answers[q.id] === q.correctOption) {
          score += q.marks;
        }
      }
    }

    const newSub: OnlineExamSubmission = {
      id: `sub_${Date.now()}`,
      examId: payload.examId,
      studentRollNo: payload.studentRollNo,
      studentName: payload.studentName,
      fatherName: payload.fatherName,
      program: payload.program,
      section: payload.section,
      answers: payload.answers,
      score,
      totalMarks,
      submittedAt: new Date().toISOString(),
      submissionCodeUsed: payload.submissionCodeUsed,
      timeTakenSeconds: payload.timeTakenSeconds
    };

    // Replace existing attempt for same exam + rollNo if any, or append
    setOnlineExamSubmissions(prev => [
      newSub,
      ...prev.filter(
        s => !(s.examId === payload.examId && s.studentRollNo === payload.studentRollNo)
      )
    ]);
    return newSub;
  };

  // Department Clerk Course Improvement, Auto-Transcript & Exam Support implementations
  const addCourseEnrollmentRequest = (
    req: Omit<CourseEnrollmentRequest, 'id' | 'submittedDate'>
  ): CourseEnrollmentRequest => {
    const created: CourseEnrollmentRequest = {
      ...req,
      id: `cer_${Date.now()}`,
      submittedDate: new Date().toISOString().slice(0, 10)
    };
    setCourseEnrollmentRequests(prev => [created, ...prev]);
    return created;
  };

  const processCourseEnrollmentRequest = (
    id: string,
    status: 'Approved' | 'Rejected',
    processedBy: string,
    remarks?: string
  ) => {
    setCourseEnrollmentRequests(prev =>
      prev.map(r => (r.id === id ? { ...r, status, processedBy, remarks: remarks || r.remarks } : r))
    );
  };

  const upsertClerkMarkAndRecalculate = (payload: {
    studentRollNo: string;
    studentName: string;
    courseCode: string;
    courseTitle: string;
    semester: number;
    assignmentScore: number;
    quizScore: number;
    midtermScore: number;
    finalExamScore: number;
    submittedBy: string;
    attemptType: 'Regular' | 'Improvement' | 'Repeat' | 'Summer' | 'Deficiency';
  }): ComputedTranscript => {
    const totalScore =
      payload.assignmentScore + payload.quizScore + payload.midtermScore + payload.finalExamScore;
    const { letter, gpa } = calculateGrade(totalScore);
    const today = new Date().toISOString().slice(0, 10);

    const newMark: AssessmentMark = {
      id: `mrk_clk_${Date.now()}`,
      courseCode: payload.courseCode,
      courseTitle: payload.courseTitle,
      studentRollNo: payload.studentRollNo,
      studentName: payload.studentName,
      semester: payload.semester,
      assignmentScore: payload.assignmentScore,
      quizScore: payload.quizScore,
      midtermScore: payload.midtermScore,
      finalExamScore: payload.finalExamScore,
      totalScore,
      letterGrade: letter,
      gpaPoint: gpa,
      status: 'approved',
      submittedBy: payload.submittedBy,
      submissionDate: today,
      approvedBy: payload.submittedBy,
      approvalDate: today,
      isImprovement: payload.attemptType === 'Improvement' || payload.attemptType === 'Repeat',
      attemptType: payload.attemptType,
      remarks: `${payload.attemptType} course posted & auto-calculated by Department Clerk.`
    };

    const nextMarks = [newMark, ...assessmentMarks];
    setAssessmentMarks(nextMarks);

    const transcript = computeStudentTranscript(payload.studentRollNo, nextMarks, courses);
    setStudents(prev =>
      prev.map(s =>
        s.rollNo === payload.studentRollNo
          ? {
              ...s,
              cgpa: transcript.cumulativeCgpa || s.cgpa,
              creditHoursCompleted: Math.max(s.creditHoursCompleted, transcript.totalCreditsEarned)
            }
          : s
      )
    );
    return transcript;
  };

  const getComputedTranscript = (studentRollNo: string): ComputedTranscript => {
    return computeStudentTranscript(studentRollNo, assessmentMarks, courses);
  };

  const addExamScheduleSlot = (slot: Omit<ExamScheduleItem, 'id'>): ExamScheduleItem => {
    const newSlot: ExamScheduleItem = {
      ...slot,
      id: `exs_${Date.now()}`
    };
    setExamSchedule(prev => [...prev, newSlot]);
    return newSlot;
  };

  const submitPublicAdmissionApplication = (applicant: AdmissionApplicant) => {
    setAdmissionsApplicants(prev => [applicant, ...prev]);
  };

  const updateAdmissionApplicant = (id: string, updates: Partial<AdmissionApplicant>) => {
    setAdmissionsApplicants(prev => prev.map(a => (a.id === id ? { ...a, ...updates } : a)));
  };

  const refreshAdmissionsApplicants = async () => {
    try {
      const res = await fetch('/api/portal-data', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data?.seeded && Array.isArray(data.collections?.admissionsApplicants)) {
          skipNextSyncRef.current = true;
          setAdmissionsApplicants(data.collections.admissionsApplicants);
        }
      }
    } catch {
      // ignore offline
    }
  };

  const resetToDefaultData = () => {
    skipNextSyncRef.current = true;
    setFaculties(initialFaculties);
    setDepartments(initialDepartments);
    setPrograms(initialPrograms);
    setCourses(initialCourses);
    setStudents(initialStudents);
    setFaculty(initialFaculty);
    setAttendanceRecords(initialAttendanceRecords);
    setAssessmentMarks(initialAssessmentMarks);
    setFeeVouchers(initialFeeVouchers);
    setApplications(initialApplications);
    setAnnouncements(initialAnnouncements);
    setOnlineExams(initialOnlineExams);
    setOnlineExamSubmissions(initialOnlineExamSubmissions);
    setCourseEnrollmentRequests(initialCourseEnrollmentRequests);
    setExamSchedule(initialExamSchedule);
    setAdmissionsApplicants(initialApplicants);
    Object.keys(localStorage)
      .filter(k => k.startsWith(STORAGE_KEY))
      .forEach(k => localStorage.removeItem(k));
    fetch('/api/portal-data/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        collections: {
          faculties: initialFaculties,
          departments: initialDepartments,
          programs: initialPrograms,
          courses: initialCourses,
          students: initialStudents,
          faculty: initialFaculty,
          attendanceRecords: initialAttendanceRecords,
          assessmentMarks: initialAssessmentMarks,
          feeVouchers: initialFeeVouchers,
          applications: initialApplications,
          announcements: initialAnnouncements,
          timetable: initialTimetable,
          assignments: initialAssignments,
          onlineExams: initialOnlineExams,
          onlineExamSubmissions: initialOnlineExamSubmissions,
          courseEnrollmentRequests: initialCourseEnrollmentRequests,
          examSchedule: initialExamSchedule,
          admissionsApplicants: initialApplicants
        }
      })
    }).catch(() => {});
  };

  return (
    <UniversityDataContext.Provider value={{
      faculties,
      departments,
      programs,
      courses,
      students,
      faculty,
      attendanceRecords,
      assessmentMarks,
      feeVouchers,
      applications,
      announcements,
      timetable,
      assignments,
      examSchedule,
      onlineExams,
      onlineExamSubmissions,
      courseEnrollmentRequests,
      admissionsApplicants,
      addFacultySchool,
      updateFacultySchool,
      addDepartment,
      addProgram,
      addStudent,
      updateStudent,
      deleteStudent,
      addFaculty,
      updateFaculty,
      addCourse,
      updateCourse,
      markAttendance,
      bulkMarkAttendance,
      submitMarks,
      approveMarks,
      rejectMarks,
      generateFeeVoucher,
      recordFeePayment,
      verifyFeeVoucher,
      submitApplication,
      reviewApplication,
      createAnnouncement,
      createOnlineExam,
      updateOnlineExam,
      deleteOnlineExam,
      addQuestionToExam,
      bulkAddQuestionsToExam,
      deleteQuestionFromExam,
      submitOnlineExam,
      addCourseEnrollmentRequest,
      processCourseEnrollmentRequest,
      upsertClerkMarkAndRecalculate,
      getComputedTranscript,
      addExamScheduleSlot,
      submitPublicAdmissionApplication,
      updateAdmissionApplicant,
      refreshAdmissionsApplicants,
      resetToDefaultData
    }}>
      {children}
    </UniversityDataContext.Provider>
  );
};

export const useUniversityData = () => {
  const context = useContext(UniversityDataContext);
  if (!context) {
    throw new Error('useUniversityData must be used within a UniversityDataProvider');
  }
  return context;
};
