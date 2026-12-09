import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import PlaceholderPage from './pages/PlaceholderPage';
import Register from './pages/Register';
import CompanyRegister from './pages/CompanyRegister';
import RoleSelection from './pages/RoleSelection';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import CompleteCompanyProfile from './pages/CompleteCompanyProfile';
import CompleteStudentProfile from './pages/CompleteStudentProfile';
import StudentDashboard from './pages/StudentDashboard';
import StudentInternships from './pages/StudentInternships';
import Internships from './pages/Internships';
import InternshipDetails from './pages/InternshipDetails';
import StudentNavbar from './components/StudentNavbar';
import CompanyDashboard from './pages/CompanyDashboard';
import PostInternship from './pages/PostInternship';
import UpdateInternship from './pages/UpdateInternship';
import ViewInternship from './pages/ViewInternship';
import MyInternships from './pages/MyInternships';
import CompanyApplicants from './pages/CompanyApplicants';
import StudentProfile from './pages/StudentProfile';
import CompanyNavbar from './components/CompanyNavbar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';
import './styles/PostInternship.css';

import StudentApplications from './pages/StudentApplications';
import StudentViewProfile from './pages/StudentViewProfile';
import AdminDashboard from './pages/AdminDashboard';
import ActivityHistory from './pages/ActivityHistory';
import AdminApplicationView from './pages/AdminApplicationView';
import AdminNavbar from './components/AdminNavbar';

import CompanyViewProfile from './pages/CompanyViewProfile';
import CompanyProfile from './pages/CompanyProfile';

import About from './pages/About';
import HowItWorks from './pages/HowItWorks';
import Contact from './pages/Contact';
import Faqs from './pages/Faqs';

import ProtectedRoute from './components/ProtectedRoute';
import Messages from './pages/Messages';

const StudentLayout = () => {
  const location = useLocation();
  const showFooter = location.pathname.includes('/internships') || location.pathname.includes('/applications') || location.pathname.includes('/contact') || location.pathname.includes('/messages');
  
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: '#f8fafc' }}>
        <StudentNavbar />
        <main className="flex-grow-1 d-flex flex-column">
          <Routes>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="internships" element={<StudentInternships />} />
            <Route path="applications" element={<StudentApplications />} />
            <Route path="messages" element={<Messages />} />
            <Route path="contact" element={<Contact />} />
            <Route path="profile" element={<StudentViewProfile />} />
            <Route path="*" element={<PlaceholderPage title="Student Page Not Found" />} />
          </Routes>
        </main>
        {showFooter && <Footer />}
      </div>
    </ProtectedRoute>
  );
};

const CompanyLayout = () => {
  const location = useLocation();
  const showFooter = location.pathname.includes('/contact') || location.pathname.includes('/messages');
  
  return (
    <ProtectedRoute allowedRoles={['company']}>
      <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: '#f8fafc' }}>
        <CompanyNavbar />
        <main className="flex-grow-1 d-flex flex-column">
          <Routes>
            <Route path="dashboard" element={<CompanyDashboard />} />
            <Route path="profile" element={<CompanyViewProfile />} />
            <Route path="post-internship" element={<PostInternship />} />
            <Route path="update-internship/:id" element={<UpdateInternship />} />
            <Route path="view-internship/:id" element={<ViewInternship />} />
            <Route path="my-internships" element={<MyInternships />} />
            <Route path="applicants/:id?" element={<CompanyApplicants />} />
            <Route path="messages" element={<Messages />} />
            <Route path="contact" element={<Contact />} />
            <Route path="student-profile/:id" element={<StudentProfile />} />
            <Route path="*" element={<PlaceholderPage title="Company Page Not Found" />} />
          </Routes>
        </main>
        {showFooter && <Footer />}
      </div>
    </ProtectedRoute>
  );
};

function App() {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>

        {/* Standalone pages - no Navbar/Footer */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<RoleSelection />} />
        <Route path="/signup/student" element={<Register />} />
        <Route path="/signup/company" element={<CompanyRegister />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/complete-company-profile" element={<CompleteCompanyProfile />} />
        <Route path="/complete-student-profile" element={<CompleteStudentProfile />} />
        <Route path="/internships/:id" element={<InternshipDetails />} />
        <Route path="/student-profile/:id" element={<StudentProfile />} />
        <Route path="/company-profile/:id" element={<CompanyProfile />} />

        {/* Student Pages with Student Navbar */}
        <Route path="/student/*" element={<StudentLayout />} />

        {/* Company Pages with Company Navbar */}
        <Route path="/company/*" element={<CompanyLayout />} />

        {/* Admin Routes with Admin Navbar */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <div className="d-flex flex-column min-vh-100 bg-light">
              <AdminNavbar />
              <main className="flex-grow-1 d-flex flex-column">
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="activity-history" element={<ActivityHistory />} />
                  <Route path="applications/:id" element={<AdminApplicationView />} />
                  <Route path="internships/:id" element={<ViewInternship />} />
                  <Route path="student-profile/:id" element={<StudentProfile />} />
                  <Route path="company-profile/:id" element={<CompanyProfile />} />
                  <Route path="*" element={<PlaceholderPage title="Admin Page Not Found" />} />
                </Routes>
              </main>
            </div>
          </ProtectedRoute>
        } />

        {/* Public Pages with Standard Navbar & Footer */}
        <Route path="/*" element={
          <div className="d-flex flex-column min-vh-100">
            <Navbar />
            <main className="flex-grow-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/how-it-works" element={<HowItWorks />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/faqs" element={<Faqs />} />
                <Route path="/internships" element={<Internships />} />
                <Route path="/privacy" element={<PlaceholderPage title="Privacy Policy" />} />
                <Route path="/terms" element={<PlaceholderPage title="Terms & Conditions" />} />
                <Route path="*" element={<PlaceholderPage title="404 - Page Not Found" />} />
              </Routes>
            </main>
            <Footer />
          </div>
        } />

      </Routes>
    </Router>
  );
}

export default App;