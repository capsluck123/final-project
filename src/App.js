import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import ResidentBookingPage from './components/ClientBookingPage';
import ResidentAnnouncementsPage from './components/ResidentAnnouncementsPage';
import PendingAppointmentsPage from './components/PendingAppointmentsPage';
import AdminAnnouncementsPage from './components/AdminAnnouncementsPage';
import ManageServicesPage from './components/ManageServicesPage';
import SubmitReportPage from './components/SubmitReportPage';
import ManageReportsPage from './components/ManageReportsPage';
import ClientSignUp from './components/ClientSignUp';
import AdminSignUp from './components/AdminSignUp';
// ...existing code...

function App() {
  return (
    <Router>
      <Routes>
  <Route path="/" element={<LoginPage />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="/reset-password" element={<ResetPasswordPage />} />
  <Route path="/resident/book" element={<ResidentBookingPage />} />
  <Route path="/resident/announcements" element={<ResidentAnnouncementsPage />} />
  <Route path="/resident/report" element={<SubmitReportPage />} />
  <Route path="/admin/appointments" element={<PendingAppointmentsPage />} />
  <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
  <Route path="/admin/services" element={<ManageServicesPage />} />
  <Route path="/admin/reports" element={<ManageReportsPage />} />
  <Route path="/admin" element={<PendingAppointmentsPage />} />
  <Route path="/signup/client" element={<ClientSignUp />} />
  <Route path="/signup/admin" element={<AdminSignUp />} />
  <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
