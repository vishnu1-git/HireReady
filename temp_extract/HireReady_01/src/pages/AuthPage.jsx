import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { authService } from '../services/authService';
import GlassCard from '../components/ui/GlassCard';
import { Lock, User, Briefcase, ShieldAlert, Sparkles, Check, Mail, ArrowLeft, Info, AlertCircle } from 'lucide-react';

export default function AuthPage() {
  const { theme, user, loginUser } = useContext(AppContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('candidate'); // candidate, mentor, admin
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123456');
  const [targetRole, setTargetRole] = useState('Frontend Developer');
  const [isRegister, setIsRegister] = useState(false);
  
  // Phase 2 states
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isRegisteredNotice, setIsRegisteredNotice] = useState(false);
  
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Already logged in? Redirect to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  // Read URL query params for OAuth errors
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'oauth_failed') {
      setError('Google Authentication failed. Please try again.');
      // Clear URL params
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError(isRegister ? 'Please enter your name' : 'Please enter your email or username');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setError('');
    setInfoMessage('');
    setIsLoading(true);
    
    const res = await loginUser(username, activeTab, targetRole, password, isRegister);
    setIsLoading(false);
    
    if (res && !res.success) {
      setError(res.message || 'Authentication failed');
    } else {
      if (isRegister) {
        setIsRegisteredNotice(true);
        setInfoMessage(res.message || 'Registration successful. Please check your email to verify your account.');
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setError('Please enter your email address');
      return;
    }
    
    setError('');
    setInfoMessage('');
    setIsLoading(true);
    
    try {
      const res = await authService.forgotPassword(forgotEmail);
      setIsLoading(false);
      if (res.success) {
        setInfoMessage('A password reset link has been sent to your email.');
        setForgotEmail('');
      } else {
        setError(res.message || 'Failed to send password reset email.');
      }
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'Failed to send password reset email.');
    }
  };

  // Quick Demo fast-track login presets
  const handleFastTrack = async (role) => {
    setError('');
    setInfoMessage('');
    setIsForgotPassword(false);
    setIsRegisteredNotice(false);
    setIsLoading(true);
    
    let res;
    if (role === 'candidate') {
      res = await loginUser('rahul', 'candidate', 'Frontend Developer', 'Student@123', false);
    } else if (role === 'mentor') {
      res = await loginUser('mentor', 'mentor', 'General HR Specialist', 'Mentor@123', false);
    } else if (role === 'admin') {
      res = await loginUser('admin', 'admin', 'General HR Specialist', 'Admin@123', false);
    }
    
    setIsLoading(false);
    if (res && !res.success) {
      setError(res.message || 'Demo login failed');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className={`min-h-screen relative flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      {/* Decorative Blur Orbs */}
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-brand-600/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none"></div>

      <div className="max-w-md w-full space-y-6 relative z-10 animate-fade-in">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-[0_0_20px_rgba(139,92,246,0.3)] mb-4">
            HR
          </div>
          <h2 className="font-display font-extrabold text-3xl tracking-tight">
            {isRegisteredNotice 
              ? 'Check Your Email' 
              : isForgotPassword 
                ? 'Reset Your Password' 
                : isRegister 
                  ? 'Create Your Account' 
                  : 'Welcome Back'}
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            {isRegisteredNotice
              ? 'Verify your email to get access'
              : isForgotPassword
                ? 'We will send a password reset link to your email'
                : isRegister
                  ? 'Join the ultimate placement readiness platform'
                  : 'Pick a role track or use a fast-track profile'}
          </p>
        </div>

        <GlassCard glow={true}>
          {/* Main Error Alert */}
          {error && (
            <div className="p-3 mb-4 text-xs bg-red-500/15 border border-red-500/20 text-red-400 rounded-lg flex items-center space-x-1.5">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Main Info / Success Alert */}
          {infoMessage && (
            <div className="p-3 mb-4 text-xs bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 rounded-lg flex items-center space-x-1.5">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* 1. Email Verification Notice Mode */}
          {isRegisteredNotice ? (
            <div className="space-y-6 text-center">
              <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex flex-col items-center">
                <Mail className="w-10 h-10 text-brand-400 mb-3 animate-pulse" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  A verification link has been sent to your email. Click on the button in the email to activate your profile.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-indigo-950/20 border border-indigo-500/10 text-slate-400 text-[10px] text-left flex items-start space-x-2">
                <Info className="w-3.5 h-3.5 text-indigo-400 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>Note:</strong> In this demo environment, if email sending parameters are not configured, you can find the link printed in the backend console logs.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsRegisteredNotice(false);
                  setIsRegister(false);
                  setError('');
                  setInfoMessage('');
                }}
                className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Login</span>
              </button>
            </div>
          ) : isForgotPassword ? (
            /* 2. Forgot Password Mode */
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className={`w-full text-xs pl-9 pr-3 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border-slate-800 text-white' 
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-brand-600 text-white py-3 rounded-lg text-xs font-semibold hover:bg-brand-500 transition-colors shadow-md shadow-brand-900/10 mt-2 flex items-center justify-center space-x-1 disabled:opacity-55"
              >
                {isLoading ? 'Sending Link...' : 'Send Reset Link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setError('');
                  setInfoMessage('');
                }}
                className="w-full mt-4 flex items-center justify-center space-x-1.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Login</span>
              </button>
            </form>
          ) : (
            /* 3. Normal Login / Register Mode */
            <div className="space-y-4">
              {/* Role Tabs */}
              {!isRegister && (
                <div className="flex border-b border-slate-850 dark:border-slate-800 pb-3.5 mb-5 gap-1">
                  {[
                    { id: 'candidate', label: 'Candidate' },
                    { id: 'mentor', label: 'Mentor/HR' },
                    { id: 'admin', label: 'Admin Panel' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setError('');
                        setInfoMessage('');
                      }}
                      className={`flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all ${
                        activeTab === tab.id
                          ? 'bg-brand-600 text-white shadow-md'
                          : theme === 'dark'
                            ? 'text-slate-400 hover:bg-slate-850 hover:text-white'
                            : 'text-slate-550 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {isRegister ? 'Full Name' : 'Email or Username'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={
                        isRegister 
                          ? 'Enter your full name'
                          : activeTab === 'candidate' 
                            ? 'Enter email or username (e.g. rahul@student.com)' 
                            : activeTab === 'mentor' 
                              ? 'Enter email or username (e.g. mentor@hireready.com)' 
                              : 'Enter email or username (e.g. admin@hireready.com)'
                      }
                      className={`w-full text-xs pl-9 pr-3 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {activeTab === 'candidate' && isRegister && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Target Professional Track
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                        <Briefcase className="w-4 h-4" />
                      </span>
                      <select
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className={`w-full text-xs pl-9 pr-3 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                          theme === 'dark' 
                            ? 'bg-slate-950 border-slate-800 text-white' 
                            : 'bg-slate-50 border-slate-200 text-slate-900'
                        }`}
                      >
                        <option value="Frontend Developer">Frontend Developer</option>
                        <option value="Fullstack Developer">Fullstack Developer</option>
                        <option value="Data Analyst">Data Analyst</option>
                        <option value="Product Manager">Product Manager</option>
                        <option value="General HR Specialist">General HR Specialist</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Access Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className={`w-full text-xs pl-9 pr-3 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  {!isRegister && (
                    <div className="flex justify-between items-center mt-1.5">
                      <span className="text-[10px] text-slate-500">
                        Password must be at least 6 characters.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setError('');
                          setInfoMessage('');
                        }}
                        className="text-[10.5px] text-brand-400 hover:text-brand-300 font-semibold hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-brand-600 text-white py-3 rounded-lg text-xs font-semibold hover:bg-brand-500 transition-colors shadow-md shadow-brand-900/10 mt-2 flex items-center justify-center space-x-1 disabled:opacity-55"
                >
                  {isLoading ? 'Processing...' : isRegister ? 'Register' : 'Log In'} As {activeTab.toUpperCase()}
                </button>
              </form>

              {/* Google OAuth Button */}
              {!isRegister && (
                <div className="mt-4 pt-2">
                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-slate-800/10 dark:border-slate-800"></div>
                    <span className="flex-shrink mx-4 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Or continue with</span>
                    <div className="flex-grow border-t border-slate-800/10 dark:border-slate-800"></div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      window.location.href = 'http://localhost:5000/api/auth/google';
                    }}
                    className={`w-full py-3 px-4 rounded-lg border flex items-center justify-center space-x-2 text-xs font-semibold transition-all duration-200 mt-2 ${
                      theme === 'dark'
                        ? 'border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-white'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.1.85-1.11 2.53l3.43 2.66c2-1.84 3.73-5.54 3.73-7.04z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.43-2.66c-1 .67-2.28 1.07-3.53 1.07-2.73 0-5.05-1.85-5.88-4.33H1.72v2.76C3.7 20.09 7.54 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M6.12 15.17A7.17 7.17 0 0 1 5.7 12c0-.79.13-1.57.38-2.33V6.91H1.72A11.95 11.95 0 0 0 0 12c0 1.92.45 3.74 1.25 5.37l4.87-3.7z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.92 11.92 0 0 0 12 0C7.54 0 3.7 3.91 1.72 8.09l4.87 3.75c.83-2.48 3.15-4.34 5.88-4.34z"
                      />
                    </svg>
                    Continue with Google
                  </button>
                </div>
              )}

              {/* Developer Fast-Track Segment */}
              <div className="mt-6 border-t border-slate-850 pt-5 dark:border-slate-850/60">
                <div className="flex items-center space-x-1.5 text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-3 justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                  <span>Developer Quick Demo Fast-Track</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFastTrack('candidate')}
                    className={`py-2 text-[10px] font-bold rounded-md transition-all border ${
                      theme === 'dark'
                        ? 'border-blue-500/20 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'
                        : 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100'
                    }`}
                  >
                    Candidate Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFastTrack('mentor')}
                    className={`py-2 text-[10px] font-bold rounded-md transition-all border ${
                      theme === 'dark'
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                    }`}
                  >
                    Mentor Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFastTrack('admin')}
                    className={`py-2 text-[10px] font-bold rounded-md transition-all border ${
                      theme === 'dark'
                        ? 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                        : 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    Admin Demo
                  </button>
                </div>
              </div>

              <div className="text-center mt-5">
                <button
                  onClick={() => {
                    setIsRegister(!isRegister);
                    setActiveTab('candidate');
                    setError('');
                    setInfoMessage('');
                  }}
                  className="text-xs text-brand-400 hover:underline transition-all font-semibold"
                >
                  {isRegister ? 'Already have an account? Log In' : "Don't have an account? Join Free"}
                </button>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
