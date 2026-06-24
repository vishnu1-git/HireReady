"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  CheckCircle2, ChevronRight, Code2, Play, RotateCcw, 
  Search, Send, Sparkles, TerminalSquare
} from "lucide-react";
import { api } from "@/lib/api";
import { getToken, getUser } from "@/lib/auth";

type Difficulty = "Easy" | "Medium" | "Hard";

interface Problem {
  _id?: string;
  id?: string;
  title: string;
  difficulty: Difficulty;
  company: string;
  solved: boolean;
  description: string;
  examples: string;
  constraints: string;
  hints: string[];
}

const motivationMessages = [
  "Google asks this exact pattern in 40% of their OAs.",
  "You've solved 2 problems today. One more and you hit your daily target.",
  "Top candidates solve 3-5 problems daily in the month before placements."
];

function Badge({ text, type }: { text: string; type: "difficulty" | "company" | "status" }) {
  let colors = "bg-gray-500/10 text-gray-400 border-gray-500/20";
  if (type === "difficulty") {
    if (text === "Easy") colors = "bg-green-500/10 text-green-400 border-green-500/20";
    if (text === "Medium") colors = "bg-amber-500/10 text-amber-400 border-amber-500/20";
    if (text === "Hard") colors = "bg-red-500/10 text-red-400 border-red-500/20";
  } else if (type === "company") {
    colors = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
  }
  return <span className={`px-2 py-0.5 rounded text-xs font-medium border ${colors}`}>{text}</span>;
}

export default function CodeForgePage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [activeProblem, setActiveProblem] = useState<Problem | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [hintsExpanded, setHintsExpanded] = useState(false);
  const [ariaHint, setAriaHint] = useState<string | null>(null);
  const [isAriaTyping, setIsAriaTyping] = useState(false);
  const [code, setCode] = useState("def solve():\n    pass");
  const [language, setLanguage] = useState("python");
  const [consoleState, setConsoleState] = useState<"idle" | "running" | "run_success" | "run_error" | "submitting" | "submit_success" | "submit_error">("idle");
  const [consoleOutput, setConsoleOutput] = useState("");
  const [submitResult, setSubmitResult] = useState<any>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [motivationIdx, setMotivationIdx] = useState(0);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const token = getToken();
        if (!token) return;
        const res = await api.get('/coding/problems', token);
        if (res.success && res.data) {
          setProblems(res.data);
          if (res.data.length > 0) setActiveProblem(res.data[0]);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchProblems();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTimeSpent(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [activeProblem]);

  useEffect(() => {
    const timer = setInterval(() => setMotivationIdx(prev => (prev + 1) % motivationMessages.length), 10000);
    return () => clearInterval(timer);
  }, []);

  const handleProblemChange = (p: Problem) => {
    setActiveProblem(p);
    setHintsExpanded(false);
    setAriaHint(null);
    setIsAriaTyping(false);
    setConsoleState("idle");
    setConsoleOutput("");
    setSubmitResult(null);
    setTimeSpent(0);
  };

  const handleAskAria = async () => {
    if (isAriaTyping || !activeProblem) return;
    setHintsExpanded(true);
    setIsAriaTyping(true);
    setAriaHint("");
    try {
      const response = await fetch('/api/aria', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Give me a hint for ${activeProblem.title} without giving away the solution`,
          context: `Student is solving ${activeProblem.title}, difficulty ${activeProblem.difficulty}, has been on this problem for ${Math.floor(timeSpent / 60)} minutes`,
        })
      });
      if (!response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setAriaHint(prev => (prev || "") + decoder.decode(value, { stream: true }));
      }
    } catch (error) {
      setAriaHint("Couldn't connect to ARIA. Please try again.");
    } finally {
      setIsAriaTyping(false);
    }
  };

  const handleRun = async () => {
    setConsoleState("running");
    setConsoleOutput("");
    try {
      const token = getToken();
      if (!token) return;
      const res = await api.post('/coding/run', { language, code, stdin: '' }, token);
      if (res.success) {
        setConsoleOutput(res.data.output || res.data.error || "Execution completed.");
        setConsoleState(res.data.error ? "run_error" : "run_success");
      } else {
        setConsoleOutput(res.error || "Failed to run");
        setConsoleState("run_error");
      }
    } catch (e: any) {
      setConsoleOutput(e.message || "Execution failed");
      setConsoleState("run_error");
    }
  };

  const handleSubmit = async () => {
    if (!activeProblem) return;
    setConsoleState("submitting");
    setSubmitResult(null);
    try {
      const token = getToken();
      if (!token) return;
      const qId = activeProblem._id || activeProblem.id;
      const res = await api.post('/coding/submit', { questionId: qId, language, code }, token);
      if (res.success) {
        setSubmitResult(res.data);
        setConsoleState("submit_success");
      } else {
        setConsoleOutput(res.error || "Failed to submit");
        setConsoleState("submit_error");
      }
    } catch (e: any) {
      setConsoleOutput(e.message || "Submission failed");
      setConsoleState("submit_error");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const filteredProblems = problems.filter(p => {
    if (filter !== "All" && p.difficulty !== filter && p.company !== filter) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-screen bg-[#050810] text-white font-sans overflow-hidden">
      <header className="h-16 border-b border-white/5 bg-[#0A0F1E] flex flex-col sm:flex-row items-center justify-between px-6 shrink-0 relative z-20">
        <div className="flex items-center gap-3 font-bold text-lg">
          <Code2 className="text-[#6366F1] h-6 w-6" /> CodeForge
        </div>
        <div className="flex items-center gap-2 font-mono text-lg font-medium text-amber-400 bg-amber-400/10 px-3 py-1 rounded-md border border-amber-400/20">
          {formatTime(timeSpent)}
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-10">
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-full md:w-[30%] border-b md:border-b-0 md:border-r border-white/5 bg-[#0A0F1E]/50 flex flex-col h-[30vh] md:h-full shrink-0">
          <div className="p-4 border-b border-white/5 space-y-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input type="text" placeholder="Search problems..." value={search} onChange={e => setSearch(e.target.value)} className="w-full bg-[#050810] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-1">
              {["All", "Easy", "Medium", "Hard", "Google", "Amazon"].map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium border transition-colors ${filter === f ? 'bg-white text-black border-white' : 'bg-transparent text-gray-400 border-gray-600 hover:border-gray-400'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
            {filteredProblems.map(p => (
              <div key={p._id || p.id} onClick={() => handleProblemChange(p)} className={`p-3 rounded-lg cursor-pointer transition-colors flex items-center justify-between group ${(activeProblem?._id === p._id || activeProblem?.id === p.id) ? 'bg-indigo-500/10 border border-indigo-500/30' : 'hover:bg-white/5 border border-transparent'}`}>
                <div className="flex-1 min-w-0 pr-4">
                  <p className={`font-medium text-sm truncate mb-1.5 ${(activeProblem?._id === p._id || activeProblem?.id === p.id) ? 'text-indigo-400' : 'text-gray-300'}`}>{p.title}</p>
                  <div className="flex gap-2">
                    <Badge text={p.difficulty} type="difficulty" />
                    <Badge text={p.company} type="company" />
                  </div>
                </div>
                {p.solved && <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />}
              </div>
            ))}
          </div>
        </motion.div>

        {activeProblem && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full md:w-[40%] border-b md:border-b-0 md:border-r border-white/5 bg-[#050810] flex flex-col h-[40vh] md:h-full shrink-0 overflow-y-auto custom-scrollbar">
            <div className="p-6 md:p-8 flex-1">
              <div className="mb-6">
                <h1 className="text-3xl font-bold mb-3">{activeProblem.title}</h1>
                <div className="flex gap-3">
                  <Badge text={activeProblem.difficulty} type="difficulty" />
                  <Badge text={activeProblem.company} type="company" />
                </div>
              </div>
              <div className="prose prose-invert max-w-none text-gray-300 text-sm leading-relaxed mb-8 whitespace-pre-wrap"><p>{activeProblem.description}</p></div>
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Examples</h3>
                <div className="bg-[#0A0F1E] border border-white/5 rounded-lg p-4 font-mono text-sm text-gray-300 whitespace-pre-wrap">{activeProblem.examples}</div>
              </div>
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Constraints</h3>
                <div className="bg-[#0A0F1E] border border-white/5 rounded-lg p-4 font-mono text-sm text-gray-300 whitespace-pre-wrap">{activeProblem.constraints}</div>
              </div>
              <div className="border border-indigo-500/20 bg-indigo-500/5 rounded-xl overflow-hidden mt-10">
                <button onClick={handleAskAria} disabled={isAriaTyping} className="w-full p-4 flex items-center justify-between text-indigo-400 hover:bg-indigo-500/10 transition-colors disabled:opacity-50">
                  <div className="flex items-center gap-2 font-medium"><Sparkles className="h-5 w-5" /> Need a hint? Ask ARIA</div>
                  {isAriaTyping ? (
                    <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" /><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div>
                  ) : <ChevronRight className={`h-5 w-5 transition-transform ${hintsExpanded ? 'rotate-90' : ''}`} />}
                </button>
                <AnimatePresence>
                  {hintsExpanded && (ariaHint !== null || isAriaTyping) && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="p-4 border-t border-indigo-500/20"><div className="p-4 rounded-lg text-sm bg-[#0A0F1E] border border-indigo-500/30 text-gray-200 leading-relaxed whitespace-pre-wrap">{ariaHint || "Thinking..."}</div></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-full md:w-[30%] bg-[#0A0F1E] flex flex-col h-[50vh] md:h-full shrink-0">
          <div className="p-3 border-b border-white/5 flex items-center justify-between bg-[#050810]">
            <select value={language} onChange={e => setLanguage(e.target.value)} className="bg-transparent text-sm font-medium text-gray-300 focus:outline-none cursor-pointer hover:text-white">
              <option className="bg-[#0A0F1E]" value="python">Python</option>
              <option className="bg-[#0A0F1E]" value="javascript">JavaScript</option>
              <option className="bg-[#0A0F1E]" value="java">Java</option>
            </select>
          </div>
          <div className="flex-1 relative flex">
            <div className="w-10 bg-[#050810]/50 border-r border-white/5 text-right pr-2 py-4 text-gray-600 font-mono text-xs select-none space-y-[4.5px]">
              {Array.from({ length: 20 }).map((_, i) => <div key={i}>{i + 1}</div>)}
            </div>
            <textarea value={code} onChange={e => setCode(e.target.value)} spellCheck={false} className="flex-1 bg-transparent resize-none p-4 font-mono text-sm text-gray-200 focus:outline-none leading-relaxed" />
          </div>
          <div className="p-4 border-t border-white/5 bg-[#050810]">
            <div className="flex gap-2 mb-4">
              <button onClick={handleRun} disabled={consoleState === "running" || consoleState === "submitting"} className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"><Play className="h-4 w-4" /> Run code</button>
              <button onClick={handleSubmit} disabled={consoleState === "running" || consoleState === "submitting"} className="flex-1 py-2 bg-[#6366F1] hover:bg-indigo-500 text-white rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] disabled:opacity-50"><Send className="h-4 w-4" /> Submit</button>
              <button onClick={() => setCode("")} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"><RotateCcw className="h-5 w-5" /></button>
            </div>
            <div className="h-32 bg-[#0A0F1E] rounded-xl border border-white/5 p-4 font-mono text-sm overflow-y-auto custom-scrollbar relative">
              <span className="absolute top-0 right-4 px-2 py-1 bg-white/5 text-[10px] uppercase text-gray-500 rounded-b">Console</span>
              {consoleState === "idle" && <p className="text-gray-500 mt-2">Output will appear here...</p>}
              {(consoleState === "running" || consoleState === "submitting") && (
                <div className="flex items-center gap-3 mt-2 text-indigo-400"><div className="w-4 h-4 rounded-full border-2 border-indigo-400/30 border-t-indigo-400 animate-spin" />{consoleState === "running" ? "Running code..." : "Submitting solution..."}</div>
              )}
              {consoleState === "run_success" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 space-y-1 text-green-400 whitespace-pre-wrap">
                  {consoleOutput}
                </motion.div>
              )}
              {consoleState === "run_error" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 space-y-1 text-red-400 whitespace-pre-wrap">
                  {consoleOutput}
                </motion.div>
              )}
              {consoleState === "submit_success" && submitResult && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`mt-2 p-3 ${submitResult.passed ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'} border rounded-lg`}>
                  <p className={`${submitResult.passed ? 'text-green-400' : 'text-red-400'} font-bold flex items-center gap-2 mb-1`}>
                    <CheckCircle2 className="h-4 w-4" /> {submitResult.passed ? "Success!" : "Failed Tests"}
                  </p>
                  <p className="text-gray-300 text-xs mt-1">Tests Passed: {submitResult.passedCount} / {submitResult.totalCount}</p>
                </motion.div>
              )}
              {consoleState === "submit_error" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 space-y-1 text-red-400 whitespace-pre-wrap">
                  {consoleOutput}
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
      <div className="h-8 bg-indigo-500/10 border-t border-indigo-500/20 flex items-center justify-center shrink-0 z-20">
        <div className="flex items-center gap-2 text-xs font-mono text-indigo-300">
          <TerminalSquare className="h-3 w-3" />
          <AnimatePresence mode="wait"><motion.span key={motivationIdx} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.3 }}>{motivationMessages[motivationIdx]}</motion.span></AnimatePresence>
        </div>
      </div>
    </div>
  );
}
