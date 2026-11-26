export type Role = 'student' | 'faculty' | 'administration' | 'finance' | 'hod' | 'clerk' | 'dean' | 'superadmin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  identifier: string; // e.g. UOP-STU-2026-001
  department?: string;
  avatar?: string;
  status: 'active' | 'disabled';
  phone?: string;
  created_at?: string;
  last_login?: string;
}

export interface Student {
  id: string;
  rollNo: string; // e.g. UOP-STU-2026-001
  name: string;
  email: string;
  phone: string;
  cnic: string;
  department: string;
  program: string;
  session: string;
  currentSemester: number;
  cgpa: number;
  creditHoursCompleted: number;
  attendancePercentage: number;
  feeStatus: 'paid' | 'unpaid' | 'partial' | 'defaulter';
  advisor: string;
  guardianName: string;
  address: string;
  status: 'active' | 'graduated' | 'frozen' | 'suspended';
  enrollmentDate: string;
}

export interface FacultyMember {
  id: string;
  employeeId: string; // e.g. UOP-FAC-001
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Lecturer' | 'Visiting Faculty';
  qualification: string;
  specialization: string;
  coursesAssigned: string[]; // course codes
  status: 'active' | 'on_leave' | 'resigned';
  joiningDate: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  headName: string;
  facultyCount: number;
  studentCount: number;
  established: string;
  description: string;
}

export interface DegreeProgram {
  id: string;
  code: string;
  name: string;
  department: string;
  degreeType: 'Undergraduate' | 'Postgraduate' | 'Doctorate';
  durationYears: number;
  totalCredits: number;
  semesters: number;
  activeStudents: number;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  department: string;
  creditHours: number;
  semester: number;
  instructorId: string;
  instructorName: string;
  classroom: string;
  schedule: string;
  enrolledStudents: number;
  maxCapacity: number;
  syllabusOverview: string;
}

export interface AttendanceRecord {
  id: string;
  courseCode: string;
  courseTitle: string;
  studentRollNo: string;
  studentName: string;
  date: string;
  status: 'present' | 'absent' | 'leave';
  markedBy: string;
}

export interface AssessmentMark {
  id: string;
  courseCode: string;
  courseTitle: string;
  studentRollNo: string;
  studentName: string;
  semester: number;
  assignmentScore: number; // Max 20
  quizScore: number;       // Max 10
  midtermScore: number;    // Max 30
  finalExamScore: number;  // Max 40
  totalScore: number;      // Max 100
  letterGrade: string;     // A, B+, B, C, F
  gpaPoint: number;        // 4.0, 3.5, etc.
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  submittedBy: string;
  submissionDate: string;
  approvedBy?: string;
  approvalDate?: string;
  remarks?: string;
  isImprovement?: boolean;
  attemptType?: 'Regular' | 'Improvement' | 'Repeat' | 'Summer' | 'Deficiency';
}

export interface CourseEnrollmentRequest {
  id: string;
  studentRollNo: string;
  studentName: string;
  department: string;
  courseCode: string;
  courseTitle: string;
  creditHours: number;
  semester: number;
  enrollmentType: 'Regular' | 'Improvement' | 'Repeat' | 'Summer' | 'Deficiency';
  reason: string;
  status: 'Pending Clerk Approval' | 'Approved' | 'Rejected';
  submittedDate: string;
  processedBy?: string;
  remarks?: string;
}

export interface FeeVoucher {
  id: string;
  voucherNo: string;
  studentRollNo: string;
  studentName: string;
  program: string;
  semester: number;
  academicYear: string;
  issueDate: string;
  dueDate: string;
  tuitionFee: number;
  examFee: number;
  libraryFee: number;
  sportsFee: number;
  lateFine: number;
  totalAmount: number;
  status: 'unpaid' | 'paid' | 'overdue' | 'pending_verification';
  paidDate?: string;
  paymentMethod?: 'HBL 1Link' | 'Online Banking' | 'University Bank Counter' | 'Challan';
  transactionId?: string;
}

export interface AcademicApplication {
  id: string;
  applicationNo: string;
  studentRollNo: string;
  studentName: string;
  department: string;
  program: string;
  type: 'Medical Leave' | 'Semester Freeze' | 'Official Transcript' | 'Course Withdrawal' | 'Degree Clearance' | 'Hostel Requisition' | 'Fee Installment';
  subject: string;
  reason: string;
  submissionDate: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  remarks?: string;
  reviewedBy?: string;
  reviewDate?: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: 'Academic' | 'Exams' | 'Events' | 'Finance' | 'Administrative' | 'Emergency';
  content: string;
  date: string;
  author: string;
  audience: 'all' | 'students' | 'faculty' | 'hod';
  priority: 'normal' | 'important' | 'urgent';
  attachmentName?: string;
}

export interface TimetableSlot {
  id: string;
  courseCode: string;
  courseTitle: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  time: string;
  room: string;
  facultyName: string;
  section: string;
}

export interface Assignment {
  id: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string;
  totalMarks: number;
  dueDate: string;
  submittedCount: number;
  totalStudents: number;
  status: 'active' | 'grading' | 'completed';
}

export interface ExamScheduleItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  examType: 'Midterm Spring 2026' | 'Final Spring 2026';
  date: string;
  time: string;
  hall: string;
  seatRange: string;
  invigilator: string;
}

export interface SystemAuditLog {
  id: number;
  user_id: string;
  user_email: string;
  action: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface OnlineExamQuestion {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  marks: number;
}

export interface OnlineExam {
  id: string;
  courseCode: string;
  courseName: string;
  teacherName: string;
  testTitle: string;
  startDateTime: string;
  endDateTime: string;
  durationMinutes: number;
  submissionCode?: string;
  isPublished: boolean;
  questions: OnlineExamQuestion[];
  createdAt: string;
}

export interface OnlineExamSubmission {
  id: string;
  examId: string;
  studentRollNo: string;
  studentName: string;
  fatherName?: string;
  program?: string;
  section?: string;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  score: number;
  totalMarks: number;
  submittedAt: string;
  submissionCodeUsed?: string;
  timeTakenSeconds: number;
}
