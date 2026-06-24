import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { generateQuestions, evaluateUserAnswer } from '../utils/aiEngine';
import GlassCard from '../components/ui/GlassCard';
import { 
  Briefcase, Camera, Mic, MicOff, CameraOff, Play, 
  Send, RefreshCw, Sparkles, CheckCircle2, ChevronRight, Video 
} from 'lucide-react';

export default function AIInterview() {
  const { theme, user, resumeData, addInterviewRecord } = useContext(AppContext);
  const navigate = useNavigate();

  // Settings phase
  const [track, setTrack] = useState('Frontend Development');
  const [started, setStarted] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questions, setQuestions] = useState([]);
  
  // Interview active phase
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [evaluationLogs, setEvaluationLogs] = useState([]);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [finishing, setFinishing] = useState(false);

  // Device status states
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(true);

  // Equalizer visual animation
  const [eqHeights, setEqHeights] = useState([10, 20, 15, 30, 8, 24, 18, 12]);
  
  // Timer for duration tracking
  const startTime = useRef(null);

  // Equalizer animation timer
  useEffect(() => {
    if (!started) return;
    const interval = setInterval(() => {
      if (micActive) {
        setEqHeights(prev => prev.map(() => Math.floor(Math.random() * 26) + 4));
      } else {
        setEqHeights(prev => prev.map(() => 4));
      }
    }, 120);
    return () => clearInterval(interval);
  }, [started, micActive]);

  // Route guard
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  const handleStartInterview = async () => {
    setLoadingQuestions(true);
    startTime.current = Date.now();
    
    const skillsList = resumeData?.skills || ['React', 'JavaScript', 'HTML/CSS'];
    try {
      const generated = await generateQuestions(track, skillsList, user?.geminiApiKey);
      setQuestions(generated);
      setStarted(true);
      
      // Inject Aria's opening
      setChatHistory([
        {
          sender: 'aria',
          text: `Welcome to your mock interview for the ${track} role. I have reviewed your profile, let's begin.\n\nFirst Question: ${generated[0]}`
        }
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (!userAnswer.trim() || submittingAnswer) return;

    const currentQuestion = questions[currentIdx];
    const answerToEvaluate = userAnswer;
    
    // Append user message
    setChatHistory(prev => [...prev, { sender: 'user', text: answerToEvaluate }]);
    setUserAnswer('');
    setSubmittingAnswer(true);

    try {
      // Evaluate answer via AI utility
      const evaluation = await evaluateUserAnswer(currentQuestion, answerToEvaluate, user?.geminiApiKey);
      
      setEvaluationLogs(prev => [...prev, {
        question: currentQuestion,
        userAnswer: answerToEvaluate,
        feedback: evaluation.feedback,
        score: evaluation.score,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        idealKeywords: evaluation.idealKeywords
      }]);

      // Move to next question or complete
      if (currentIdx < questions.length - 1) {
        const nextIdx = currentIdx + 1;
        setCurrentIdx(nextIdx);
        
        // Aria reviews answer briefly and asks next
        setChatHistory(prev => [...prev, {
          sender: 'aria',
          text: `Thank you. I have analyzed your response (Score: ${evaluation.score}%). Let's move to the next question:\n\n${questions[nextIdx]}`
        }]);
      } else {
        // Complete interview
        setFinishing(true);
        const minsTaken = Math.max(1, Math.round((Date.now() - startTime.current) / 60000));
        
        setTimeout(() => {
          // Average evaluation score
          const finalScoreLogs = [...evaluationLogs, {
            question: currentQuestion,
            userAnswer: answerToEvaluate,
            feedback: evaluation.feedback,
            score: evaluation.score,
            strengths: evaluation.strengths,
            improvements: evaluation.improvements,
            idealKeywords: evaluation.idealKeywords
          }];

          const sumScores = finalScoreLogs.reduce((sum, item) => sum + item.score, 0);
          const finalScore = Math.round(sumScores / finalScoreLogs.length);

          const interviewId = addInterviewRecord(track, finalScoreLogs, finalScore, minsTaken);
          navigate(`/feedback/${interviewId}`);
        }, 1800);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingAnswer(false);
    }
  };

  if (!user) return null;

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">

        {/* HEADER TRACKER */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-4 dark:border-slate-800/60">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">AI HR Interview Room</h1>
            <p className="text-slate-400 text-xs mt-1">Practice realistic question loops and get instant score evaluations.</p>
          </div>
          {started && (
            <div className="px-3 py-1.5 rounded-lg bg-brand-600/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-wider flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> Question {currentIdx + 1} of 3
            </div>
          )}
        </div>

        {!started ? (
          /* TRACK SELECTION PHASE */
          <GlassCard glow={true} className="max-w-xl mx-auto p-8 space-y-6 text-center">
            <Video className="w-12 h-12 text-brand-400 mx-auto animate-float" />
            
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-slate-200">Set Up Your Mock Session</h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                Aria will generate 3 customized interview questions based on your parsed resume and your target career track.
              </p>
            </div>

            <div className="text-left space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Select Mock Interview Track
                </label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className={`w-full text-xs px-3.5 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                    theme === 'dark' 
                      ? 'bg-slate-950 border-slate-800 text-white' 
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="Frontend Development">Frontend Development (React, JS, HTML/CSS)</option>
                  <option value="Fullstack Development">Fullstack Development (Node.js, DBs, Architectures)</option>
                  <option value="Data Analyst">Data Analyst (Python, SQL, Analytics, Pandas)</option>
                  <option value="Product Management">Product Management (Roadmaps, Metrics, Engagement)</option>
                  <option value="General HR">General HR (STAR method, teamwork, core soft-skills)</option>
                </select>
              </div>

              {/* Specs disclaimer */}
              <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-lg text-[10px] leading-relaxed text-slate-400 flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                <span>
                  {resumeData 
                    ? "✨ Highly Personalized: We detected your uploaded resume! Questions will automatically incorporate your specific skills." 
                    : "💡 Tip: Upload your resume in the Resume Scanner first to receive highly customized skill questions."}
                </span>
              </div>
            </div>

            <button
              onClick={handleStartInterview}
              disabled={loadingQuestions}
              className="w-full bg-brand-600 text-white py-3 rounded-lg text-xs font-semibold hover:bg-brand-500 disabled:opacity-50 transition-colors shadow-md shadow-brand-900/10 flex items-center justify-center space-x-1"
            >
              {loadingQuestions ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                  <span>Configuring Interview Track...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white mr-1.5" />
                  <span>Start Interview Simulation</span>
                </>
              )}
            </button>
          </GlassCard>
        ) : (
          /* ACTIVE INTERVIEW PHASE */
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            
            {/* LEFT PANE: WEBCAM CONTROLLER MOCK */}
            <div className="lg:col-span-2 space-y-4">
              <GlassCard hoverable={false} className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900/90 border border-slate-800 flex items-center justify-center">
                
                {cameraActive ? (
                  /* Camera active: show tech grids + overlays */
                  <div className="absolute inset-0 webcam-grid flex flex-col justify-between p-4 z-10">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold tracking-widest text-red-500 uppercase flex items-center">
                        <span className="w-2.5 h-2.5 bg-red-500 rounded-full mr-1.5 animate-pulse"></span>
                        • RECORDING ACTIVE
                      </span>
                      <span className="text-[9px] px-2 py-0.5 bg-slate-950/70 text-slate-300 rounded font-mono uppercase">
                        fps: 30
                      </span>
                    </div>

                    {/* Technical camera lens grid */}
                    <div className="w-16 h-16 border-2 border-slate-700/20 rounded-full border-dashed mx-auto flex items-center justify-center self-center">
                      <Camera className="w-6 h-6 text-slate-700/30" />
                    </div>

                    {/* Equalizer Waveform bouncing visually */}
                    <div className="flex items-end justify-center space-x-1 h-8">
                      {eqHeights.map((h, i) => (
                        <div 
                          key={i} 
                          className="w-1.5 bg-brand-500 rounded-t transition-all duration-100" 
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Camera disabled */
                  <div className="text-center space-y-2 text-slate-500 z-10">
                    <CameraOff className="w-10 h-10 mx-auto" />
                    <p className="text-xs font-semibold">Webcam Feed Paused</p>
                  </div>
                )}

                {/* Simulated Webcam Stream background canvas */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#0b0f19] to-indigo-950/50 z-0"></div>
              </GlassCard>

              {/* Hardware Toggles strip */}
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setCameraActive(!cameraActive)}
                  className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    cameraActive 
                      ? 'border-slate-800 bg-slate-900/50 text-slate-350 hover:bg-slate-800' 
                      : 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                  }`}
                >
                  {cameraActive ? (
                    <>
                      <Camera className="w-4 h-4" />
                      <span>Disable Video</span>
                    </>
                  ) : (
                    <>
                      <CameraOff className="w-4 h-4" />
                      <span>Enable Video</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setMicActive(!micActive)}
                  className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    micActive 
                      ? 'border-slate-800 bg-slate-900/50 text-slate-350 hover:bg-slate-800' 
                      : 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                  }`}
                >
                  {micActive ? (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Mute Mic</span>
                    </>
                  ) : (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>Unmute Mic</span>
                    </>
                  )}
                </button>
              </div>

              {/* Guidance disclaimer */}
              <div className="bg-slate-900/10 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-850 dark:border-slate-800/40 text-[11px] leading-relaxed text-slate-400">
                <p className="font-bold text-slate-300 mb-1">🎤 Simulated Webcam and Voice Recorder</p>
                To avoid high browser permission barriers and system differences, this premium mock captures your answers via high-speed text input while displaying active waveform recording indicators. Make sure your tone is highly structured!
              </div>
            </div>

            {/* RIGHT PANE: BOT CHAT ROOM TERMINAL */}
            <div className="lg:col-span-3">
              <GlassCard hoverable={false} className="flex flex-col h-[460px] relative">
                
                {finishing ? (
                  /* FINISHING CALCULATING STATE */
                  <div className="absolute inset-0 bg-[#0c1220]/90 backdrop-blur-md z-25 flex flex-col items-center justify-center p-6 text-center">
                    <RefreshCw className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
                    <h3 className="font-display font-bold text-base text-slate-200">Calculating Overall Placement score</h3>
                    <p className="text-slate-400 text-[11px] max-w-xs mt-1">Aria is compiling answer metrics, keyword match densities, and structural improvements...</p>
                  </div>
                ) : null}

                {/* Messages feed */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
                  {chatHistory.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex flex-col max-w-[85%] text-xs leading-relaxed ${
                        msg.sender === 'user' 
                          ? 'self-end ml-auto bg-brand-600 text-white rounded-2xl rounded-tr-none p-3.5 shadow-md shadow-brand-900/10' 
                          : 'self-start bg-slate-900 border border-slate-800 text-slate-200 rounded-2xl rounded-tl-none p-3.5'
                      }`}
                    >
                      <p className={`font-bold text-[10px] uppercase tracking-wider mb-1 ${
                        msg.sender === 'user' ? 'text-indigo-200' : 'text-brand-400'
                      }`}>
                        {msg.sender === 'user' ? 'You (Candidate)' : 'Aria (AI coach)'}
                      </p>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  ))}

                  {submittingAnswer && (
                    <div className="flex items-center space-x-1.5 text-xs text-slate-400 pl-3">
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                      <span className="ml-1 text-[11px]">Aria is auditing your technical jargon...</span>
                    </div>
                  )}
                </div>

                {/* Interactive Answer Input Form */}
                <form onSubmit={handleAnswerSubmit} className="mt-auto border-t border-slate-850 pt-4 dark:border-slate-800/60 flex gap-2">
                  <textarea
                    rows="2"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type your structured answer here..."
                    className={`flex-1 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 border resize-none ${
                      theme === 'dark' 
                        ? 'bg-[#0b0f19] border-slate-800 text-white' 
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                    disabled={submittingAnswer || finishing}
                  />
                  <button
                    type="submit"
                    disabled={submittingAnswer || !userAnswer.trim() || finishing}
                    className="bg-brand-600 text-white text-xs font-semibold px-4 rounded-lg hover:bg-brand-500 disabled:opacity-50 transition-colors shadow-md flex items-center justify-center self-end py-2.5"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </GlassCard>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
