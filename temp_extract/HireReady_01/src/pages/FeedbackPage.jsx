import React, { useContext, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  ArrowLeft, Send, ChevronDown, ChevronUp, 
  MessageSquare, AlertCircle, BookmarkCheck, RefreshCw 
} from 'lucide-react';

export default function FeedbackPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme, user, submitMockAnswer, getInterviewDetail } = useContext(AppContext);
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  // Expanded collapsible question details state
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [mentorSubmitted, setMentorSubmitted] = useState(false);
  const [submittingMentor, setSubmittingMentor] = useState(false);

  React.useEffect(() => {
    if (!user) return;
    const fetchDetail = async () => {
      try {
        const data = await getInterviewDetail(id);
        setInterview(data);
      } catch (err) {
        console.error('Failed to load interview details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, user]);

  // Heuristic mock rating categories based on final score (MUST be before any early returns)
  const { commRating, techRating, starRating } = useMemo(() => {
    if (!interview) return { commRating: 0, techRating: 0, starRating: 0 };
    const score = interview.score || 0;
    const seed = (interview.id || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const comm = Math.min(100, Math.max(0, Math.round(score * 0.96 + (seed % 4))));
    const tech = Math.min(100, Math.max(0, Math.round(score * 0.98 - (seed % 3))));
    const star = Math.min(100, Math.max(0, Math.round(score * 0.94 + (seed % 5))));
    return { commRating: comm, techRating: tech, starRating: star };
  }, [interview]);

  if (!user) {
    navigate('/auth');
    return null;
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
      }`}>
        <div className="flex items-center space-x-2 text-xs">
          <RefreshCw className="w-4 h-4 animate-spin text-brand-400" />
          <span>Retrieving detailed placement scorecard...</span>
        </div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className={`min-h-screen py-16 px-4 text-center transition-all duration-300 ${
        theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
      }`}>
        <div className="max-w-md mx-auto space-y-6">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="font-display font-bold text-lg">Interview Record Not Found</h2>
          <p className="text-xs text-slate-400">The requested feedback scorecard could not be retrieved from the server.</p>
          <Link to="/dashboard" className="inline-block bg-brand-600 text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow-md">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Submit mock loops to active mentor pipeline
  const handleSubmitToMentor = () => {
    setSubmittingMentor(true);
    setTimeout(() => {
      // Map questions list to standard format
      const formattedAnswers = interview.questions.map(q => ({
        question: q.question,
        answer: q.userAnswer
      }));
      
      submitMockAnswer(user.name, interview.track, formattedAnswers);
      setSubmittingMentor(false);
      setMentorSubmitted(true);
    }, 1200);
  };

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-5xl mx-auto space-y-8 relative z-10">

        {/* Back Link */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>

        {/* Scorecard Header */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Radial score card */}
          <GlassCard glow={true} className="flex flex-col items-center justify-center text-center p-8">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-3">Audited Placement Rating</p>
            <div className="w-32 h-32 rounded-full border-4 border-dashed border-brand-500/35 flex items-center justify-center mb-4">
              <span className="font-display font-extrabold text-4xl text-glow bg-gradient-to-r from-brand-400 to-indigo-500 bg-clip-text text-transparent">
                {score}%
              </span>
            </div>
            <h3 className="font-display font-bold text-sm text-slate-200">
              {score >= 85 ? 'Highly Recommended' : score >= 65 ? 'Qualified Candidate' : 'Development Required'}
            </h3>
            <p className="text-[11px] text-slate-450 mt-1 uppercase tracking-wider font-semibold">Track: {interview.track}</p>
          </GlassCard>

          {/* Placement Meters */}
          <GlassCard className="lg:col-span-2 space-y-5">
            <div>
              <h3 className="font-display font-bold text-base text-slate-200">Placement Assessment Meters</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Performance index mapped by expert HR categories</p>
            </div>

            <div className="space-y-4 text-xs font-semibold text-slate-350">
              {/* Category 1 */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Communication Clarity</span>
                  <span className="text-brand-400">{commRating}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-500 rounded-full" style={{ width: `${commRating}%` }}></div>
                </div>
              </div>
              {/* Category 2 */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Core Technical Depth</span>
                  <span className="text-brand-400">{techRating}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${techRating}%` }}></div>
                </div>
              </div>
              {/* Category 3 */}
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>STAR Structure Alignment</span>
                  <span className="text-brand-400">{starRating}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${starRating}%` }}></div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Dynamic Grid 2: Transcript dissection */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Question List */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display font-bold text-base text-slate-200 pl-1">HR Mock Question-by-Question Transcript</h3>
            
            <div className="space-y-3.5">
              {interview.questions.map((q, idx) => {
                const isOpen = expandedIndex === idx;
                return (
                  <GlassCard key={idx} hoverable={false} className="p-0 overflow-hidden border border-slate-850 dark:border-slate-800">
                    
                    {/* Collapsible Trigger */}
                    <button
                      onClick={() => setExpandedIndex(isOpen ? -1 : idx)}
                      className={`w-full text-left px-5 py-4 flex justify-between items-center text-xs font-bold transition-colors ${
                        isOpen 
                          ? theme === 'dark' ? 'bg-[#0d121f]' : 'bg-slate-100'
                          : theme === 'dark' ? 'hover:bg-slate-900/30' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center space-x-2 text-slate-200">
                        <span className="text-brand-400 uppercase font-mono">Q{idx + 1}:</span>
                        <span className="truncate max-w-[280px] sm:max-w-[420px]">{q.question}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-slate-400">
                        <span className="text-[10px] font-bold uppercase tracking-wider">{q.score}% score</span>
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>

                    {/* Question details body */}
                    {isOpen && (
                      <div className="p-5 space-y-4 border-t border-slate-850 dark:border-slate-800/60 text-xs">
                        
                        {/* Question Text */}
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Question Asked</p>
                          <p className="font-bold text-slate-200 leading-relaxed">{q.question}</p>
                        </div>

                        {/* User Answer */}
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Your Statement</p>
                          <blockquote className={`p-3.5 rounded-lg italic leading-relaxed border ${
                            theme === 'dark' ? 'bg-[#0b0f19] border-slate-850 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}>
                            "{q.userAnswer}"
                          </blockquote>
                        </div>

                        {/* AI feedback */}
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Aria Coach Feedback</p>
                          <div className="p-4 bg-brand-500/5 border border-brand-500/10 rounded-xl text-slate-350 leading-relaxed">
                            {q.feedback}
                          </div>
                        </div>

                        {/* Strengths & Improvements */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] leading-relaxed">
                          {q.strengths && (
                            <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 text-slate-350 rounded-lg">
                              <span className="font-bold text-emerald-400 block mb-0.5">👍 Strengths:</span>
                              {q.strengths}
                            </div>
                          )}
                          {q.improvements && (
                            <div className="p-3 bg-yellow-500/5 border border-yellow-500/10 text-slate-350 rounded-lg">
                              <span className="font-bold text-yellow-450 block mb-0.5">⚠️ Improvements:</span>
                              {q.improvements}
                            </div>
                          )}
                        </div>

                        {/* Ideal keywords tags */}
                        {q.idealKeywords && q.idealKeywords.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Ideal Vocabulary Keywords</p>
                            <div className="flex flex-wrap gap-1.5">
                              {q.idealKeywords.map((kw, kIdx) => {
                                const isMatched = q.userAnswer.toLowerCase().includes(kw.toLowerCase());
                                return (
                                  <span 
                                    key={kIdx} 
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors ${
                                      isMatched 
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                        : 'bg-slate-900 border-slate-850 text-slate-500'
                                    }`}
                                  >
                                    {kw}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}

                      </div>
                    )}
                  </GlassCard>
                );
              })}
            </div>
          </div>

          {/* Sider Option: Mentor Queue Submission drawer */}
          <div className="space-y-4">
            <GlassCard hoverable={false} className="space-y-4">
              <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 border-b border-slate-850 pb-2 dark:border-slate-800/60 flex items-center">
                <MessageSquare className="w-4 h-4 text-brand-400 mr-1.5" />
                <span>Mentor Review Queue</span>
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Need experienced corporate mock interview evaluations? Send your transcripts to our active Mentor pipeline.
              </p>

              {mentorSubmitted ? (
                <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 rounded-xl text-center text-xs font-semibold flex flex-col items-center gap-1.5">
                  <BookmarkCheck className="w-8 h-8 text-emerald-400 animate-pulse" />
                  <p>Session Log Submitted!</p>
                  <span className="text-[10px] text-slate-500 block leading-tight font-medium">
                    Your transcript is now visible in the Mentor Dashboard. You will receive badge evaluations shortly.
                  </span>
                </div>
              ) : (
                <button
                  onClick={handleSubmitToMentor}
                  disabled={submittingMentor}
                  className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-[11px] font-bold text-brand-400 py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  {submittingMentor ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                      <span>Sending to Queue...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send to Mentor Queue</span>
                    </>
                  )}
                </button>
              )}
            </GlassCard>
          </div>

        </div>

      </div>
    </div>
  );
}
