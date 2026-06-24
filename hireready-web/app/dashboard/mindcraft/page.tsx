"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Clock, Target, CheckCircle2, XCircle, ChevronRight, BarChart3, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";

export default function MindCraftPage() {
  const [view, setView] = useState<"landing" | "quiz" | "results">("landing");
  const [category, setCategory] = useState("Quantitative");
  const [difficulty, setDifficulty] = useState("Medium");
  
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  
  const [results, setResults] = useState<any>(null);
  const [pastResults, setPastResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (view === "landing") {
      fetchPastResults();
    }
  }, [view]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (view === "quiz" && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (view === "quiz" && timeLeft === 0) {
      handleSubmit();
    }
    return () => clearInterval(timer);
  }, [view, timeLeft]);

  const fetchPastResults = async () => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await api.get('/aptitude/results', token);
      if (res.success) setPastResults(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStart = async () => {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const res = await api.get(`/aptitude/generate?category=${category}&difficulty=${difficulty}&count=10`, token);
      if (res.success) {
        setQuestions(res.data);
        setCurrentQ(0);
        setAnswers({});
        setTimeLeft(15 * 60);
        setView("quiz");
      } else {
        setError(res.error || "Failed to load questions");
      }
    } catch (e: any) {
      setError(e.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (option: string) => {
    setAnswers({ ...answers, [currentQ]: option });
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const token = getToken();
      
      const formattedAnswers = questions.map((q, idx) => ({
        questionId: q._id || q.id,
        selectedOption: answers[idx] || null
      }));

      const res = await api.post('/aptitude/submit', { answers: formattedAnswers }, token);
      if (res.success) {
        setResults(res.data);
        setView("results");
      } else {
        setError(res.error || "Failed to submit");
        setView("landing");
      }
    } catch (e: any) {
      setError(e.message);
      setView("landing");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#050810] text-white font-sans overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-10 border-b border-white/5 pb-6">
          <Brain className="h-8 w-8 text-[#6366F1]" />
          <h1 className="text-3xl font-bold">MindCraft Aptitude</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-200">{error}</p>
          </div>
        )}

        {view === "landing" && (
          <div className="space-y-12">
            <div className="bg-[#0A0F1E] border border-white/5 p-8 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#6366F1]/5 blur-[80px] rounded-full pointer-events-none" />
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Configure Practice</h2>
                  <p className="text-gray-400 text-sm mb-8">Sharpen your cognitive skills with AI-generated aptitude tests tailored to top tech company standards.</p>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                      <div className="grid grid-cols-2 gap-2">
                        {["Quantitative", "Logical", "Verbal", "Mixed"].map(cat => (
                          <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={`py-2 px-4 rounded-lg text-sm font-medium border transition-colors ${category === cat ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-[#050810] border-white/10 text-gray-400 hover:border-white/30'}`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty</label>
                      <div className="grid grid-cols-3 gap-2">
                        {["Easy", "Medium", "Hard"].map(diff => (
                          <button
                            key={diff}
                            onClick={() => setDifficulty(diff)}
                            className={`py-2 px-4 rounded-lg text-sm font-medium border transition-colors ${difficulty === diff ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-[#050810] border-white/10 text-gray-400 hover:border-white/30'}`}
                          >
                            {diff}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={handleStart}
                    disabled={loading}
                    className="mt-8 w-full bg-[#6366F1] hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] disabled:opacity-50"
                  >
                    {loading ? "Generating Questions..." : "Start Assessment"}
                  </button>
                </div>
                
                <div className="flex flex-col justify-center">
                  <div className="bg-[#050810] border border-white/5 rounded-xl p-6">
                    <h3 className="font-semibold mb-4 flex items-center gap-2 text-gray-300">
                      <Target className="h-4 w-4" /> Assessment Details
                    </h3>
                    <ul className="space-y-3 text-sm text-gray-400">
                      <li className="flex justify-between"><span>Questions:</span> <span className="text-white font-mono">10</span></li>
                      <li className="flex justify-between"><span>Time Limit:</span> <span className="text-white font-mono">15 minutes</span></li>
                      <li className="flex justify-between"><span>Negative Marking:</span> <span className="text-white font-mono">None</span></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><BarChart3 className="h-5 w-5 text-gray-400" /> Past Performance</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pastResults.map((r, i) => (
                  <div key={i} className="bg-[#0A0F1E] border border-white/5 p-5 rounded-xl flex justify-between items-center hover:bg-white/[0.02] transition-colors">
                    <div>
                      <p className="font-semibold">{r.category} <span className="text-xs font-normal text-gray-500 bg-white/5 px-2 py-0.5 rounded ml-2">{r.difficulty}</span></p>
                      <p className="text-xs text-gray-500 mt-1">{new Date(r.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-bold border ${r.score >= 70 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                      {r.score}%
                    </div>
                  </div>
                ))}
                {pastResults.length === 0 && <p className="text-gray-500 italic">No past results found.</p>}
              </div>
            </div>
          </div>
        )}

        {view === "quiz" && questions.length > 0 && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-8 bg-[#0A0F1E] p-4 rounded-xl border border-white/5">
              <div className="text-sm font-medium text-gray-400">Question {currentQ + 1} of {questions.length}</div>
              <div className={`flex items-center gap-2 font-mono font-bold text-lg ${timeLeft < 120 ? 'text-red-400 animate-pulse' : 'text-indigo-400'}`}>
                <Clock className="h-5 w-5" /> {formatTime(timeLeft)}
              </div>
            </div>

            <motion.div 
              key={currentQ}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-[#0A0F1E] border border-white/5 p-8 rounded-2xl mb-8"
            >
              <h2 className="text-xl md:text-2xl font-medium leading-relaxed mb-8">{questions[currentQ].text}</h2>
              <div className="space-y-3">
                {questions[currentQ].options.map((opt: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(opt)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${answers[currentQ] === opt ? 'bg-indigo-500/20 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'bg-[#050810] border-white/10 text-gray-300 hover:border-white/30 hover:bg-white/5'}`}
                  >
                    <span className="inline-block w-6 h-6 rounded bg-black/30 text-center text-xs font-mono leading-6 mr-3">{String.fromCharCode(65 + idx)}</span>
                    {opt}
                  </button>
                ))}
              </div>
            </motion.div>

            <div className="flex justify-between items-center">
              <button 
                onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))}
                disabled={currentQ === 0}
                className="px-6 py-3 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                Previous
              </button>
              <button 
                onClick={handleNext}
                disabled={loading}
                className="px-8 py-3 bg-[#6366F1] hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] flex items-center gap-2"
              >
                {currentQ === questions.length - 1 ? (loading ? 'Submitting...' : 'Submit Test') : 'Next Question'} 
                {currentQ !== questions.length - 1 && <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}

        {view === "results" && results && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="bg-[#0A0F1E] border border-white/5 p-12 rounded-3xl text-center relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
              <h2 className="text-2xl font-bold mb-6 text-gray-300">Assessment Complete</h2>
              <div className="inline-flex flex-col items-center justify-center w-48 h-48 rounded-full border-[6px] border-indigo-500/30 bg-[#050810] mb-8 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                <span className="text-gray-500 text-sm font-mono mb-1">SCORE</span>
                <span className="text-5xl font-bold text-white">{results.score}%</span>
              </div>
              <div className="flex justify-center gap-8 text-sm font-mono">
                <div className="text-green-400"><CheckCircle2 className="h-5 w-5 mx-auto mb-1" /> {results.correct} Correct</div>
                <div className="text-red-400"><XCircle className="h-5 w-5 mx-auto mb-1" /> {results.wrong} Wrong</div>
                <div className="text-gray-400"><AlertCircle className="h-5 w-5 mx-auto mb-1" /> {results.unanswered} Skipped</div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-6">Detailed Explanations</h3>
              <div className="space-y-6">
                {results.details?.map((detail: any, idx: number) => (
                  <div key={idx} className={`bg-[#0A0F1E] border ${detail.isCorrect ? 'border-green-500/20' : 'border-red-500/20'} p-6 rounded-2xl`}>
                    <div className="flex gap-4">
                      <div className="mt-1 shrink-0">
                        {detail.isCorrect ? <CheckCircle2 className="h-6 w-6 text-green-500" /> : <XCircle className="h-6 w-6 text-red-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium mb-4">{detail.question}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm font-mono">
                          <div className="bg-[#050810] p-3 rounded-lg border border-white/5">
                            <span className="text-gray-500 block mb-1">Your Answer:</span>
                            <span className={detail.isCorrect ? 'text-green-400' : 'text-red-400'}>{detail.userAnswer || "Not answered"}</span>
                          </div>
                          <div className="bg-[#050810] p-3 rounded-lg border border-white/5">
                            <span className="text-gray-500 block mb-1">Correct Answer:</span>
                            <span className="text-green-400">{detail.correctAnswer}</span>
                          </div>
                        </div>
                        <div className="bg-indigo-500/5 border border-indigo-500/10 p-4 rounded-lg text-sm text-gray-300">
                          <span className="font-bold text-indigo-400 block mb-1">Explanation:</span>
                          {detail.explanation}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center mt-12">
              <button onClick={() => setView("landing")} className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors font-medium">
                Back to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
