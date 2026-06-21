import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ActivityTracker from './pages/ActivityTracker.jsx';
import Reports from './pages/Reports.jsx';
import Goals from './pages/Goals.jsx';
import AIAdvisor from './pages/AIAdvisor.jsx';
import Settings from './pages/Settings.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Admin from './pages/Admin.jsx';

function ProtectedLayoutWrapper({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

function AdminLayoutWrapper({ children }) {
  return (
    <ProtectedRoute requireAdmin={true}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Marketing Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* User Protected Dashboard Area */}
          <Route path="/dashboard" element={<ProtectedLayoutWrapper><Dashboard /></ProtectedLayoutWrapper>} />
          <Route path="/tracker" element={<ProtectedLayoutWrapper><ActivityTracker /></ProtectedLayoutWrapper>} />
          <Route path="/reports" element={<ProtectedLayoutWrapper><Reports /></ProtectedLayoutWrapper>} />
          <Route path="/goals" element={<ProtectedLayoutWrapper><Goals /></ProtectedLayoutWrapper>} />
          <Route path="/advisor" element={<ProtectedLayoutWrapper><AIAdvisor /></ProtectedLayoutWrapper>} />
          <Route path="/settings" element={<ProtectedLayoutWrapper><Settings /></ProtectedLayoutWrapper>} />
          <Route path="/about" element={<ProtectedLayoutWrapper><About /></ProtectedLayoutWrapper>} />
          <Route path="/contact" element={<ProtectedLayoutWrapper><Contact /></ProtectedLayoutWrapper>} />

          {/* Admin Protected Area */}
          <Route path="/admin" element={<AdminLayoutWrapper><Admin /></AdminLayoutWrapper>} />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
