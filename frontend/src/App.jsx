import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Providers
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

// Guards
import ProtectedRoute from './utils/ProtectedRoute';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentMyCourses from './pages/student/MyCourses';
import StudentCourseLearn from './pages/student/CourseLearn';
import StudentTakeQuiz from './pages/student/TakeQuiz';
import StudentSubmitAssignment from './pages/student/SubmitAssignment';
import StudentGrades from './pages/student/Grades';
import StudentProfile from './pages/student/Profile';
import StudentNotifications from './pages/student/Notifications';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherMyCourses from './pages/teacher/MyCourses';
import TeacherCreateCourse from './pages/teacher/CreateCourse';
import TeacherEditCourse from './pages/teacher/EditCourse';
import TeacherManageLessons from './pages/teacher/ManageLessons';
import TeacherManageAssignments from './pages/teacher/ManageAssignments';
import TeacherManageQuizzes from './pages/teacher/ManageQuizzes';
import TeacherSendNotification from './pages/teacher/SendNotification';
import TeacherProfile from './pages/teacher/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminManageUsers from './pages/admin/ManageUsers';
import AdminManageCourses from './pages/admin/ManageCourses';
import AdminManageCategories from './pages/admin/ManageCategories';
import AdminReports from './pages/admin/Reports';
import AdminProfile from './pages/admin/Profile';

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes with Navbar/Footer embedded */}
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:id" element={<CourseDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/my-courses" element={<StudentMyCourses />} />
                <Route path="/student/course-learn/:courseId" element={<StudentCourseLearn />} />
                <Route path="/student/quiz/:id" element={<StudentTakeQuiz />} />
                <Route path="/student/assignment/:id" element={<StudentSubmitAssignment />} />
                <Route path="/student/grades" element={<StudentGrades />} />
                <Route path="/student/profile" element={<StudentProfile />} />
                <Route path="/student/notifications" element={<StudentNotifications />} />
              </Route>
            </Route>

            {/* Teacher Routes */}
            <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
                <Route path="/teacher/my-courses" element={<TeacherMyCourses />} />
                <Route path="/teacher/create-course" element={<TeacherCreateCourse />} />
                <Route path="/teacher/edit-course/:id" element={<TeacherEditCourse />} />
                <Route path="/teacher/manage-lessons/:courseId" element={<TeacherManageLessons />} />
                <Route path="/teacher/manage-assignments/:courseId" element={<TeacherManageAssignments />} />
                <Route path="/teacher/manage-quizzes/:courseId" element={<TeacherManageQuizzes />} />
                <Route path="/teacher/send-notification" element={<TeacherSendNotification />} />
                <Route path="/teacher/profile" element={<TeacherProfile />} />
                <Route path="/teacher/notifications" element={<StudentNotifications />} />
              </Route>
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminManageUsers />} />
                <Route path="/admin/courses" element={<AdminManageCourses />} />
                <Route path="/admin/categories" element={<AdminManageCategories />} />
                <Route path="/admin/reports" element={<AdminReports />} />
                <Route path="/admin/profile" element={<AdminProfile />} />
                <Route path="/admin/notifications" element={<StudentNotifications />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
