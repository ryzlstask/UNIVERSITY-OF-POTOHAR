import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UniversityDataProvider } from './context/UniversityDataContext';
import { ToastProvider } from './context/ToastContext';
import { PortalLayout } from './components/layout/PortalLayout';
import { LoginPage } from './pages/LoginPage';
import { PublicApplyPage } from './pages/PublicApplyPage';

// Student Portal Pages
import { StudentDashboard } from './portals/student/StudentDashboard';
import { StudentProfile } from './portals/student/StudentProfile';
import { StudentCourses } from './portals/student/StudentCourses';
import { StudentAttendance } from './portals/student/StudentAttendance';
import { StudentResults } from './portals/student/StudentResults';
import { StudentFees } from './portals/student/StudentFees';
import { StudentTimetable } from './portals/student/StudentTimetable';
import { StudentApplications } from './portals/student/StudentApplications';
import { StudentAssignments } from './portals/student/StudentAssignments';
import { StudentAnnouncements } from './portals/student/StudentAnnouncements';
import { StudentSettings } from './portals/student/StudentSettings';
import { StudentSemesters } from './portals/student/StudentSemesters';
import { StudentExamCard } from './portals/student/StudentExamCard';
import { StudentOnlineClasses } from './portals/student/StudentOnlineClasses';
import { StudentOnlineExams } from './portals/student/StudentOnlineExams';
import { StudentTransport } from './portals/student/StudentTransport';
import { StudentQec } from './portals/student/StudentQec';

// Faculty Portal Pages
import { FacultyDashboard } from './portals/faculty/FacultyDashboard';
import { FacultyProfile } from './portals/faculty/FacultyProfile';
import { FacultyAttendance } from './portals/faculty/FacultyAttendance';
import { FacultyMarksEntry } from './portals/faculty/FacultyMarksEntry';
import { FacultyStudents } from './portals/faculty/FacultyStudents';
import { FacultyAssignments } from './portals/faculty/FacultyAssignments';
import { FacultyOnlineExams } from './portals/faculty/FacultyOnlineExams';
import { FacultyWorkload } from './portals/faculty/FacultyWorkload';
import { FacultyLeaves } from './portals/faculty/FacultyLeaves';

// Administration Portal Pages
import { AdminDashboard } from './portals/admin/AdminDashboard';
import { AdminStudents } from './portals/admin/AdminStudents';
import { AdminFaculty } from './portals/admin/AdminFaculty';
import { AdminDepartments } from './portals/admin/AdminDepartments';
import { AdminCourses } from './portals/admin/AdminCourses';
import { AdminApplications } from './portals/admin/AdminApplications';
import { AdminAnnouncements } from './portals/admin/AdminAnnouncements';

// Finance Portal Pages
import { FinanceDashboard } from './portals/finance/FinanceDashboard';
import { FinanceVouchers } from './portals/finance/FinanceVouchers';
import { FinanceDefaulters } from './portals/finance/FinanceDefaulters';
import { FinanceScholarships } from './portals/finance/FinanceScholarships';
import { FinanceReports } from './portals/finance/FinanceReports';

// HOD Portal Pages
import { HodDashboard } from './portals/hod/HodDashboard';
import { HodResultApprovals } from './portals/hod/HodResultApprovals';
import { HodFaculty } from './portals/hod/HodFaculty';
import { HodWorkload } from './portals/hod/HodWorkload';
import { HodAttendanceAnalytics } from './portals/hod/HodAttendanceAnalytics';
import { HodLeaves } from './portals/hod/HodLeaves';

// Department Clerk Portal Pages
import { ClerkDashboard } from './portals/clerk/ClerkDashboard';
import { ClerkCourseImprovement } from './portals/clerk/ClerkCourseImprovement';
import { ClerkTeacherAllocation } from './portals/clerk/ClerkTeacherAllocation';
import { ClerkTranscriptCalculator } from './portals/clerk/ClerkTranscriptCalculator';
import { ClerkExaminationHub } from './portals/clerk/ClerkExaminationHub';

// Faculty Dean Portal Pages
import { DeanDashboard } from './portals/dean/DeanDashboard';

// Super Admin Portal Pages
import { SuperAdminDashboard } from './portals/superadmin/SuperAdminDashboard';
import { SuperAdminAccounts } from './portals/superadmin/SuperAdminAccounts';
import { SuperAdminAuditLogs } from './portals/superadmin/SuperAdminAuditLogs';
import { SuperAdminRoles } from './portals/superadmin/SuperAdminRoles';
import { SuperAdminSettings } from './portals/superadmin/SuperAdminSettings';

// Enterprise 15-Domain ERP Modules
import { ExecutiveBIModule } from './portals/erp/ExecutiveBIModule';
import { CoreAdminModule } from './portals/erp/CoreAdminModule';
import { CurriculumModule } from './portals/erp/CurriculumModule';
import { AdmissionsModule } from './portals/erp/AdmissionsModule';
import { StudentAffairsModule } from './portals/erp/StudentAffairsModule';
import { HrPayrollModule } from './portals/erp/HrPayrollModule';
import { LmsHubModule } from './portals/erp/LmsHubModule';
import { ExamControllerModule } from './portals/erp/ExamControllerModule';
import { FinanceErpModule } from './portals/erp/FinanceErpModule';
import { CampusOpsModule } from './portals/erp/CampusOpsModule';
import { ResearchModule } from './portals/erp/ResearchModule';
import { SupportServicesModule } from './portals/erp/SupportServicesModule';
import { IntegrationsModule } from './portals/erp/IntegrationsModule';
import { GraduationLifecycleModule } from './portals/erp/GraduationLifecycleModule';
import { FacultiesPortalModule } from './portals/erp/FacultiesPortalModule';

// Root redirect handler
const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}/dashboard`} replace />;
};

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <UniversityDataProvider>
          <ToastProvider>
            <Routes>
              {/* Public Unified Login & Admission Application Form */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/apply" element={<PublicApplyPage />} />
              <Route path="/apply-now" element={<PublicApplyPage />} />
              <Route path="/" element={<RootRedirect />} />

              {/* 1. STUDENT PORTAL (Theme: Navy, teal, white) */}
              <Route path="/student" element={<PortalLayout allowedRole="student" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="profile" element={<StudentProfile />} />
                <Route path="id-card" element={<StudentProfile />} />
                <Route path="semesters" element={<StudentSemesters />} />
                <Route path="courses" element={<StudentCourses />} />
                <Route path="registered-courses" element={<StudentCourses />} />
                <Route path="attendance" element={<StudentAttendance />} />
                <Route path="results" element={<StudentResults />} />
                <Route path="transcript" element={<StudentResults />} />
                <Route path="exam-card" element={<StudentExamCard />} />
                <Route path="online-classes" element={<StudentOnlineClasses />} />
                <Route path="online-exams" element={<StudentOnlineExams />} />
                <Route path="lms" element={<LmsHubModule />} />
                <Route path="transport" element={<StudentTransport />} />
                <Route path="qec" element={<StudentQec />} />
                <Route path="exams" element={<StudentTimetable />} />
                <Route path="timetable" element={<StudentTimetable />} />
                <Route path="assignments" element={<StudentAssignments />} />
                <Route path="materials" element={<LmsHubModule />} />
                <Route path="fees" element={<StudentFees />} />
                <Route path="scholarships" element={<StudentFees />} />
                <Route path="applications" element={<StudentApplications />} />
                <Route path="affairs" element={<StudentAffairsModule />} />
                <Route path="support" element={<SupportServicesModule />} />
                <Route path="graduation" element={<GraduationLifecycleModule />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>

              {/* 2. FACULTY PORTAL (Theme: Indigo, blue, white) */}
              <Route path="/faculty" element={<PortalLayout allowedRole="faculty" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<FacultyDashboard />} />
                <Route path="profile" element={<FacultyProfile />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="timetable" element={<StudentTimetable />} />
                <Route path="students" element={<FacultyStudents />} />
                <Route path="attendance" element={<FacultyAttendance />} />
                <Route path="attendance-reports" element={<FacultyAttendance />} />
                <Route path="marks-entry" element={<FacultyMarksEntry />} />
                <Route path="online-exams" element={<FacultyOnlineExams />} />
                <Route path="assignments" element={<FacultyAssignments />} />
                <Route path="lms" element={<LmsHubModule />} />
                <Route path="research" element={<ResearchModule />} />
                <Route path="hr-payroll" element={<HrPayrollModule />} />
                <Route path="materials" element={<LmsHubModule />} />
                <Route path="exams" element={<ExamControllerModule />} />
                <Route path="workload" element={<FacultyWorkload />} />
                <Route path="leaves" element={<FacultyLeaves />} />
                <Route path="support" element={<SupportServicesModule />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>

              {/* 3. ADMINISTRATION PORTAL (Theme: Navy, slate, champagne gold) */}
              <Route path="/administration" element={<PortalLayout allowedRole="administration" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="executive-bi" element={<ExecutiveBIModule />} />
                <Route path="core-org" element={<CoreAdminModule />} />
                <Route path="faculties" element={<FacultiesPortalModule />} />
                <Route path="curriculum" element={<CurriculumModule />} />
                <Route path="admissions" element={<AdmissionsModule />} />
                <Route path="students" element={<AdminStudents />} />
                <Route path="student-affairs" element={<StudentAffairsModule />} />
                <Route path="faculty" element={<AdminFaculty />} />
                <Route path="hr-payroll" element={<HrPayrollModule />} />
                <Route path="staff" element={<AdminFaculty />} />
                <Route path="departments" element={<CoreAdminModule />} />
                <Route path="programs" element={<CurriculumModule />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="calendar" element={<StudentTimetable />} />
                <Route path="exams" element={<ExamControllerModule />} />
                <Route path="campus-ops" element={<CampusOpsModule />} />
                <Route path="support" element={<SupportServicesModule />} />
                <Route path="graduation" element={<GraduationLifecycleModule />} />
                <Route path="id-cards" element={<AdminStudents />} />
                <Route path="applications" element={<AdminApplications />} />
                <Route path="announcements" element={<AdminAnnouncements />} />
                <Route path="reports" element={<FinanceReports />} />
                <Route path="settings" element={<SuperAdminSettings />} />
              </Route>

              {/* 4. FINANCE PORTAL (Theme: Emerald, charcoal, white; Currency: PKR) */}
              <Route path="/finance" element={<PortalLayout allowedRole="finance" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<FinanceDashboard />} />
                <Route path="erp" element={<FinanceErpModule />} />
                <Route path="fee-structure" element={<FinanceVouchers />} />
                <Route path="generate-vouchers" element={<FinanceVouchers />} />
                <Route path="collections" element={<FinanceVouchers />} />
                <Route path="paid-history" element={<FinanceVouchers />} />
                <Route path="defaulters" element={<FinanceDefaulters />} />
                <Route path="scholarships" element={<FinanceScholarships />} />
                <Route path="refunds" element={<FinanceErpModule />} />
                <Route path="revenue-reports" element={<FinanceReports />} />
                <Route path="statements" element={<FinanceErpModule />} />
                <Route path="hr-payroll" element={<HrPayrollModule />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>

              {/* 5. HOD PORTAL (Theme: Burgundy, ivory, champagne gold; CS Scoped) */}
              <Route path="/hod" element={<PortalLayout allowedRole="hod" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<HodDashboard />} />
                <Route path="profile" element={<CoreAdminModule />} />
                <Route path="curriculum" element={<CurriculumModule />} />
                <Route path="faculty" element={<HodFaculty />} />
                <Route path="workload" element={<HodWorkload />} />
                <Route path="hr-eval" element={<HrPayrollModule />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="result-approvals" element={<HodResultApprovals />} />
                <Route path="exams" element={<ExamControllerModule />} />
                <Route path="research" element={<ResearchModule />} />
                <Route path="graduation" element={<GraduationLifecycleModule />} />
                <Route path="attendance-analytics" element={<HodAttendanceAnalytics />} />
                <Route path="student-performance" element={<HodAttendanceAnalytics />} />
                <Route path="exam-monitoring" element={<StudentTimetable />} />
                <Route path="applications" element={<AdminApplications />} />
                <Route path="faculty-leaves" element={<HodLeaves />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>

              {/* 5b. DEPARTMENT CLERK PORTAL (Department-Scoped: Courses, Improvements, Auto Transcript & Exams) */}
              <Route path="/clerk" element={<PortalLayout allowedRole="clerk" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<ClerkDashboard />} />
                <Route path="improvements" element={<ClerkCourseImprovement />} />
                <Route path="teacher-allocation" element={<ClerkTeacherAllocation />} />
                <Route path="transcripts" element={<ClerkTranscriptCalculator />} />
                <Route path="exams" element={<ClerkExaminationHub />} />
                <Route path="students" element={<AdminStudents />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>

              {/* 5c. DEAN OF FACULTY PORTAL (Multi-Department Faculty Oversight) */}
              <Route path="/dean" element={<PortalLayout allowedRole="dean" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<DeanDashboard />} />
                <Route path="faculties" element={<FacultiesPortalModule />} />
                <Route path="curriculum" element={<CurriculumModule />} />
                <Route path="exams" element={<ExamControllerModule />} />
                <Route path="research" element={<ResearchModule />} />
                <Route path="graduation" element={<GraduationLifecycleModule />} />
                <Route path="hr-eval" element={<HrPayrollModule />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>

              {/* 6. SUPER ADMIN PORTAL (Complete 15-Domain Enterprise ERP Control Center) */}
              <Route path="/superadmin" element={<PortalLayout allowedRole="superadmin" />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="executive-bi" element={<ExecutiveBIModule />} />
                <Route path="core-org" element={<CoreAdminModule />} />
                <Route path="faculties" element={<FacultiesPortalModule />} />
                <Route path="curriculum" element={<CurriculumModule />} />
                <Route path="admissions" element={<AdmissionsModule />} />
                <Route path="sis-students" element={<AdminStudents />} />
                <Route path="sis-affairs" element={<StudentAffairsModule />} />
                <Route path="hr-payroll" element={<HrPayrollModule />} />
                <Route path="lms" element={<LmsHubModule />} />
                <Route path="exams" element={<ExamControllerModule />} />
                <Route path="finance-erp" element={<FinanceErpModule />} />
                <Route path="campus-ops" element={<CampusOpsModule />} />
                <Route path="research" element={<ResearchModule />} />
                <Route path="support" element={<SupportServicesModule />} />
                <Route path="integrations" element={<IntegrationsModule />} />
                <Route path="add-hods" element={<SuperAdminAccounts key="hod" initialRole="hod" />} />
                <Route path="add-teachers" element={<SuperAdminAccounts key="faculty" initialRole="faculty" />} />
                <Route path="add-clerks" element={<SuperAdminAccounts key="clerk" initialRole="clerk" />} />
                <Route path="add-deans" element={<SuperAdminAccounts key="dean" initialRole="dean" />} />
                <Route path="add-students" element={<SuperAdminAccounts key="student" initialRole="student" />} />
                <Route path="accounts" element={<SuperAdminAccounts key="all" initialRole="all" />} />
                <Route path="roles" element={<SuperAdminRoles />} />
                <Route path="departments" element={<CoreAdminModule />} />
                <Route path="sessions" element={<SuperAdminSettings />} />
                <Route path="programs" element={<CurriculumModule />} />
                <Route path="audit-logs" element={<SuperAdminAuditLogs />} />
                <Route path="graduation" element={<GraduationLifecycleModule />} />
                <Route path="announcements" element={<AdminAnnouncements />} />
                <Route path="settings" element={<SuperAdminSettings />} />
              </Route>

              {/* Fallback Catch-All */}
              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </ToastProvider>
        </UniversityDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
