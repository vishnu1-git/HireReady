import React, { useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { authService } from '../services/authService';
import GlassCard from '../components/ui/GlassCard';
import { Lock, CheckCircle, ShieldAlert, ArrowLeft, Loader2 } from 'lucide-react';

export default function ResetPassword() {
  const { theme } = useContext(AppContext);
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState('input'); // input, success, loading
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setStatus('loading');

    try {
      const res = await authService.resetPassword(token, password);
      if (res.success) {
        setStatus('success');
        setSuccessMessage(res.message || 'Password updated successfully! You can now log in.');
      } else {
        setStatus('input');
        setError(res.message || 'Failed to reset password. The token may be invalid or expired.');
      }
    } catch (err) {
      setStatus('input');
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className={`min-h-screen relative flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-55 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-brand-600/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-indigo-650/10 blur-[100px] pointer-events-none"></div>

      <div className="max-w-md w-full space-y-6 relative z-10 animate-fade-in">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg mb-4">
            HR
          </div>
          <h2 className="font-display font-extrabold text-3xl tracking-tight">
            Set New Password
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Please enter your new access password below
          </p>
        </div>

        <GlassCard glow={status === 'success'}>
          {error && (
            <div className="p-3 mb-4 text-xs bg-red-500/15 border border-red-500/20 text-red-400 rounded-lg flex items-center space-x-1.5">
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {status === 'success' ? (
            <div className="py-6 flex flex-col items-center space-y-4 animate-fade-in text-center">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                <CheckCircle className="w-12 h-12" />
              </div>
              <h3 className="text-lg font-bold">Password Reset Complete</h3>
              <p className="text-xs text-slate-400 px-4 leading-relaxed">
                {successMessage}
              </p>
              
              <button
                onClick={() => navigate('/auth')}
                className="mt-6 w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-1.5"
              >
                <span>Go to Login</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full text-xs pl-9 pr-3 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border-slate-800 text-white' 
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
                disabled={status === 'loading'}
                className="w-full bg-brand-600 text-white py-3 rounded-lg text-xs font-semibold hover:bg-brand-500 transition-colors shadow-md shadow-brand-900/10 mt-2 flex items-center justify-center space-x-1.5 disabled:opacity-50"
              >
                {status === 'loading' && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Update Password</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="w-full mt-4 flex items-center justify-center space-x-1.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Cancel & Back to Login</span>
              </button>
            </form>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
