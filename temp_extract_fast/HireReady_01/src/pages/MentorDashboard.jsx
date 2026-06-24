import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  Users, MessageSquare, Award, AlertCircle, Sparkles, 
  CheckCircle, ShieldAlert, Star, Send, PlusCircle, Check 
} from 'lucide-react';

export default function MentorDashboard() {
  const { theme, user, studentGradings, gradeStudentSubmission, getInterviewDetail } = useContext(AppContext);
  const navigate = useNavigate();

  // Active student grading session state
  const [selectedSub, setSelectedSub] = useState(null);
  const [gradeScore, setGradeScore] = useState(85);
  const [feedbackText, setFeedbackText] = useState('');
  const [badgeAwarded, setBadgeAwarded] = useState('Technical Star');
  
  // Guard routing & redirect non-mentors
  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.role === 'candidate') {
      navigate('/dashboard');
    } else if (user.role === 'admin') {
      navigate('/admin');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'mentor') return null;

  const handleSelectSub = async (sub) => {
    setSelectedSub(sub);
    setGradeScore(sub.rating || 85);
    setFeedbackText(sub.feedback || '');
    
    if (!sub.recordedAnswers || sub.recordedAnswers.length === 0) {
      try {
        const detail = await getInterviewDetail(sub.id);
        if (detail) {
          sub.recordedAnswers = detail.questions.map(q => ({
            question: q.question,
            answer: q.userAnswer
          }));
          setSelectedSub({ ...sub });
        }
      } catch (err) {
        console.error('Failed to load candidate transcript:', err);
      }
    }
  };

  const handleGradeSubmit = (e) => {
    e.preventDefault();
    if (!feedbackText.trim() || !selectedSub) return;

    // Grade via context state engine
    gradeStudentSubmission(selectedSub.id, gradeScore, feedbackText, badgeAwarded);
    
    // Close evaluation modal
    setSelectedSub(null);
    setFeedbackText('');
    setGradeScore(85);
  };

  // Stats averages
  const pendingCount = studentGradings.filter(s => s.status === 'Pending').length;
  const gradedCount = studentGradings.filter(s => s.status === 'Graded').length;

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">

        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-4 dark:border-slate-800/60">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">Mentor Evaluator Portal</h1>
            <p className="text-slate-400 text-xs mt-1">Review student mock submissions, leave constructive critiques, and award digital encouragement credentials.</p>
          </div>
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-brand-400">
            <Sparkles className="w-4 h-4 text-glow" />
            <span>Mentor Session</span>
          </div>
        </div>

        {/* Statistics grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard hoverable={false} className="p-4 flex items-center space-x-4">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 text-yellow-400 flex items-center justify-center border border-yellow-500/20">
              <AlertCircle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Pending Reviews</span>
              <p className="text-2xl font-display font-extrabold mt-1">{pendingCount} in Queue</p>
            </div>
          </GlassCard>

          <GlassCard hoverable={false} className="p-4 flex items-center space-x-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Graded Assessments</span>
              <p className="text-2xl font-display font-extrabold mt-1">{gradedCount} Completed</p>
            </div>
          </GlassCard>

          <GlassCard hoverable={false} className="p-4 flex items-center space-x-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <Star className="w-5 h-5 text-glow" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Encouragements Sent</span>
              <p className="text-2xl font-display font-extrabold mt-1">{gradedCount} Credentials</p>
            </div>
          </GlassCard>
        </div>

        {/* Dynamic student queue grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Submissions Queue Table */}
          <GlassCard className="lg:col-span-2 space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-slate-200">Mock Submissions Queue</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Select a candidate's file below to grade their recorded transcript</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b text-slate-400 font-bold uppercase tracking-wider ${
                    theme === 'dark' ? 'border-slate-850' : 'border-slate-100'
                  }`}>
                    <th className="pb-2.5">Candidate Name</th>
                    <th className="pb-2.5">Mock Track</th>
                    <th className="pb-2.5">Submitted Date</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {studentGradings.map((sub) => (
                    <tr 
                      key={sub.id} 
                      className={`border-b group hover:bg-slate-900/10 dark:hover:bg-slate-900/40 ${
                        theme === 'dark' ? 'border-slate-850' : 'border-slate-100'
                      }`}
                    >
                      <td className="py-3.5 font-semibold text-slate-200">{sub.studentName}</td>
                      <td className="py-3.5 text-slate-400">{sub.track}</td>
                      <td className="py-3.5 text-slate-400">{sub.date}</td>
                      <td className="py-3.5">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                          sub.status === 'Pending' 
                            ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleSelectSub(sub)}
                          className={`inline-flex items-center space-x-0.5 text-brand-400 hover:text-brand-300 font-bold ${
                            sub.status === 'Graded' ? 'opacity-60 hover:underline' : ''
                          }`}
                        >
                          <span>{sub.status === 'Graded' ? 'Edit Grade' : 'Grade File'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* ACTIVE EVALUATION TERMINAL DRAWER */}
          <div>
            {selectedSub ? (
              <GlassCard glow={true} className="space-y-5 relative">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-250">Candidate Transcript Audit</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Auditing: {selectedSub.studentName} ({selectedSub.track})</p>
                </div>

                {/* Question-Answer thread */}
                <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                  {selectedSub.recordedAnswers.map((item, idx) => (
                    <div key={idx} className="space-y-1.5 border-b border-slate-850 pb-3 last:border-0 dark:border-slate-800/40 text-[11px]">
                      <p className="font-bold text-slate-300 leading-relaxed">Q{idx + 1}: {item.question}</p>
                      <p className="italic text-slate-450 bg-slate-950/20 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-850 dark:border-slate-800/40">
                        "{item.answer}"
                      </p>
                    </div>
                  ))}
                </div>

                {/* Grade Input Form */}
                <form onSubmit={handleGradeSubmit} className="space-y-4 pt-3 border-t border-slate-850 dark:border-slate-800/60 text-xs">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1 text-slate-350">
                      <span>Select Score Rating</span>
                      <span className="text-brand-400">{gradeScore}% / 100</span>
                    </div>
                    <input
                      type="range" min="10" max="100" step="5"
                      value={gradeScore}
                      onChange={(e) => setGradeScore(Number(e.target.value))}
                      className="w-full accent-brand-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Award Digital Credential
                    </label>
                    <select
                      value={badgeAwarded}
                      onChange={(e) => setBadgeAwarded(e.target.value)}
                      className={`w-full text-xs px-2.5 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="Technical Star">Technical Star (Deep coding skills)</option>
                      <option value="Communication Prodigy">Communication Prodigy (Fluency & Clarity)</option>
                      <option value="Problem Solving Champion">Problem Solving Champion (STAR structuring)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Coaching Critique Review
                    </label>
                    <textarea
                      rows="3"
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Write constructive coaching notes..."
                      className={`w-full text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 border resize-none ${
                        theme === 'dark' 
                          ? 'bg-[#0b0f19] border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedSub(null)}
                      className="flex-1 px-4 py-2.5 border border-slate-800 hover:bg-slate-800 text-slate-400 rounded-lg text-xs font-bold transition-all text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!feedbackText.trim()}
                      className="flex-1 bg-brand-600 hover:bg-brand-500 text-white py-2.5 rounded-lg text-xs font-bold shadow-md transition-colors flex items-center justify-center space-x-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Grade</span>
                    </button>
                  </div>
                </form>
              </GlassCard>
            ) : (
              <GlassCard hoverable={false} className="text-center py-10 text-slate-500 text-xs">
                No active candidate transcript loaded. Click "Grade File" to audit statements.
              </GlassCard>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
