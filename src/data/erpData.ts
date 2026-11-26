// Enterprise ERP Seed Data for University of Potohar (UOP) — 15-Domain Architecture

export interface FacultySchool {
  id: string;
  code: string;
  name: string;
  deanName: string;
  established: string;
  departmentsCount: number;
  studentsCount: number;
  campus: string;
  programs?: string[];
  itManagerAssigned?: string;
  focalEmail?: string;
  lastSynced?: string;
  description?: string;
}

export interface AdmissionApplicant {
  id: string;
  trackingId: string;
  name: string;
  cnic: string;
  program: string;
  programCategory: string;
  department: string;
  email?: string;
  phone?: string;
  dob?: string;
  passportNo?: string;
  nationality?: string;
  guardianName?: string;
  guardianPhone?: string;
  qualification?: string;
  sscSchool?: string;
  sscTotal?: number;
  sscObtained?: number;
  sscYear?: string;
  hsscCollege?: string;
  hsscTotal?: number;
  hsscObtained?: number;
  hsscYear?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  documents?: string[];
  source?: string;
  matricPct: number;
  interPct: number;
  entryTestScore: number;
  aggregateMerit: number;
  quota: 'Open Merit' | 'Potohar Regional' | 'Sports' | 'Self-Finance';
  status: 'Applied' | 'Documents Verified' | 'Shortlisted' | 'Merit Selected' | 'Onboarded' | 'Rejected';
  appliedDate: string;
  meritListNo?: string;
}

export const ADMISSION_PROGRAM_CATALOG: { program: string; category: string; department: string; code: string }[] = [
  { program: 'BS Computer Science & IT', category: 'Computing & Information Technology', department: 'Computer Science', code: 'BS-CS' },
  { program: 'BS Data Science (BSDS)', category: 'Computing & Information Technology', department: 'Computer Science', code: 'BS-DS' },
  { program: 'BS Cyber Security', category: 'Computing & Information Technology', department: 'Information Technology', code: 'BS-CY' },
  { program: 'BS Information Technology (BS-IT)', category: 'Computing & Information Technology', department: 'Information Technology', code: 'BS-IT' },
  { program: 'BS Software Engineering (BS-SE)', category: 'Computing & Information Technology', department: 'Software Engineering', code: 'BS-SE' },
  { program: 'BS Nursing', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-NUR' },
  { program: 'BS Healthcare Informatics & Digital Health (BS-HIDH)', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-HIDH' },
  { program: 'BS Medical Laboratory Technology (BS-MLT)', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-MLT' },
  { program: 'BS Optometry & Orthoptics (BS-OO)', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-OO' },
  { program: 'BS Radiography & Imaging Technology (BS-RIT)', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-RIT' },
  { program: 'BS Anesthesia Technology (BS-AT)', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-AT' },
  { program: 'BS Human Nutrition & Dietetics (BS-HND)', category: 'Allied Health & Clinical Sciences', department: 'Allied Health Sciences & Biotechnology', code: 'BS-HND' },
  { program: 'BBA (Bachelor of Business Administration)', category: 'Business & Management Sciences', department: 'Business Management', code: 'BBA' },
  { program: 'BS Accounting & Finance', category: 'Business & Management Sciences', department: 'Business Management', code: 'BS-AF' },
  { program: 'BS Economics', category: 'Business & Management Sciences', department: 'Business Management', code: 'BS-ECO' },
  { program: 'BS Marketing', category: 'Business & Management Sciences', department: 'Business Management', code: 'BS-MKT' },
  { program: 'LLB (Bachelor of Laws)', category: 'Law & Legal Studies', department: 'School of Law', code: 'LL.B.' },
  { program: 'BS Mathematics', category: 'Basic & Mathematical Sciences', department: 'Basic Sciences (Mathematics)', code: 'BS-MATH' },
  { program: 'BS Islamic Studies', category: 'Arts, Humanities & Social Sciences', department: 'Arts & Humanities (Islamic Studies)', code: 'BS-IS' },
  { program: 'BS Education', category: 'Arts, Humanities & Social Sciences', department: 'Arts & Humanities (Islamic Studies)', code: 'BS-EDU' },
  { program: 'BS English', category: 'Arts, Humanities & Social Sciences', department: 'Arts & Humanities (Islamic Studies)', code: 'BS-ENG' },
  { program: 'BS Urdu', category: 'Arts, Humanities & Social Sciences', department: 'Arts & Humanities (Islamic Studies)', code: 'BS-URD' },
  { program: 'BS Potohari History, Language and Culture', category: 'Arts, Humanities & Social Sciences', department: 'Arts & Humanities (Islamic Studies)', code: 'BS-PHLC' }
];

export function resolveDepartmentForProgram(programName: string): { department: string; category: string; code: string } {
  const clean = (programName || '').toLowerCase();
  const exact = ADMISSION_PROGRAM_CATALOG.find(item => item.program.toLowerCase() === clean);
  if (exact) return { department: exact.department, category: exact.category, code: exact.code };

  if (clean.includes('software')) return { department: 'Software Engineering', category: 'Computing & Information Technology', code: 'BS-SE' };
  if (clean.includes('cyber') || clean.includes('information technology') || clean.includes('bs-it')) return { department: 'Information Technology', category: 'Computing & Information Technology', code: 'BS-IT' };
  if (clean.includes('computer') || clean.includes('data science') || clean.includes('artificial')) return { department: 'Computer Science', category: 'Computing & Information Technology', code: 'BS-CS' };
  if (clean.includes('llb') || clean.includes('ll.b') || clean.includes('law')) return { department: 'School of Law', category: 'Law & Legal Studies', code: 'LL.B.' };
  if (clean.includes('nursing') || clean.includes('mlt') || clean.includes('health') || clean.includes('optometry') || clean.includes('radiography') || clean.includes('anesthesia') || clean.includes('nutrition')) {
    return { department: 'Allied Health Sciences & Biotechnology', category: 'Allied Health & Clinical Sciences', code: 'BS-AHS' };
  }
  if (clean.includes('bba') || clean.includes('accounting') || clean.includes('economics') || clean.includes('marketing') || clean.includes('business')) {
    return { department: 'Business Management', category: 'Business & Management Sciences', code: 'BBA' };
  }
  if (clean.includes('math')) return { department: 'Basic Sciences (Mathematics)', category: 'Basic & Mathematical Sciences', code: 'BS-MATH' };
  return { department: 'Arts & Humanities (Islamic Studies)', category: 'Arts, Humanities & Social Sciences', code: 'BS-IS' };
}

export interface JournalEntry {
  id: string;
  voucherNo: string;
  date: string;
  accountCode: string;
  accountName: string;
  costCenter: string;
  description: string;
  debit: number;
  credit: number;
  status: 'Posted' | 'Pending Approval' | 'Adjusted';
  postedBy: string;
}

export interface ChartAccount {
  code: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  balance: number;
  normalBalance: 'Debit' | 'Credit';
}

export interface BudgetItem {
  id: string;
  costCenter: string;
  fiscalYear: string;
  allocatedAmount: number;
  utilizedAmount: number;
  encumberedAmount: number;
  category: 'Operating' | 'Capital' | 'Research Grant' | 'Scholarship Fund';
}

export interface FixedAsset {
  id: string;
  assetTag: string;
  name: string;
  category: 'Land & Building' | 'IT & Labs' | 'Vehicles' | 'Furniture' | 'Lab Equipment';
  location: string;
  purchaseDate: string;
  costPKR: number;
  depreciationRate: number;
  netBookValuePKR: number;
  condition: 'Excellent' | 'Good' | 'Maintenance Required';
}

export interface HostelRoom {
  id: string;
  hostelName: 'Jinnah Boys Hostel' | 'Fatima Jinnah Girls Hostel' | 'Potohar Executive Block';
  roomNo: string;
  floor: string;
  capacity: number;
  occupied: number;
  monthlyFeePKR: number;
  warden: string;
  status: 'Available' | 'Full' | 'Maintenance';
}

export interface ResearchPublication {
  id: string;
  title: string;
  authors: string;
  department: string;
  journalName: string;
  hecCategory: 'W' | 'X' | 'Y' | 'Conference';
  impactFactor: number;
  year: number;
  doi: string;
  status: 'Published' | 'Accepted' | 'Under Review';
}

export interface ResearchGrant {
  id: string;
  grantCode: string;
  title: string;
  piName: string;
  fundingAgency: 'HEC NRPU' | 'PSF' | 'IGNITE' | 'UOP Endowment' | 'Industry Partner';
  totalAmountPKR: number;
  releasedPKR: number;
  utilizedPKR: number;
  duration: string;
  status: 'Active' | 'Completed' | 'Proposal';
}

export interface LibraryBook {
  id: string;
  isbn: string;
  callNo: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  shelf: string;
}

export interface HelpdeskTicket {
  id: string;
  ticketNo: string;
  subject: string;
  category: 'IT & LMS' | 'Examination' | 'Finance & Fee' | 'Hostel & Transport' | 'General Admin';
  submittedBy: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  createdDate: string;
  assignedTo: string;
}

export interface DegreeVerificationRecord {
  id: string;
  degreeSerialNo: string;
  rollNo: string;
  studentName: string;
  fatherName: string;
  program: string;
  cgpa: number;
  graduationDate: string;
  convocationBatch: string;
  clearanceStatus: {
    academic: boolean;
    finance: boolean;
    library: boolean;
    hostel: boolean;
    lab: boolean;
  };
  verifiedHash: string;
}

export const initialFaculties: FacultySchool[] = [
  {
    id: 'fac_sch_csit',
    code: 'FCS&IT',
    name: 'Faculty of Computer Sciences and Information Technology',
    deanName: 'Dr. Ahmed Hassan',
    established: '2025',
    departmentsCount: 3,
    studentsCount: 1120,
    campus: 'Tariq Sharif Smart City, Rawalpindi',
    programs: ['BS Computer Science (BS-CS)', 'BS Information Technology (BS-IT)', 'BS Software Engineering (BS-SE)'],
    itManagerAssigned: 'Engr. Bilal Ahmed (IT Lead)',
    focalEmail: 'cs.dept@uop.edu.pk',
    lastSynced: '2026-11-25 09:30 AM',
    description: 'Delivers industry-aligned education in computing and emerging digital technologies through hands-on labs.'
  },
  {
    id: 'fac_sch_ahsb',
    code: 'FAHS&B',
    name: 'Faculty of Allied Health Sciences and Biotechnology',
    deanName: 'Prof. Dr. Naila Kausar',
    established: '2025',
    departmentsCount: 6,
    studentsCount: 890,
    campus: 'Tariq Sharif Smart City, Rawalpindi',
    programs: [
      'BS Healthcare Informatics & Digital Health',
      'BS Medical Laboratory Technology (BS-MLT)',
      'BS Optometry & Orthoptics',
      'BS Radiography & Imaging Technology (BS-RIT)',
      'BS Anesthesia Technology (BS-AT)',
      'BS Human Nutrition & Dietetics'
    ],
    itManagerAssigned: 'Ms. Hina Rauf (Health IT Coordinator)',
    focalEmail: 'admissions@uop.edu.pk',
    lastSynced: '2026-11-25 09:15 AM',
    description: 'Combines clinical training with scientific innovation in diagnostics, healthcare delivery, and applied biosciences.'
  },
  {
    id: 'fac_sch_bm',
    code: 'FBM',
    name: 'Faculty of Business Management',
    deanName: 'Dr. Shahida Parveen',
    established: '2025',
    departmentsCount: 2,
    studentsCount: 540,
    campus: 'Tariq Sharif Smart City, Rawalpindi',
    programs: ['Bachelor of Business Administration (BBA)'],
    itManagerAssigned: 'Mr. Kamran Ali (ERP Officer)',
    focalEmail: 'admissions@uop.edu.pk',
    lastSynced: '2026-11-25 09:05 AM',
    description: 'Practical, industry-focused education in leadership, finance, accounting, marketing, and entrepreneurship.'
  },
  {
    id: 'fac_sch_law',
    code: 'SOL',
    name: 'School of Law',
    deanName: 'Justice (R) Tariq Mehmood',
    established: '2025',
    departmentsCount: 1,
    studentsCount: 310,
    campus: 'Tariq Sharif Smart City (Moot Court Wing)',
    programs: ['LL.B. (Bachelor of Laws) / BA LLB'],
    itManagerAssigned: 'Mr. Salman Qureshi (Legal Portal Admin)',
    focalEmail: 'admissions@uop.edu.pk',
    lastSynced: '2026-11-25 08:50 AM',
    description: 'Integrated undergraduate law degree combining humanities and social sciences with core legal studies and moot court training.'
  },
  {
    id: 'fac_sch_bs',
    code: 'FBS',
    name: 'Faculty of Basic Sciences',
    deanName: 'Prof. Dr. Rizwan Ullah',
    established: '2025',
    departmentsCount: 2,
    studentsCount: 280,
    campus: 'Tariq Sharif Smart City, Rawalpindi',
    programs: ['BS Mathematics'],
    itManagerAssigned: 'Engr. Bilal Ahmed (IT Lead)',
    focalEmail: 'admissions@uop.edu.pk',
    lastSynced: '2026-11-25 08:40 AM',
    description: 'Strong foundation in analytical thinking, scientific reasoning, and quantitative computational skills.'
  },
  {
    id: 'fac_sch_ah',
    code: 'FAH',
    name: 'Faculty of Arts and Humanities',
    deanName: 'Dr. Rukhsana Kausar',
    established: '2025',
    departmentsCount: 2,
    studentsCount: 245,
    campus: 'Tariq Sharif Smart City, Rawalpindi',
    programs: ['BS Islamic Studies'],
    itManagerAssigned: 'Mr. Salman Qureshi (Portal Admin)',
    focalEmail: 'admissions@uop.edu.pk',
    lastSynced: '2026-11-25 08:30 AM',
    description: 'Fosters critical thinking, ethics, creativity, and cultural understanding through languages, history, and social sciences.'
  }
];

export const uopLeadership = [
  { role: 'Chairman, Board of Governors', name: 'Tariq Sharif Bhatti', office: 'Chairman Secretariat, UOP' },
  { role: 'Vice Chancellor', name: 'Maj Gen (R) Prof Dr Abdul Khaliq Naveed, HI(M)', office: 'VC Secretariat, Main Block' },
  { role: 'Vice Chairman BoG & Senior Advisor', name: 'Prof. Dr. Rafique Ahmad Ghuncha', office: 'Board of Governors Wing' },
  { role: 'Registrar', name: 'Prof. Kamran', office: 'Registrar Office, Building A' }
];

export const uopStatutoryOffices = [
  { name: 'Quality Enhancement Cell (QEC)', lead: 'Continuous Accreditation & Standards', location: 'Building A, Ground Floor', contact: '+92 51 5487001-5' },
  { name: 'Finance Directorate', lead: 'Budgets, Planning & Transparency', location: 'Building A, Ground Floor', contact: 'finance@uop.edu.pk' },
  { name: 'Directorate of Examination', lead: 'Fair Exams, Datesheets & Timely Results', location: 'Exam Wing, Main Block', contact: 'exams@uop.edu.pk' },
  { name: 'Advanced Studies Research Board (ASRB)', lead: 'Research Excellence & Innovation', location: 'Research Block', contact: 'asrb@uop.edu.pk' },
  { name: 'IT & Technical Support Directorate', lead: 'Faculty Data Governance & Portal Control', location: 'Building A, Ground Floor', contact: 'it.support@uop.edu.pk' }
];

export const initialApplicants: AdmissionApplicant[] = [
  {
    id: 'app_01',
    trackingId: 'UOP-ADM-26-4012',
    name: 'Hamza Bin Tariq',
    cnic: '37405-1122334-1',
    program: 'BS Software Engineering (BS-SE)',
    programCategory: 'Computing & Information Technology',
    department: 'Software Engineering',
    email: 'hamza.tariq@gmail.com',
    phone: '+92 300 4411223',
    city: 'Rawalpindi',
    qualification: 'Intermediate / HSSC (ICS)',
    source: 'UOP Website /apply',
    matricPct: 91.2,
    interPct: 86.5,
    entryTestScore: 84,
    aggregateMerit: 85.72,
    quota: 'Open Merit',
    status: 'Merit Selected',
    appliedDate: '2026-08-12',
    meritListNo: '1st Merit List'
  },
  {
    id: 'app_02',
    trackingId: 'UOP-ADM-26-4019',
    name: 'Ayesha Siddiqa',
    cnic: '37405-9988776-2',
    program: 'BS Computer Science & IT',
    programCategory: 'Computing & Information Technology',
    department: 'Computer Science',
    email: 'ayesha.siddiqa@gmail.com',
    phone: '+92 312 7788990',
    city: 'Islamabad',
    qualification: 'Intermediate / HSSC (Pre-Engineering)',
    source: 'UOP Website /apply',
    matricPct: 93.0,
    interPct: 89.4,
    entryTestScore: 88,
    aggregateMerit: 89.06,
    quota: 'Open Merit',
    status: 'Documents Verified',
    appliedDate: '2026-08-14',
    meritListNo: '1st Merit List'
  },
  {
    id: 'app_03',
    trackingId: 'UOP-ADM-26-4025',
    name: 'Bilal Qureshi',
    cnic: '37401-4455667-3',
    program: 'BS Cyber Security',
    programCategory: 'Computing & Information Technology',
    department: 'Information Technology',
    email: 'bilal.qureshi@gmail.com',
    phone: '+92 333 1122994',
    city: 'Taxila',
    qualification: 'Intermediate / HSSC (ICS)',
    source: 'UOP Website /apply',
    matricPct: 85.0,
    interPct: 81.0,
    entryTestScore: 79,
    aggregateMerit: 80.40,
    quota: 'Potohar Regional',
    status: 'Applied',
    appliedDate: '2026-08-15'
  },
  {
    id: 'app_04',
    trackingId: 'UOP-ADM-26-4031',
    name: 'Zoya Malik',
    cnic: '37405-5544332-4',
    program: 'BBA (Bachelor of Business Administration)',
    programCategory: 'Business & Management Sciences',
    department: 'Business Management',
    email: 'zoya.malik@gmail.com',
    phone: '+92 345 6677881',
    city: 'Rawalpindi',
    qualification: 'Intermediate / HSSC (Commerce / I.Com)',
    source: 'UOP Website /apply',
    matricPct: 82.5,
    interPct: 78.0,
    entryTestScore: 75,
    aggregateMerit: 76.95,
    quota: 'Open Merit',
    status: 'Applied',
    appliedDate: '2026-08-18'
  },
  {
    id: 'app_05',
    trackingId: 'UOP-ADM-26-4038',
    name: 'Hira Fatima',
    cnic: '37405-7744112-8',
    program: 'BS Medical Laboratory Technology (BS-MLT)',
    programCategory: 'Allied Health & Clinical Sciences',
    department: 'Allied Health Sciences & Biotechnology',
    email: 'hira.fatima@gmail.com',
    phone: '+92 301 9988442',
    city: 'Gujar Khan',
    qualification: 'Intermediate / HSSC (Pre-Medical)',
    source: 'UOP Website /apply',
    matricPct: 90.0,
    interPct: 87.2,
    entryTestScore: 82,
    aggregateMerit: 84.88,
    quota: 'Open Merit',
    status: 'Applied',
    appliedDate: '2026-08-20'
  },
  {
    id: 'app_06',
    trackingId: 'UOP-ADM-26-4044',
    name: 'Saad Bin Khalid',
    cnic: '37402-8833221-5',
    program: 'LLB (Bachelor of Laws)',
    programCategory: 'Law & Legal Studies',
    department: 'School of Law',
    email: 'saad.khalid@gmail.com',
    phone: '+92 321 5566778',
    city: 'Chakwal',
    qualification: 'Intermediate / HSSC (Pre-Engineering)',
    source: 'UOP Website /apply',
    matricPct: 86.0,
    interPct: 83.5,
    entryTestScore: 81,
    aggregateMerit: 82.50,
    quota: 'Potohar Regional',
    status: 'Applied',
    appliedDate: '2026-08-21'
  }
];

export const initialChartOfAccounts: ChartAccount[] = [
  { code: '1010', name: 'Cash at Bank — HBL UOP Main', type: 'Asset', balance: 145800000, normalBalance: 'Debit' },
  { code: '1020', name: 'Cash at Bank — Meezan Endowment', type: 'Asset', balance: 62500000, normalBalance: 'Debit' },
  { code: '1200', name: 'Student Tuition Receivable (AR)', type: 'Asset', balance: 18450000, normalBalance: 'Debit' },
  { code: '1500', name: 'Campus Land, Labs & Buildings', type: 'Asset', balance: 680000000, normalBalance: 'Debit' },
  { code: '2010', name: 'Accounts Payable — Vendors', type: 'Liability', balance: 12400000, normalBalance: 'Credit' },
  { code: '2100', name: 'Student Security Deposits Payable', type: 'Liability', balance: 24500000, normalBalance: 'Credit' },
  { code: '3010', name: 'University Endowment & Capital Fund', type: 'Equity', balance: 750000000, normalBalance: 'Credit' },
  { code: '4010', name: 'Tuition & Academic Fee Revenue', type: 'Revenue', balance: 198500000, normalBalance: 'Credit' },
  { code: '4050', name: 'HEC Recurring & Research Grants', type: 'Revenue', balance: 85000000, normalBalance: 'Credit' },
  { code: '5010', name: 'Faculty & Staff Payroll Expense', type: 'Expense', balance: 112000000, normalBalance: 'Debit' },
  { code: '5040', name: 'Scholarships & Financial Aid Disbursed', type: 'Expense', balance: 24600000, normalBalance: 'Debit' },
  { code: '5080', name: 'Campus Utilities, Labs & Operations', type: 'Expense', balance: 34250000, normalBalance: 'Debit' },
];

export const initialJournalEntries: JournalEntry[] = [
  {
    id: 'je_1',
    voucherNo: 'JV-2026-0891',
    date: '2026-11-20',
    accountCode: '1010',
    accountName: 'Cash at Bank — HBL UOP Main',
    costCenter: 'CC-FIN-01 (Central)',
    description: 'Spring 2026 Batch Fee Collection Settlement (1Link)',
    debit: 4850000,
    credit: 0,
    status: 'Posted',
    postedBy: 'UOP Finance Controller'
  },
  {
    id: 'je_2',
    voucherNo: 'JV-2026-0891',
    date: '2026-11-20',
    accountCode: '1200',
    accountName: 'Student Tuition Receivable (AR)',
    costCenter: 'CC-FIN-01 (Central)',
    description: 'Spring 2026 Batch Fee Collection Settlement (1Link)',
    debit: 0,
    credit: 4850000,
    status: 'Posted',
    postedBy: 'UOP Finance Controller'
  },
  {
    id: 'je_3',
    voucherNo: 'JV-2026-0894',
    date: '2026-11-22',
    accountCode: '5010',
    accountName: 'Faculty & Staff Payroll Expense',
    costCenter: 'CC-CS-02 (Computer Science)',
    description: 'Monthly TTS/BPS Faculty Salary Disbursement — Nov 2026',
    debit: 9640000,
    credit: 0,
    status: 'Posted',
    postedBy: 'HR Payroll Engine'
  },
  {
    id: 'je_4',
    voucherNo: 'JV-2026-0894',
    date: '2026-11-22',
    accountCode: '1010',
    accountName: 'Cash at Bank — HBL UOP Main',
    costCenter: 'CC-CS-02 (Computer Science)',
    description: 'Monthly TTS/BPS Faculty Salary Disbursement — Nov 2026',
    debit: 0,
    credit: 9640000,
    status: 'Posted',
    postedBy: 'HR Payroll Engine'
  }
];

export const initialBudgets: BudgetItem[] = [
  { id: 'bg_1', costCenter: 'Computer Science & AI Labs', fiscalYear: 'FY 2025-26', allocatedAmount: 45000000, utilizedAmount: 31200000, encumberedAmount: 4500000, category: 'Capital' },
  { id: 'bg_2', costCenter: 'Faculty & Staff Salaries', fiscalYear: 'FY 2025-26', allocatedAmount: 140000000, utilizedAmount: 112000000, encumberedAmount: 12000000, category: 'Operating' },
  { id: 'bg_3', costCenter: 'Merit & Need Scholarships', fiscalYear: 'FY 2025-26', allocatedAmount: 32000000, utilizedAmount: 24600000, encumberedAmount: 3000000, category: 'Scholarship Fund' },
  { id: 'bg_4', costCenter: 'ORIC Research Grants', fiscalYear: 'FY 2025-26', allocatedAmount: 25000000, utilizedAmount: 16800000, encumberedAmount: 2200000, category: 'Research Grant' }
];

export const initialFixedAssets: FixedAsset[] = [
  { id: 'fa_1', assetTag: 'UOP-AST-001', name: 'Academic Block A & Auditorium', category: 'Land & Building', location: 'Main Campus Potohar', purchaseDate: '2016-05-01', costPKR: 420000000, depreciationRate: 2.5, netBookValuePKR: 345000000, condition: 'Excellent' },
  { id: 'fa_2', assetTag: 'UOP-AST-042', name: 'NVIDIA DGX AI Computing Cluster', category: 'IT & Labs', location: 'AI Research Lab 3', purchaseDate: '2025-02-15', costPKR: 38500000, depreciationRate: 20, netBookValuePKR: 30800000, condition: 'Excellent' },
  { id: 'fa_3', assetTag: 'UOP-AST-108', name: 'Hino Coaster Student Shuttle Fleet (x4)', category: 'Vehicles', location: 'Transport Yard', purchaseDate: '2022-09-10', costPKR: 52000000, depreciationRate: 15, netBookValuePKR: 29500000, condition: 'Good' }
];

export const initialHostelRooms: HostelRoom[] = [
  { id: 'hr_1', hostelName: 'Jinnah Boys Hostel', roomNo: 'JB-104', floor: '1st Floor', capacity: 3, occupied: 3, monthlyFeePKR: 12500, warden: 'Mr. Tariq Mehmood', status: 'Full' },
  { id: 'hr_2', hostelName: 'Jinnah Boys Hostel', roomNo: 'JB-208', floor: '2nd Floor', capacity: 3, occupied: 2, monthlyFeePKR: 12500, warden: 'Mr. Tariq Mehmood', status: 'Available' },
  { id: 'hr_3', hostelName: 'Fatima Jinnah Girls Hostel', roomNo: 'FG-112', floor: '1st Floor', capacity: 2, occupied: 2, monthlyFeePKR: 14000, warden: 'Ms. Humaira Naz', status: 'Full' },
  { id: 'hr_4', hostelName: 'Fatima Jinnah Girls Hostel', roomNo: 'FG-205', floor: '2nd Floor', capacity: 2, occupied: 1, monthlyFeePKR: 14000, warden: 'Ms. Humaira Naz', status: 'Available' },
  { id: 'hr_5', hostelName: 'Potohar Executive Block', roomNo: 'EX-04', floor: 'Ground', capacity: 1, occupied: 0, monthlyFeePKR: 24000, warden: 'Mr. Sajid Abbasi', status: 'Available' }
];

export const initialPublications: ResearchPublication[] = [
  { id: 'pub_1', title: 'Deep Federated Learning for Resource-Constrained IoT Networks in Smart Campuses', authors: 'Dr. Saif Ullah Khan, Talha Khan, Rabia Khan', department: 'Computer Science', journalName: 'IEEE Internet of Things Journal', hecCategory: 'W', impactFactor: 10.6, year: 2026, doi: '10.1109/JIOT.2026.99421', status: 'Published' },
  { id: 'pub_2', title: 'Formal Verification of Distributed Microservice Architectures using Automata Theory', authors: 'Hamza Gul Shad, Muhammad Waris', department: 'Software Engineering', journalName: 'Journal of Systems and Software', hecCategory: 'W', impactFactor: 4.1, year: 2025, doi: '10.1016/j.jss.2025.11204', status: 'Published' },
  { id: 'pub_3', title: 'Requirements Prioritization Frameworks for Global Software Development Teams', authors: 'Dr. Gullelala Jadoon, Sonia Rafaqat', department: 'Software Engineering', journalName: 'Empirical Software Engineering', hecCategory: 'X', impactFactor: 3.5, year: 2026, doi: '10.1007/s10664-026-0112', status: 'Accepted' }
];

export const initialResearchGrants: ResearchGrant[] = [
  { id: 'gr_1', grantCode: 'NRPU-2025-8812', title: 'Urdu & Potohari Speech-to-Text Transformer for Accessible E-Learning', piName: 'Dr. Saif Ullah Khan', fundingAgency: 'HEC NRPU', totalAmountPKR: 12500000, releasedPKR: 8200000, utilizedPKR: 6150000, duration: '2025 – 2028', status: 'Active' },
  { id: 'gr_2', grantCode: 'IGN-2026-310', title: 'Autonomous Solar Grid Forecasting for Potohar Plateau', piName: 'Dr. Ayesha Tariq', fundingAgency: 'IGNITE', totalAmountPKR: 7800000, releasedPKR: 4500000, utilizedPKR: 3900000, duration: '2026 – 2027', status: 'Active' }
];

export const initialLibraryBooks: LibraryBook[] = [
  { id: 'lb_1', isbn: '978-0133970777', callNo: 'QA76.9.D3', title: 'Fundamentals of Database Systems (7th Ed.)', author: 'Elmasri & Navathe', category: 'Computer Science', totalCopies: 24, availableCopies: 11, shelf: 'CS-RACK-04' },
  { id: 'lb_2', isbn: '978-0134685991', callNo: 'QA76.73.J38', title: 'Artificial Intelligence: A Modern Approach (4th Ed.)', author: 'Stuart Russell & Peter Norvig', category: 'Artificial Intelligence', totalCopies: 18, availableCopies: 6, shelf: 'AI-RACK-01' },
  { id: 'lb_3', isbn: '978-0133943030', callNo: 'QA76.758', title: 'Software Engineering (10th Ed.)', author: 'Ian Sommerville', category: 'Software Engineering', totalCopies: 30, availableCopies: 19, shelf: 'SE-RACK-02' },
  { id: 'lb_4', isbn: '978-0321573513', callNo: 'QA267', title: 'Introduction to the Theory of Computation', author: 'Michael Sipser', category: 'Theory & Automata', totalCopies: 15, availableCopies: 9, shelf: 'CS-RACK-08' }
];

export const initialTickets: HelpdeskTicket[] = [
  { id: 'tk_1', ticketNo: 'UOP-HD-2026-412', subject: 'Campus Eduroam WiFi Authentication Reset for S24-0151', category: 'IT & LMS', submittedBy: 'Talha Khan (S24-0151)', priority: 'High', status: 'In Progress', createdDate: '2026-11-23', assignedTo: 'NOC Network Desk' },
  { id: 'tk_2', ticketNo: 'UOP-HD-2026-418', subject: '1Link Challan Verification Delay (Voucher #VCH-2026-884)', category: 'Finance & Fee', submittedBy: 'Zainab Fatima (UOP-STU-2026-002)', priority: 'Critical', status: 'Open', createdDate: '2026-11-24', assignedTo: 'Student Accounts Cell' },
  { id: 'tk_3', ticketNo: 'UOP-HD-2026-398', subject: 'Examination Card Photograph Update', category: 'Examination', submittedBy: 'Usman Farooq (UOP-STU-2026-003)', priority: 'Medium', status: 'Resolved', createdDate: '2026-11-20', assignedTo: 'Controller Exams Office' }
];

export const initialDegreeVerifications: DegreeVerificationRecord[] = [
  {
    id: 'deg_1',
    degreeSerialNo: 'UOP-DEG-2025-001482',
    rollNo: 'S21-0042',
    studentName: 'Muhammad Hamza Raza',
    fatherName: 'Raza Ul Haq',
    program: 'BS Computer Science',
    cgpa: 3.82,
    graduationDate: '2025-07-15',
    convocationBatch: '9th Convocation 2025',
    clearanceStatus: { academic: true, finance: true, library: true, hostel: true, lab: true },
    verifiedHash: 'sha256:9f84b2c7d41e...88a1'
  },
  {
    id: 'deg_2',
    degreeSerialNo: 'UOP-DEG-2026-PENDING',
    rollNo: 'S24-0151',
    studentName: 'Talha Khan',
    fatherName: 'Tariq Mehmood Khan',
    program: 'BS Software Engineering',
    cgpa: 3.74,
    graduationDate: 'Expected Spring 2027',
    convocationBatch: '11th Convocation (Upcoming)',
    clearanceStatus: { academic: true, finance: true, library: true, hostel: false, lab: true },
    verifiedHash: 'IN-PROGRESS-SEMESTER-6'
  }
];
