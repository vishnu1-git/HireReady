import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from './contexts/AppContext';

// Layout components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import AIInterview from './pages/AIInterview';
import AptitudeTest from './pages/AptitudeTest';
import GroupDiscussion from './pages/GroupDiscussion';
import FeedbackPage from './pages/FeedbackPage';
import MentorDashboard from './pages/MentorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';
import JobBoard from './pages/JobBoard';
import Leaderboard from './pages/Leaderboard';
import CodingPractice from './pages/CodingPractice';
import VerifyEmail from './pages/VerifyEmail';
import ResetPassword from './pages/ResetPassword';
import CompanyPrep from './pages/CompanyPrep';
import Onboarding from './pages/Onboarding';

export default function App() {
  const { theme } = useContext(AppContext);

  return (
    <BrowserRouter>
      <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
        theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
      }`}>
        {/* Sticky Glass Navbar */}
        <Navbar />

        {/* Core content SPA viewport */}
        <main className="flex-grow">
          <Routes>
            {/* Landing & Authentication */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            
            {/* User Candidate Dashboards */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<ProfilePage />} />
            
            {/* Features */}
            <Route path="/resume-upload" element={<ResumeUpload />} />
            <Route path="/interview" element={<AIInterview />} />
            <Route path="/coding" element={<CodingPractice />} />
            <Route path="/aptitude" element={<AptitudeTest />} />
            <Route path="/group-discussion" element={<GroupDiscussion />} />
            <Route path="/feedback/:id" element={<FeedbackPage />} />
            <Route path="/jobs" element={<JobBoard />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/companies" element={<CompanyPrep />} />
            <Route path="/onboarding" element={<Onboarding />} />
            
            {/* Roles Specific Dashboards */}
            <Route path="/mentor" element={<MentorDashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            
            {/* Fallback to landing */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        {/* Global Footer */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}
