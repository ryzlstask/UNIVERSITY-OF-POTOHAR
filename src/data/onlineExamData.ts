import { OnlineExam, OnlineExamSubmission } from '../types';

// Helper to create dynamic timestamps relative to current moment so demo live exams are immediately takeable
const hoursFromNow = (offsetHours: number): string => {
  const d = new Date(Date.now() + offsetHours * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const initialOnlineExams: OnlineExam[] = [
  {
    id: 'oex_web_mid_01',
    courseCode: 'SE-305',
    courseName: 'Web Engineering',
    teacherName: 'Fahad Qureshi',
    testTitle: 'Mid Term Examination',
    startDateTime: '2026-04-13T09:45',
    endDateTime: '2026-04-13T10:15',
    durationMinutes: 30,
    submissionCode: '',
    isPublished: true,
    createdAt: '2026-04-10',
    questions: Array.from({ length: 25 }, (_, i) => ({
      id: `q_web_${i + 1}`,
      questionText: `Web Engineering Assessment Item #${i + 1}: Which HTTP method is idempotent and primarily used to update/replace a REST resource?`,
      optionA: 'POST',
      optionB: 'PUT',
      optionC: 'CONNECT',
      optionD: 'TRACE',
      correctOption: 'B',
      marks: 1
    }))
  },
  {
    id: 'oex_se_live_02',
    courseCode: 'SE-302',
    courseName: 'Software Requirement Engineering',
    teacherName: 'Sonia Rafaqat',
    testTitle: 'Mid Term Examination (Live)',
    startDateTime: hoursFromNow(-1),
    endDateTime: hoursFromNow(5),
    durationMinutes: 60,
    submissionCode: '',
    isPublished: true,
    createdAt: '2026-11-24',
    questions: [
      {
        id: 'q_se_1',
        questionText: 'Software Engineering is primarily concerned with:',
        optionA: 'Writing code only',
        optionB: 'Managing software projects',
        optionC: 'Systematic development of software',
        optionD: 'All of the above',
        correctOption: 'C',
        marks: 1
      },
      {
        id: 'q_se_2',
        questionText: 'Which of the following is a characteristic of good software?',
        optionA: 'Maintainability',
        optionB: 'Reliability',
        optionC: 'Efficiency',
        optionD: 'All of the above',
        correctOption: 'D',
        marks: 1
      },
      {
        id: 'q_se_3',
        questionText: 'Which process model follows a sequential approach?',
        optionA: 'Spiral model',
        optionB: 'Waterfall model',
        optionC: 'Agile model',
        optionD: 'None of the above',
        correctOption: 'B',
        marks: 1
      },
      {
        id: 'q_se_4',
        questionText: 'Which phase comes first in the SDLC?',
        optionA: 'Design',
        optionB: 'Testing',
        optionC: 'Requirement analysis',
        optionD: 'None of the above',
        correctOption: 'C',
        marks: 1
      },
      {
        id: 'q_se_5',
        questionText: 'Software design focuses on:',
        optionA: 'Data design',
        optionB: 'Architectural design',
        optionC: 'Interface design',
        optionD: 'All of the above',
        correctOption: 'D',
        marks: 1
      }
    ]
  },
  {
    id: 'oex_ai_live_03',
    courseCode: 'CS-401',
    courseName: 'Artificial Intelligence',
    teacherName: 'Saif Ullah Khan',
    testTitle: 'Quiz 1 (Live)',
    startDateTime: hoursFromNow(-1),
    endDateTime: hoursFromNow(6),
    durationMinutes: 20,
    submissionCode: '123456',
    isPublished: true,
    createdAt: '2026-11-24',
    questions: [
      {
        id: 'q_ai_1',
        questionText: 'Which search algorithm guarantees an optimal path when using an admissible heuristic?',
        optionA: 'Depth-First Search',
        optionB: 'A* Search',
        optionC: 'Hill Climbing',
        optionD: 'Random Walk',
        correctOption: 'B',
        marks: 2
      },
      {
        id: 'q_ai_2',
        questionText: 'In game-playing trees, Alpha-Beta pruning primarily optimizes which algorithm?',
        optionA: 'Minimax',
        optionB: 'Dijkstra',
        optionC: 'K-Means',
        optionD: 'Naive Bayes',
        correctOption: 'A',
        marks: 2
      },
      {
        id: 'q_ai_3',
        questionText: 'Which activation function outputs values strictly between 0 and 1?',
        optionA: 'ReLU',
        optionB: 'Sigmoid',
        optionC: 'Tanh',
        optionD: 'Leaky ReLU',
        correctOption: 'B',
        marks: 2
      },
      {
        id: 'q_ai_4',
        questionText: 'A Markov Decision Process (MDP) is defined by states, actions, transition probabilities, and:',
        optionA: 'CSS selectors',
        optionB: 'Reward function',
        optionC: 'DNS records',
        optionD: 'Syntax trees',
        correctOption: 'B',
        marks: 2
      }
    ]
  },
  {
    id: 'oex_dsa_closed_04',
    courseCode: 'CS-201',
    courseName: 'Data Structure & Algorithm',
    teacherName: 'Aisha Farid',
    testTitle: 'Quiz',
    startDateTime: '2026-04-09T11:30',
    endDateTime: '2026-04-09T11:50',
    durationMinutes: 20,
    isPublished: true,
    createdAt: '2026-04-08',
    questions: [
      {
        id: 'q_dsa_1',
        questionText: 'What is the average time complexity of Binary Search on a sorted array?',
        optionA: 'O(n)',
        optionB: 'O(log n)',
        optionC: 'O(n^2)',
        optionD: 'O(1)',
        correctOption: 'B',
        marks: 1
      }
    ]
  },
  {
    id: 'oex_daa_closed_05',
    courseCode: 'CS-303',
    courseName: 'Design & Analysis of Algorithms',
    teacherName: 'Sawaira Bibi',
    testTitle: 'Quiz',
    startDateTime: '2026-04-09T10:40',
    endDateTime: '2026-04-09T10:50',
    durationMinutes: 10,
    isPublished: true,
    createdAt: '2026-04-08',
    questions: [
      {
        id: 'q_daa_1',
        questionText: 'Which algorithmic paradigm does Merge Sort use?',
        optionA: 'Greedy',
        optionB: 'Divide and Conquer',
        optionC: 'Dynamic Programming',
        optionD: 'Backtracking',
        correctOption: 'B',
        marks: 1
      }
    ]
  },
  {
    id: 'oex_coal_closed_06',
    courseCode: 'CS-204',
    courseName: 'Computer Organization & Assembly Language',
    teacherName: 'Muhammad Shoaib Khan',
    testTitle: 'Quiz',
    startDateTime: '2026-04-09T09:15',
    endDateTime: '2026-04-09T09:25',
    durationMinutes: 10,
    isPublished: true,
    createdAt: '2026-04-08',
    questions: [
      {
        id: 'q_coal_1',
        questionText: 'Which x86 register acts as the instruction pointer in 32-bit mode?',
        optionA: 'EAX',
        optionB: 'ESP',
        optionC: 'EIP',
        optionD: 'ECX',
        correctOption: 'C',
        marks: 1
      }
    ]
  }
];

// Seeded submission for S24-0151 matching copy.html ("Marks: 17/25")
const seededAnswersWeb: Record<string, 'A' | 'B' | 'C' | 'D'> = {};
for (let i = 1; i <= 25; i++) {
  seededAnswersWeb[`q_web_${i}`] = i <= 17 ? 'B' : 'A';
}

export const initialOnlineExamSubmissions: OnlineExamSubmission[] = [
  {
    id: 'sub_web_s24_0151',
    examId: 'oex_web_mid_01',
    studentRollNo: 'S24-0151',
    studentName: 'Talha khan',
    fatherName: 'Umara khan',
    program: 'Bachelor of Science in Software Engineering',
    section: 'A',
    answers: seededAnswersWeb,
    score: 17,
    totalMarks: 25,
    submittedAt: '2026-04-13T10:12:00',
    submissionCodeUsed: '482910',
    timeTakenSeconds: 1580
  },
  {
    id: 'sub_web_s24_0152',
    examId: 'oex_web_mid_01',
    studentRollNo: 'UOP-STU-2026-002',
    studentName: 'Ayesha Siddiqui',
    fatherName: 'Tariq Siddiqui',
    program: 'BS Computer Science',
    section: 'A',
    answers: { ...seededAnswersWeb, q_web_18: 'B', q_web_19: 'B', q_web_20: 'B', q_web_21: 'B' },
    score: 21,
    totalMarks: 25,
    submittedAt: '2026-04-13T10:14:00',
    submissionCodeUsed: '482910',
    timeTakenSeconds: 1640
  }
];
