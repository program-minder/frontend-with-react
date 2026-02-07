import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Auth
import LoginPage from './pages/auth/LoginPage';

// Protected Route
import ProtectedRoute from './components/ProtectedRoute';

// Patient Pages
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorList from './pages/patient/DoctorList';
import BookAppointment from './pages/patient/BookAppointment';
import LiveToken from './pages/patient/LiveToken';
import AppointmentHistory from './pages/patient/AppointmentHistory';

// Hospital Pages
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import DoctorManagement from './pages/hospital/DoctorManagement';
import StartSession from './pages/hospital/StartSession';
import TokenControl from './pages/hospital/TokenControl';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    switch (user?.role) {
      case 'PATIENT':
        return '/patient';
      case 'HOSPITAL':
        return '/hospital';
      case 'ADMIN':
        return '/admin';
      default:
        return '/login';
    }
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to={getDefaultRoute()} replace /> : <LoginPage />}
      />

      {/* Patient Routes */}
      <Route element={<ProtectedRoute allowedRoles={['PATIENT']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/patient" element={<PatientDashboard />} />
          <Route path="/patient/doctors/:hospitalId" element={<DoctorList />} />
          <Route path="/patient/book/:doctorId" element={<BookAppointment />} />
          <Route path="/patient/track/:sessionId/:token" element={<LiveToken />} />
          <Route path="/patient/appointments" element={<AppointmentHistory />} />
        </Route>
      </Route>

      {/* Hospital Routes */}
      <Route element={<ProtectedRoute allowedRoles={['HOSPITAL']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/hospital" element={<HospitalDashboard />} />
          <Route path="/hospital/doctors" element={<DoctorManagement />} />
          <Route path="/hospital/sessions" element={<StartSession />} />
          <Route path="/hospital/tokens" element={<TokenControl />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Default Redirect */}
      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
      <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
    </Routes>
  );
};

export default AppRoutes;
