"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { useRouter } from "next/navigation";
import { 
  BarChart3, Brain, ChevronRight, Code2, 
  MessageSquare, Mic, StopCircle, TerminalSquare, 
  User, Users 
} from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const interviewModes = [
  { id: "technical", title: "Technical Interview", icon: <Code2 className="h-6 w-6 text-indigo-400" />, description: "DSA problems + system design questions. Timed. Brutal. Real.", tag: "Most common · 45 mins", timeSeconds: 45 * 60 },
  { id: "hr", title: "HR / Behavioral", icon: <User className="h-6 w-6 text-indigo-400" />, description: "Tell me about yourself. Your strengths. Your failures. Be ready.", tag: "All companies · 30 mins", timeSeconds: 30 * 60 },
  { id: "group", title: "Group Discussion", icon: <Users className="h-6 w-6 text-indigo-400" />, description: "4 AI personas debate a topic with you. Hold your ground.", tag: "Advanced · 20 mins", timeSeconds: 20 * 60 }
];

function ScoreBadge({ score }: { score: number }) {
  let color = "bg-green-500/10 text-green-400 border-green-500/20";
  if (score < 50) color = "bg-red-500/10 text-red-400 border-red-500/20";
  else if (score < 75) color = "bg-amber-500/10 text-amber-400 border-amber-500/20";
  return <span className={`px-3 py-1 rounded-full text-sm font-bold border ${color}`}>{score}%</span>;
}

export default function MockStormPage() {
  const router = useRouter();
  const [view, setView] = useState<"lobby" | "interview" | "complete">("lobby");
  const [activeMode, setActiveMode] = useState<typeof interviewModes[0] | null>(null);
  
  const [pastSessions, setPastSessions] = useState<any[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  
  const [timeLeft, setTimeLeft] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [ariaReaction, setAriaReaction] = useState<string | null>(null);
  const [qaPairs, setQaPairs] = useState<{q: string, a: string}[]>([]);
  
  const [displayScore, setDisplayScore] = useState(0);
  const [ariaFeedback, setAriaFeedback] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (view === "lobby") {
      const fetchSessions = async () => {
        const token = getToken();
        if (!token) return;
        const res = await api.get('/interview/sessions', token);
        if (res.success) setPastSessions(res.data);
      };
      fetchSessions();
    }
  }, [view]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (view === "interview" && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && view === "interview") {
      handleComplete();
    }
    return () => clearInterval(timer);
  }, [view, timeLeft]);

  useEffect(() => {
    if (view === "complete" && ariaFeedback && !isAnalyzing) {
      let current = 0;
      const target = ariaFeedback.score || 0;
      if (target === 0) return;
      const step = target / 30;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          setDisplayScore(target);
          clearInterval(timer);
        } else {
          setDisplayScore(Math.floor(current));
        }
      }, 50);
      return () => clearInterval(timer);
    }
  }, [view, ariaFeedback, isAnalyzing]);

  const handleStart = async (mode: typeof interviewModes[0]) => {
    setStarting(true);
    const token = getToken();
    const res = await api.post('/interview/start', { type: mode.id, questionCount: 5 }, token);
    setStarting(false);
    
    if (res.success) {
      setActiveMode(mode);
      setTimeLeft(mode.timeSeconds);
      setQIndex(0);
      setAnswer("");
      setAriaReaction(null);
      setQaPairs([]);
      setAriaFeedback(null);
      setSessionId(res.data.sessionId);
      setQuestions(res.data.questions || []);
      setView("interview");
    } else {
      alert("Failed to start interview: " + (res.error || "Unknown error"));
    }
  };

  const handleComplete = async () => {
    setView("complete");
    setIsAnalyzing(true);
    const token = getToken();
    try {
      const res = await api.post(`/interview/complete/${sessionId}`, {}, token);
      if (res.success) {
        setAriaFeedback({
          score: res.data.overallScore,
          strengths: res.data.summary?.strengths || ["Completed the interview"],
          improvements: res.data.summary?.improvements || ["Keep practicing"],
          advice: res.data.summary?.advice || "Good job."
        });
      } else {
        throw new Error(res.error);
      }
    } catch (e) {
      setAriaFeedback({ score: 0, strengths: ["N/A"], improvements: ["N/A"], advice: "Failed to generate report" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleEndInterview = () => {
    handleComplete();
  };

  const handleSubmit = async () => {
    if (!answer.trim() || !sessionId) return;
    
    const currentQ = questions[qIndex];
    setQaPairs(prev => [...prev, { q: currentQ, a: answer }]);
    
    setAriaReaction("Analyzing your response...");
    
    const token = getToken();
    const res = await api.post('/interview/answer', { sessionId, questionText: currentQ, userAnswer: answer }, token);
    
    if (res.success) {
      setAriaReaction(`Score: ${res.data.score}/10. ${res.data.feedback}`);
    } else {
      setAriaReaction("Good response. Let's move on.");
    }

    setTimeout(() => {
      setAriaReaction(null);
      setAnswer("");
      if (qIndex < questions.length - 1) {
        setQIndex(prev => prev + 1);
      } else {
        handleComplete();
      }
    }, 4000);
  };

  const handleSkip = () => {
    const currentQ = questions[qIndex];
    setQaPairs(prev => [...prev, { q: currentQ, a: "Skipped" }]);
    setAnswer("");
    if (qIndex < questions.length - 1) {
      setQIndex(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#050810] text-white font-sans overflow-hidden selection:bg-indigo-500/30">
      <AnimatePresence mode="wait">
        {view === "lobby" && (
          <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} className="max-w-6xl mx-auto px-6 py-12 h-screen overflow-y-auto custom-scrollbar">
            <div className="flex items-center gap-3 mb-10 border-b border-white/5 pb-6">
              <Mic className="h-8 w-8 text-[#6366F1]" />
              <h1 className="text-3xl font-bold">MockStorm</h1>
            </div>
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-12">
              <motion.section variants={fadeInUp}>
                <h2 className="text-xl font-bold mb-6">Select Interview Mode</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {interviewModes.map((mode) => (
                    <div key={mode.id} className="bg-[#0A0F1E] border border-white/5 p-6 rounded-2xl flex flex-col h-full hover:border-indigo-500/30 transition-colors group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-indigo-500/10 rounded-xl group-hover:scale-110 transition-transform">{mode.icon}</div>
                        <span className="px-2 py-1 bg-white/5 text-xs text-gray-400 font-medium rounded">{mode.tag}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-2">{mode.title}</h3>
                      <p className="text-sm text-gray-400 mb-8 flex-1 leading-relaxed">{mode.description}</p>
                      <button onClick={() => handleStart(mode)} disabled={starting} className="w-full bg-[#6366F1] hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition-colors shadow-[0_0_15px_rgba(99,102,241,0.2)] hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] flex justify-center items-center gap-2 disabled:opacity-50">
                        {starting ? "Starting..." : "Start"} <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.section>
              <motion.section variants={fadeInUp}>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><BarChart3 className="h-5 w-5 text-gray-400" /> Your interview history</h2>
                <div className="space-y-4">
                  {pastSessions.map((report, idx) => (
                    <div key={idx} className="bg-[#0A0F1E] border border-white/5 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{report.type === 'hr' ? 'HR / Behavioral' : report.type}</h3>
                          <ScoreBadge score={report.overallScore || 0} />
                          <span className="text-xs text-gray-500 font-mono hidden md:block">• {new Date(report.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-400 italic">"{report.summary?.advice || 'No summary'}"</p>
                        <span className="text-xs text-gray-500 font-mono md:hidden block mt-2">{new Date(report.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                  {pastSessions.length === 0 && <p className="text-gray-500 italic">No past sessions found. Start your first interview above.</p>}
                </div>
              </motion.section>
            </motion.div>
          </motion.div>
        )}

        {view === "interview" && (
          <motion.div key="interview" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="flex flex-col h-screen bg-[#050810]">
            <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-[#0A0F1E] shrink-0">
              <div className="font-bold text-lg text-gray-300">MockStorm — <span className="text-white">{activeMode?.title}</span></div>
              <div className="flex items-center gap-6">
                <div className={`font-mono text-xl font-bold ${timeLeft < 300 ? 'text-red-400 animate-pulse' : 'text-[#10B981]'}`}>{formatTime(timeLeft)}</div>
                <button onClick={handleEndInterview} className="flex items-center gap-2 text-sm font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 rounded-lg transition-colors border border-red-500/20"><StopCircle className="h-4 w-4" /> End</button>
              </div>
            </header>
            <main className="flex-1 flex flex-col items-center justify-center p-6 max-w-4xl mx-auto w-full relative">
              <div className="absolute top-6 left-6 text-sm font-mono text-gray-500">QUESTION {qIndex + 1} / {questions.length}</div>
              <div className="bg-[#0A0F1E] border border-white/10 rounded-3xl p-8 md:p-12 w-full text-center shadow-2xl relative overflow-hidden mb-8 min-h-[300px] flex flex-col items-center justify-center">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#6366F1]/5 blur-[100px] rounded-full pointer-events-none" />
                <div className="flex flex-col items-center mb-8 relative z-10">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)] mb-3 relative">
                    <div className="absolute inset-0 rounded-full border-2 border-indigo-400/30 border-dashed animate-[spin_10s_linear_infinite]" />
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 blur-[2px] animate-pulse" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-indigo-400">ARIA</span>
                </div>
                <AnimatePresence mode="wait">
                  {ariaReaction ? (
                    <motion.div key="reaction" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xl md:text-2xl font-medium text-green-400 max-w-2xl">{ariaReaction}</motion.div>
                  ) : (
                    <motion.div key={qIndex} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6 w-full">
                      <h2 className="text-2xl md:text-3xl font-bold leading-tight">"{questions[qIndex]}"</h2>
                      <div className="flex items-center justify-center gap-2 text-gray-500 text-sm font-mono mt-8">
                        <span className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                        </span>
                        Waiting for your response...
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="w-full relative">
                <textarea value={answer} onChange={e => setAnswer(e.target.value)} disabled={!!ariaReaction} placeholder="Type your response here... Speak naturally but keep it structured." className="w-full h-40 bg-[#0A0F1E]/50 border border-white/10 rounded-xl p-4 text-gray-200 focus:outline-none focus:border-indigo-500/50 transition-colors resize-none placeholder:text-gray-600 custom-scrollbar disabled:opacity-50" />
              </div>
              <div className="w-full flex justify-between items-center mt-4">
                <button onClick={handleSkip} disabled={!!ariaReaction} className="px-6 py-3 text-gray-400 hover:text-white font-medium rounded-lg transition-colors disabled:opacity-50">Skip</button>
                <button onClick={handleSubmit} disabled={!answer.trim() || !!ariaReaction} className="px-8 py-3 bg-[#6366F1] hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-[#6366F1] text-white font-bold rounded-lg transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] flex items-center gap-2">Submit <MessageSquare className="h-4 w-4" /></button>
              </div>
            </main>
          </motion.div>
        )}

        {view === "complete" && (
          <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col h-screen bg-[#050810] items-center justify-center p-6 overflow-y-auto">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)] mb-3 relative">
                  <div className="absolute inset-0 rounded-full border-2 border-indigo-400/30 border-dashed animate-[spin_10s_linear_infinite]" />
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 blur-[2px] animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold animate-pulse text-indigo-400">ARIA is generating report...</h2>
              </div>
            ) : (
              <div className="max-w-3xl w-full text-center">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }} className="mb-12">
                  <h1 className="text-4xl md:text-5xl font-bold mb-8">Interview Complete</h1>
                  <div className="inline-flex flex-col items-center justify-center p-12 rounded-full border border-white/10 bg-[#0A0F1E] shadow-[0_0_50px_rgba(99,102,241,0.15)] relative">
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-500/30 border-dashed animate-[spin_20s_linear_infinite]" />
                    <span className="text-gray-400 font-mono text-sm mb-2 uppercase">Overall Score</span>
                    <div className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">{displayScore}<span className="text-4xl">%</span></div>
                  </div>
                </motion.div>
                <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12 text-left">
                  <motion.div variants={fadeInUp} className="bg-green-500/10 border border-green-500/20 p-6 rounded-2xl">
                    <h3 className="font-bold text-green-400 mb-2 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-400" /> Strengths</h3>
                    <ul className="text-gray-300 text-sm list-disc pl-5 space-y-1">{ariaFeedback?.strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul>
                  </motion.div>
                  <motion.div variants={fadeInUp} className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-2xl">
                    <h3 className="font-bold text-amber-400 mb-2 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-400" /> Improvements</h3>
                    <ul className="text-gray-300 text-sm list-disc pl-5 space-y-1">{ariaFeedback?.improvements.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul>
                  </motion.div>
                  <motion.div variants={fadeInUp} className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-2xl md:col-span-2 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <div className="w-12 h-12 shrink-0 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center"><TerminalSquare className="h-6 w-6 text-indigo-400" /></div>
                    <div>
                      <h3 className="font-bold text-indigo-400 text-sm mb-1">ARIA Note</h3>
                      <p className="text-gray-300 text-sm italic">"{ariaFeedback?.advice}"</p>
                    </div>
                  </motion.div>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="flex flex-col sm:flex-row justify-center gap-4">
                  <button onClick={() => setView("lobby")} className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg transition-colors border border-white/10">Try Again</button>
                  <button onClick={() => router.push('/dashboard')} className="px-8 py-4 bg-[#6366F1] hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)]">Back to Dashboard</button>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
