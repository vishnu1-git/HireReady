import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  Award, Clock, CheckCircle, AlertTriangle, ArrowLeft, 
  ArrowRight, RefreshCw, Bookmark, Sparkles, LogOut, Check, X 
} from 'lucide-react';

export default function AptitudeTest() {
  const { theme, user, aptitudeHistory, addAptitudeRecord, generateAptitudeTest, submitAptitudeTest } = useContext(AppContext);
  const navigate = useNavigate();

  // Test setup phase
  const [activeCategory, setActiveCategory] = useState(null); // Quantitative, Logical, Verbal
  const [activeQuizQuestions, setActiveQuizQuestions] = useState([]);
  const [testId, setTestId] = useState(null);
  
  // Test active phase
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionIdx: optionIdx }
  const [flaggedQuestions, setFlaggedQuestions] = useState({}); // { questionIdx: boolean }
  
  // Timers
  const [timeLeft, setTimeLeft] = useState(300); // 5 mins in seconds
  const timerRef = useRef(null);

  // Score display phase
  const [finished, setFinished] = useState(false);
  const [scoreSummary, setScoreSummary] = useState(null);

  const handleSubmitQuiz = async (isAuto = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    const labelMapping = ['A', 'B', 'C', 'D'];
    const answersPayload = activeQuizQuestions.map((q, idx) => {
      const userChoiceIndex = selectedAnswers[idx];
      const selectedOption = userChoiceIndex !== undefined ? labelMapping[userChoiceIndex] : null;
      return {
        questionId: q.id,
        selectedOption,
        timeTakenSeconds: Math.round((300 - timeLeft) / activeQuizQuestions.length)
      };
    });

    const timeTakenSeconds = 300 - timeLeft;

    try {
      const dbCategory = activeCategory.toLowerCase();
      const res = await submitAptitudeTest(testId, answersPayload, dbCategory, 'medium', timeTakenSeconds);
      if (res.success && res.data && res.data.result) {
        const result = res.data.result;

        const reviewDetails = activeQuizQuestions.map((q, idx) => {
          const userChoice = selectedAnswers[idx];
          const isCorrect = userChoice === q.correctIndex;
          
          return {
            question: q.question,
            options: q.options,
            userIndex: userChoice,
            correctIndex: q.correctIndex,
            isCorrect,
            explanation: q.explanation
          };
        });

        setScoreSummary({
          score: result.score * 20, // scale to 100 (assuming 5 questions)
          correct: result.correct,
          total: result.totalQuestions,
          reviews: reviewDetails,
          autoSubmitted: isAuto
        });
        setFinished(true);
      }
    } catch (err) {
      console.error('Failed to submit test to backend:', err);
    }
  };

  const handleQuizAutoSubmit = () => {
    handleSubmitQuiz(true);
  };

  // Route guard
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Handle active countdown timer
  useEffect(() => {
    if (!started || finished) return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleQuizAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [started, finished]);

  const handleStartQuiz = async (category) => {
    setActiveCategory(category);
    setSelectedAnswers({});
    setFlaggedQuestions({});
    setTimeLeft(300);
    setCurrentIdx(0);
    setFinished(false);

    try {
      const testData = await generateAptitudeTest(category);
      if (testData) {
        setTestId(testData.testId);
        setActiveQuizQuestions(testData.questions);
        setStarted(true);
      }
    } catch (err) {
      console.error('Failed to start test from backend:', err);
    }
  };

  const handleSelectOption = (optIdx) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentIdx]: optIdx
    }));
  };

  const handleToggleFlag = () => {
    setFlaggedQuestions(prev => ({
      ...prev,
      [currentIdx]: !prev[currentIdx]
    }));
  };

  // Helper to format time
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  if (!user) return null;

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-55 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-5xl mx-auto space-y-8 relative z-10">

        {/* Header */}
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl">Aptitude & Verbal Arena</h1>
          <p className="text-slate-400 text-xs mt-1">
            Build quantitative speeds and verify logical reasoning depths. Simulates competitive exam environments.
          </p>
        </div>

        {!started && !finished ? (
          /* QUIZ SETUP CATEGORIES SELECTION PHASE */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  id: 'Quantitative',
                  title: 'Quantitative Ability',
                  desc: 'Formulas, time-distance calculations, pipe fills, logarithmic scales, and prime rates.',
                  color: 'border-brand-500/20 text-brand-400 bg-brand-600/5'
                },
                {
                  id: 'Logical',
                  title: 'Logical Reasoning',
                  desc: 'Letter patterns, bloodline mapping, numerical series deductions, and semantic logic statements.',
                  color: 'border-indigo-500/20 text-indigo-400 bg-indigo-600/5'
                },
                {
                  id: 'Verbal',
                  title: 'Verbal Ability',
                  desc: 'Synonyms and antonymous lookups, grammar error identification, spelling checks, and fillers.',
                  color: 'border-cyan-500/20 text-cyan-400 bg-cyan-600/5'
                }
              ].map(cat => {
                const attempts = aptitudeHistory.filter(h => h.category === cat.id);
                const maxScore = attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : null;

                return (
                  <GlassCard key={cat.id} className="flex flex-col h-full hover:-translate-y-1 transition-all duration-300">
                    <div className="flex-1 space-y-3">
                      <div className={`p-2 w-fit rounded-lg border text-xs font-bold ${cat.color}`}>
                        {cat.title}
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed">{cat.desc}</p>
                      
                      {maxScore !== null && (
                        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                          Best Score: <span className="text-emerald-400">{maxScore}%</span> ({attempts.length} attempts)
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleStartQuiz(cat.id)}
                      className="w-full bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold py-2.5 rounded-lg shadow-md mt-6 transition-all"
                    >
                      Begin Practice Quiz
                    </button>
                  </GlassCard>
                );
              })}
            </div>

            {/* Timed warning disclaimer */}
            <div className="bg-slate-900/10 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-850 dark:border-slate-800/40 text-[11px] leading-relaxed text-slate-400">
              <p className="font-bold text-slate-350 mb-1 flex items-center">
                <Clock className="w-4 h-4 text-brand-400 mr-1.5" />
                <span>Timed Practice Sessions</span>
              </p>
              Each topic contains **5 multiple-choice questions** preloaded. You will have **5 minutes** to submit. Toggling or closing the page will auto-submit choices. Explain summaries are displayed immediately upon submission.
            </div>
          </div>
        ) : started && !finished ? (
          /* ACTIVE TIMED QUIZ CONTROLLER VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
            
            {/* LEFT AREA: ACTIVE QUESTION VIEW */}
            <div className="lg:col-span-3 space-y-4">
              <GlassCard hoverable={false} className="space-y-6">
                
                {/* Timer strip */}
                <div className="flex justify-between items-center border-b border-slate-850 pb-4 dark:border-slate-800/60">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Question {currentIdx + 1} of {activeQuizQuestions.length}</span>
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-bold border ${
                    timeLeft < 60 
                      ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-pulse' 
                      : 'bg-[#0d1220] border-slate-850 text-brand-400'
                  }`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                </div>

                {/* Question */}
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-sm leading-relaxed text-slate-200">
                    {activeQuizQuestions[currentIdx]?.question}
                  </h3>

                  {/* Options */}
                  <div className="space-y-2.5">
                    {activeQuizQuestions[currentIdx]?.options.map((opt, idx) => {
                      const isSelected = selectedAnswers[currentIdx] === idx;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs font-medium transition-all ${
                            isSelected
                              ? 'bg-brand-600/10 border-brand-500/50 text-brand-400 shadow-[0_0_12px_rgba(139,92,246,0.15)]'
                              : theme === 'dark'
                                ? 'border-slate-850 hover:border-slate-700 bg-slate-900/30 text-slate-350'
                                : 'border-slate-200 hover:border-slate-300 bg-white text-slate-650'
                          }`}
                        >
                          <span className="inline-block w-5 h-5 rounded bg-slate-950/20 dark:bg-slate-900/60 text-center font-bold mr-2 text-[10px] uppercase leading-5">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center pt-4 border-t border-slate-850 dark:border-slate-800/60">
                  <button
                    onClick={handleToggleFlag}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                      flaggedQuestions[currentIdx]
                        ? 'border-yellow-500/20 bg-yellow-500/10 text-yellow-400'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{flaggedQuestions[currentIdx] ? 'Flagged for Review' : 'Flag Question'}</span>
                  </button>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentIdx === 0}
                      className="p-2 border border-slate-800 rounded-lg disabled:opacity-30 text-slate-400 hover:bg-slate-800"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    {currentIdx < activeQuizQuestions.length - 1 ? (
                      <button
                        onClick={() => setCurrentIdx(prev => prev + 1)}
                        className="p-2 border border-slate-800 rounded-lg text-slate-400 hover:bg-slate-800"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSubmitQuiz(false)}
                        className="bg-brand-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-brand-500 transition-colors shadow-md"
                      >
                        Submit Test
                      </button>
                    )}
                  </div>
                </div>

              </GlassCard>
            </div>

            {/* RIGHT AREA: QUESTION NAV GRID */}
            <div className="space-y-4">
              <GlassCard hoverable={false} className="space-y-4">
                <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 border-b border-slate-850 pb-2 dark:border-slate-800/60">Navigator Matrix</h4>
                
                <div className="grid grid-cols-5 gap-2">
                  {activeQuizQuestions.map((_, idx) => {
                    const isVisited = selectedAnswers[idx] !== undefined;
                    const isFlagged = flaggedQuestions[idx];
                    const isActive = currentIdx === idx;

                    return (
                      <button
                        key={idx}
                        onClick={() => setCurrentIdx(idx)}
                        className={`w-9 h-9 rounded-lg text-xs font-bold flex items-center justify-center border transition-all ${
                          isActive
                            ? 'bg-brand-600 border-brand-500 text-white'
                            : isFlagged
                              ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                              : isVisited
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                : 'border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="text-[10px] space-y-2 border-t border-slate-850 pt-3 dark:border-slate-800/60 text-slate-400">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-brand-500 block"></span>
                    <span>Active Selected</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-emerald-500/15 border border-emerald-500/30 block"></span>
                    <span>Completed Choices</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-yellow-500/15 border border-yellow-500/30 block"></span>
                    <span>Flagged for Review</span>
                  </div>
                </div>
              </GlassCard>
            </div>

          </div>
        ) : (
          /* POST-QUIZ SCORECARD AND REVIEW ANALYSIS PHASE */
          <div className="space-y-6">
            
            {/* Top Score banner */}
            <GlassCard glow={true} className="flex flex-col sm:flex-row items-center justify-between p-6 gap-4">
              <div className="flex items-center space-x-4 text-xs">
                <div className="w-12 h-12 rounded-xl bg-brand-600/10 border border-brand-500/20 text-brand-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-lg text-slate-200">Practice Quiz Completed</h3>
                  <p className="text-slate-400 mt-0.5">
                    {scoreSummary.autoSubmitted 
                      ? '⚠️ Session Auto-Submitted: Time limit expired.' 
                      : `Category track: ${activeCategory} Ability`}
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Final Score</p>
                <p className="text-3xl font-display font-extrabold text-brand-400 mt-0.5">{scoreSummary.score}%</p>
                <span className="text-[10px] text-slate-500 font-bold">{scoreSummary.correct} / {scoreSummary.total} Correct answers</span>
              </div>
            </GlassCard>

            {/* Answer reviews list */}
            <div className="space-y-5">
              <h3 className="font-display font-bold text-base text-slate-200 pl-1">Explanatory Solution Sheets</h3>
              
              {scoreSummary.reviews.map((rev, idx) => (
                <GlassCard key={idx} hoverable={false} className="space-y-4 border border-slate-800">
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-xs font-semibold px-2 py-0.5 bg-slate-900 border border-slate-850 rounded text-slate-400">Q{idx + 1}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      rev.isCorrect 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                      {rev.isCorrect ? 'Correct Choice' : 'Incorrect Choice'}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold leading-relaxed text-slate-200">{rev.question}</h4>

                  {/* Options review */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {rev.options.map((opt, oIdx) => {
                      const isCorrectOpt = oIdx === rev.correctIndex;
                      const isUserOpt = oIdx === rev.userIndex;
                      
                      return (
                        <div 
                          key={oIdx} 
                          className={`p-3 rounded-lg border flex items-center justify-between ${
                            isCorrectOpt 
                              ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                              : isUserOpt 
                                ? 'bg-red-500/5 border-red-500/20 text-red-400' 
                                : theme === 'dark'
                                  ? 'border-slate-850 bg-slate-900/10 text-slate-400'
                                  : 'border-slate-200 bg-slate-50 text-slate-600'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrectOpt ? <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 ml-2" /> : isUserOpt ? <X className="w-3.5 h-3.5 text-red-400 flex-shrink-0 ml-2" /> : null}
                        </div>
                      );
                    })}
                  </div>

                  {/* Mathematical solution logic */}
                  <div className={`p-4 rounded-xl text-[11px] leading-relaxed border ${
                    theme === 'dark' ? 'bg-[#0a0f19] border-slate-850 text-slate-350' : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}>
                    <p className="font-bold text-brand-400 mb-1">📐 Dynamic Mathematical Rationale:</p>
                    {rev.explanation}
                  </div>

                </GlassCard>
              ))}
            </div>

            {/* Back action */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all"
              >
                Return to Dashboard
              </button>
              <button
                onClick={() => {
                  setStarted(false);
                  setFinished(false);
                  setScoreSummary(null);
                }}
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-900/10 transition-all"
              >
                Take Another Quiz
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
