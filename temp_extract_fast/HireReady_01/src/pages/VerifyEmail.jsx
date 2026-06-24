import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { authService } from '../services/authService';
import GlassCard from '../components/ui/GlassCard';
import { CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';

export default function VerifyEmail() {
  const { theme } = useContext(AppContext);
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const doVerification = async () => {
      try {
        const res = await authService.verifyEmail(token);
        if (res.success) {
          setStatus('success');
          setMessage(res.message || 'Your email has been verified successfully.');
        } else {
          setStatus('error');
          setMessage(res.message || 'Verification link is invalid or expired.');
        }
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'Verification failed. Please try again.');
      }
    };
    
    if (token) {
      doVerification();
    } else {
      setStatus('error');
      setMessage('No verification token provided.');
    }
  }, [token]);

  return (
    <div className={`min-h-screen relative flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-brand-600/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-indigo-650/10 blur-[100px] pointer-events-none"></div>

      <div className="max-w-md w-full space-y-6 relative z-10 text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg mb-4">
          HR
        </div>
        
        <GlassCard glow={status === 'success'}>
          {status === 'verifying' && (
            <div className="py-8 flex flex-col items-center space-y-4">
              <Loader2 className="w-12 h-12 text-brand-500 animate-spin" />
              <h3 className="text-lg font-bold">Verifying Your Email</h3>
              <p className="text-xs text-slate-400">Please hold on while we secure your account details...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-6 flex flex-col items-center space-y-4 animate-fade-in">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                <CheckCircle className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-100 dark:text-white">Verification Complete</h3>
              <p className="text-xs text-slate-400 leading-relaxed px-4">
                {message || 'Your email was successfully verified. You can now access your candidate dashboard and begin preparing.'}
              </p>
              
              <button
                onClick={() => navigate('/auth')}
                className="mt-6 w-full py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all flex items-center justify-center space-x-1.5"
              >
                <span>Proceed to Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {status === 'error' && (
            <div className="py-6 flex flex-col items-center space-y-4 animate-fade-in">
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full">
                <XCircle className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-100 dark:text-white">Verification Failed</h3>
              <p className="text-xs text-red-400/80 leading-relaxed px-4">
                {message || 'The email verification link is expired, invalid, or has already been used.'}
              </p>
              
              <button
                onClick={() => navigate('/auth')}
                className="mt-6 w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-all"
              >
                Go Back to Login
              </button>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
