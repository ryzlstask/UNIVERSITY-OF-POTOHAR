import { AssessmentMark, Course, CourseEnrollmentRequest } from '../types';

export interface TranscriptCourseRow extends AssessmentMark {
  creditHours: number;
  qualityPoints: number;
  isReplacedByImprovement: boolean;
  effectiveAttempt: boolean;
}

export interface TranscriptSemesterGroup {
  semester: number;
  courses: TranscriptCourseRow[];
  semesterCredits: number;
  semesterQualityPoints: number;
  sgpa: number;
}

export interface ComputedTranscript {
  studentRollNo: string;
  semesters: TranscriptSemesterGroup[];
  totalCreditsEarned: number;
  totalCreditsAttempted: number;
  totalQualityPoints: number;
  cumulativeCgpa: number;
  replacedCount: number;
  standing: "Dean's Honor Roll" | 'Good Academic Standing' | 'Academic Warning' | 'Probation';
}

/**
 * Automatically calculates a student's complete HEC-standard Transcript, SGPA, CGPA,
 * Quality Points, and applies Improvement / Repeat grade replacement rules.
 */
export function computeStudentTranscript(
  studentRollNo: string,
  allMarks: AssessmentMark[],
  courses: Course[]
): ComputedTranscript {
  const approvedMarks = allMarks.filter(
    m => m.studentRollNo === studentRollNo && m.status === 'approved'
  );

  // Determine highest GPA point per courseCode (Improvement / Repeat replacement rule)
  const bestByCourse = new Map<string, { gpaPoint: number; id: string }>();
  for (const m of approvedMarks) {
    const existing = bestByCourse.get(m.courseCode);
    if (!existing || m.gpaPoint > existing.gpaPoint || (m.gpaPoint === existing.gpaPoint && m.id > existing.id)) {
      bestByCourse.set(m.courseCode, { gpaPoint: m.gpaPoint, id: m.id });
    }
  }

  let replacedCount = 0;
  const rows: TranscriptCourseRow[] = approvedMarks.map(m => {
    const courseMatch = courses.find(c => c.code === m.courseCode);
    const creditHours = courseMatch?.creditHours || 3;
    const best = bestByCourse.get(m.courseCode);
    const isBest = best?.id === m.id;
    const isReplaced = !isBest;
    if (isReplaced) replacedCount += 1;

    return {
      ...m,
      creditHours,
      qualityPoints: Math.round(creditHours * m.gpaPoint * 100) / 100,
      isReplacedByImprovement: isReplaced,
      effectiveAttempt: isBest
    };
  });

  // Group by semester
  const semesterNums = Array.from(new Set(rows.map(r => r.semester))).sort((a, b) => a - b);
  const semesters: TranscriptSemesterGroup[] = semesterNums.map(sem => {
    const semRows = rows.filter(r => r.semester === sem);
    const activeSemRows = semRows.filter(r => r.effectiveAttempt);
    const semesterCredits = activeSemRows.reduce((sum, r) => sum + r.creditHours, 0);
    const semesterQualityPoints =
      Math.round(activeSemRows.reduce((sum, r) => sum + r.qualityPoints, 0) * 100) / 100;
    const sgpa =
      semesterCredits > 0 ? Math.round((semesterQualityPoints / semesterCredits) * 100) / 100 : 0;

    return {
      semester: sem,
      courses: semRows,
      semesterCredits,
      semesterQualityPoints,
      sgpa
    };
  });

  const effectiveRows = rows.filter(r => r.effectiveAttempt);
  const totalCreditsAttempted = rows.reduce((sum, r) => sum + r.creditHours, 0);
  const totalCreditsEarned = effectiveRows
    .filter(r => r.gpaPoint > 0)
    .reduce((sum, r) => sum + r.creditHours, 0);
  const totalEffectiveCredits = effectiveRows.reduce((sum, r) => sum + r.creditHours, 0);
  const totalQualityPoints =
    Math.round(effectiveRows.reduce((sum, r) => sum + r.qualityPoints, 0) * 100) / 100;

  const cumulativeCgpa =
    totalEffectiveCredits > 0
      ? Math.round((totalQualityPoints / totalEffectiveCredits) * 100) / 100
      : 0;

  let standing: ComputedTranscript['standing'] = 'Good Academic Standing';
  if (cumulativeCgpa >= 3.7) standing = "Dean's Honor Roll";
  else if (cumulativeCgpa < 2.0 && totalEffectiveCredits > 0) standing = 'Probation';
  else if (cumulativeCgpa < 2.3 && totalEffectiveCredits > 0) standing = 'Academic Warning';

  return {
    studentRollNo,
    semesters,
    totalCreditsEarned,
    totalCreditsAttempted,
    totalQualityPoints,
    cumulativeCgpa,
    replacedCount,
    standing
  };
}

export const initialCourseEnrollmentRequests: CourseEnrollmentRequest[] = [
  {
    id: 'cer_01',
    studentRollNo: 'S24-0151',
    studentName: 'Talha Khan',
    department: 'Computer Science',
    courseCode: 'MTH-102',
    courseTitle: 'Linear Algebra & Calculus',
    creditHours: 3,
    semester: 6,
    enrollmentType: 'Improvement',
    reason: 'Improving Grade C+ (2.33 GPA) to strengthen CGPA above 3.80 before Final Year Project.',
    status: 'Pending Clerk Approval',
    submittedDate: '2026-11-22'
  },
  {
    id: 'cer_02',
    studentRollNo: 'UOP-STU-2026-002',
    studentName: 'Ayesha Siddiqui',
    department: 'Computer Science',
    courseCode: 'CS-201',
    courseTitle: 'Data Structures & Algorithms',
    creditHours: 4,
    semester: 6,
    enrollmentType: 'Improvement',
    reason: 'Grade Improvement attempt as per UOP Undergraduate Semester Rules.',
    status: 'Approved',
    submittedDate: '2026-11-18',
    processedBy: 'Bilal Ahmed (CS Dept Clerk)',
    remarks: 'Approved and scheduled with Regular Section A.'
  },
  {
    id: 'cer_03',
    studentRollNo: 'UOP-STU-2026-003',
    studentName: 'Usman Farooq',
    department: 'Software Engineering',
    courseCode: 'CS-101',
    courseTitle: 'Programming Fundamentals',
    creditHours: 4,
    semester: 4,
    enrollmentType: 'Repeat',
    reason: 'Repeat failed core course from Semester 1.',
    status: 'Pending Clerk Approval',
    submittedDate: '2026-11-23'
  }
];
