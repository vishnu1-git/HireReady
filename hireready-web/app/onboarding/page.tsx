"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

// --- Types & Data ---

type AnswerState = {
  dreamCompany: string;
  dsaLevel: string;
  dailyTime: string;
  biggestFear: string;
  stream: string;
  learningStyle: string;
  placementTimeline: string;
};

const questions = [
  {
    id: "dreamCompany",
    type: "text",
    question: "What is your dream company?",
    placeholder: "e.g., Google, Microsoft, Atlassian",
  },
  {
    id: "dsaLevel",
    type: "choice",
    question: "What is your current skill level in DSA?",
    options: ["Beginner", "Some knowledge", "Comfortable", "Strong"],
  },
  {
    id: "dailyTime",
    type: "choice",
    question: "How much time can you give daily?",
    options: ["30 mins", "1 hour", "2 hours", "3+ hours"],
  },
  {
    id: "biggestFear",
    type: "text",
    question: "What is your biggest fear about placements?",
    placeholder: "e.g., Blanking out in interviews, DP problems...",
  },
  {
    id: "stream",
    type: "choice",
    question: "Which stream are you from?",
    options: ["CSE", "IT", "ECE", "Other"],
  },
  {
    id: "learningStyle",
    type: "choice",
    question: "How do you learn best?",
    options: ["Watching videos", "Reading", "Solving problems", "All of these"],
  },
  {
    id: "placementTimeline",
    type: "choice",
    question: "When is your placement season?",
    options: ["1 month", "3 months", "6 months", "1 year away"],
  },
];

// --- Subcomponents ---

function CircularProgress({ value, label }: { value: number; label: string }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-24 h-24 flex items-center justify-center">
        {/* Background track */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-white/10"
            strokeWidth="8"
            fill="transparent"
          />
          {/* Animated progress ring */}
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            className="stroke-[#6366F1]"
            strokeWidth="8"
            fill="transparent"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - (value / 100) * circumference }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <span className="text-xl font-bold font-mono">{value}%</span>
      </div>
      <span className="text-sm text-gray-400 font-medium text-center">{label}</span>
    </div>
  );
}

// --- Main Page Component ---

export default function OnboardingPage() {
  const router = useRouter();
  
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  
  const [answers, setAnswers] = useState<AnswerState>({
    dreamCompany: "",
    dsaLevel: "",
    dailyTime: "",
    biggestFear: "",
    stream: "",
    learningStyle: "",
    placementTimeline: "",
  });

  const [scores, setScores] = useState({
    dsa: 0,
    comm: 0,
    apti: 0,
    sys: 0,
    resume: 0,
    interview: 0,
  });

  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [showDNA, setShowDNA] = useState(false);

  // Stage 1 -> 2 auto-transition
  useEffect(() => {
    if (stage === 1) {
      const timer = setTimeout(() => {
        setStage(2);
      }, 5000); // Wait slightly longer for typing to finish
      return () => clearTimeout(timer);
    }
  }, [stage]);

  // Stage 3 loading sequence
  useEffect(() => {
    if (stage === 3 && !showDNA) {
      const msgs = [
        "Mapping your skill gaps...",
        "Calculating company fit score...",
        "Building your 90-day war plan..."
      ];
      
      let msgIdx = 0;
      const interval = setInterval(() => {
        msgIdx++;
        if (msgIdx < msgs.length) {
          setLoadingMsgIdx(msgIdx);
        } else {
          clearInterval(interval);
          
          // Generate fake scores between 20-75
          const randScore = () => Math.floor(Math.random() * 56) + 20;
          setScores({
            dsa: randScore(),
            comm: randScore(),
            apti: randScore(),
            sys: randScore(),
            resume: randScore(),
            interview: randScore(),
          });
          
          setShowDNA(true);
        }
      }, 1500); // 1.5s per message

      return () => clearInterval(interval);
    }
  }, [stage, showDNA]);

  const handleNextQuestion = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setStage(3);
    }
  };

  const handleAnswerChange = (key: string, value: string) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const currentQ = questions[currentQuestionIdx];
  const overallScore = Math.round((scores.dsa + scores.comm + scores.apti + scores.sys + scores.resume + scores.interview) / 6);

  return (
    <div className="min-h-screen bg-[#050810] text-white overflow-hidden flex flex-col font-sans selection:bg-indigo-500/30">
      
      {/* Background Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <AnimatePresence mode="wait">
        
        {/* --- STAGE 1: ARIA INTRO --- */}
        {stage === 1 && (
          <motion.div
            key="stage1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setStage(2)}
            className="relative z-10 flex-1 flex flex-col items-center justify-center cursor-pointer p-6"
          >
            <div className="max-w-2xl text-center space-y-6">
              {/* Voice Orb */}
              <motion.div 
                className="w-24 h-24 mx-auto rounded-full bg-indigo-500/20 flex items-center justify-center mb-12 shadow-[0_0_50px_rgba(99,102,241,0.3)] relative"
                animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#6366F1] to-purple-500 blur-[2px]" />
                <div className="absolute inset-0 rounded-full border border-indigo-400/30" />
              </motion.div>

              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="text-2xl md:text-3xl font-light text-gray-200"
              >
                Hi. I'm <span className="font-semibold text-white">ARIA</span> — your AI placement coach.
              </motion.p>

              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5, duration: 0.8 }}
                className="text-xl md:text-2xl font-light text-gray-400"
              >
                Before we begin, I need to understand you.
              </motion.p>

              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.5, duration: 0.8 }}
                className="text-lg md:text-xl font-mono text-indigo-400 mt-8"
              >
                Answer honestly. The more real you are, the better I can help.
              </motion.p>
            </div>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 4 }}
              className="absolute bottom-10 text-gray-600 text-sm font-mono tracking-widest"
            >
              CLICK TO CONTINUE
            </motion.p>
          </motion.div>
        )}

        {/* --- STAGE 2: QUESTIONS --- */}
        {stage === 2 && (
          <motion.div
            key="stage2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-10 flex-1 flex flex-col p-6 max-w-4xl mx-auto w-full"
          >
            {/* Progress Bar */}
            <div className="w-full pt-8 pb-16">
              <div className="flex justify-between text-sm font-mono text-gray-500 mb-3">
                <span>STAGE {currentQuestionIdx + 1} OF {questions.length}</span>
                <span>{Math.round(((currentQuestionIdx + 1) / questions.length) * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-[#6366F1]"
                  initial={{ width: `${(currentQuestionIdx / questions.length) * 100}%` }}
                  animate={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Question Area */}
            <div className="flex-1 flex flex-col justify-center max-w-3xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQ.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  <h2 className="text-4xl md:text-5xl font-bold mb-12 leading-tight">
                    {currentQ.question}
                  </h2>

                  {currentQ.type === "text" ? (
                    <input
                      type="text"
                      autoFocus
                      placeholder={currentQ.placeholder}
                      value={answers[currentQ.id as keyof AnswerState]}
                      onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && answers[currentQ.id as keyof AnswerState] && handleNextQuestion()}
                      className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-2xl md:text-3xl font-light focus:outline-none focus:border-[#6366F1] transition-colors placeholder:text-gray-700"
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentQ.options?.map((opt) => {
                        const isSelected = answers[currentQ.id as keyof AnswerState] === opt;
                        return (
                          <button
                            key={opt}
                            onClick={() => {
                              handleAnswerChange(currentQ.id, opt);
                              // Optional: auto-advance after slight delay
                              setTimeout(handleNextQuestion, 400);
                            }}
                            className={`p-6 rounded-xl border text-left text-lg md:text-xl transition-all ${
                              isSelected 
                                ? "bg-[#6366F1]/20 border-[#6366F1] text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]" 
                                : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-16 flex items-center gap-4">
                    <button 
                      onClick={handleNextQuestion}
                      disabled={!answers[currentQ.id as keyof AnswerState]}
                      className="bg-[#6366F1] hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-[#6366F1] disabled:cursor-not-allowed text-white px-8 py-4 rounded-lg font-bold flex items-center gap-2 transition-all"
                    >
                      {currentQuestionIdx === questions.length - 1 ? "Generate DNA" : "Next"} 
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="text-gray-500 font-mono text-sm hidden sm:inline">Press Enter</span>
                  </div>

                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* --- STAGE 3: PLACEMENT DNA --- */}
        {stage === 3 && (
          <motion.div
            key="stage3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 min-h-screen py-20"
          >
            {!showDNA ? (
              <div className="text-center space-y-8 max-w-xl">
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 rounded-full border-4 border-[#6366F1]/20 border-t-[#6366F1] mx-auto mb-8"
                />
                <h3 className="text-3xl font-bold">Analyzing your profile...</h3>
                <p className="text-xl text-indigo-400 font-mono h-8">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={loadingMsgIdx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="block"
                    >
                      {["Mapping your skill gaps...", "Calculating company fit score...", "Building your 90-day war plan..."][loadingMsgIdx]}
                    </motion.span>
                  </AnimatePresence>
                </p>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-5xl"
              >
                <div className="bg-[#0A0F1E] border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
                  {/* Decorative background glow */}
                  <div className="absolute top-0 right-0 w-96 h-96 bg-[#6366F1]/10 blur-[100px] rounded-full pointer-events-none" />
                  
                  <div className="text-center mb-12 relative z-10">
                    <h2 className="text-indigo-400 font-mono text-sm tracking-widest mb-3">PLACEMENT DNA GENERATED</h2>
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                      Target: <span className="text-white">{answers.dreamCompany || "Top Tech"}</span>
                    </h1>
                    <p className="text-gray-400">Baseline diagnostic complete. Here is where you stand today.</p>
                  </div>

                  {/* DNA Grid & Overall Score */}
                  <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20 mb-16 relative z-10">
                    
                    {/* Overall Score */}
                    <div className="flex-shrink-0 flex flex-col items-center justify-center p-8 rounded-full border border-white/10 bg-[#050810]/50 backdrop-blur shadow-[0_0_40px_rgba(99,102,241,0.15)] relative">
                      <div className="absolute inset-0 rounded-full border-2 border-indigo-500/30 border-dashed animate-[spin_20s_linear_infinite]" />
                      <span className="text-gray-400 font-mono text-sm mb-2 uppercase">HireReady Score</span>
                      <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                        {overallScore}<span className="text-3xl">%</span>
                      </div>
                    </div>

                    {/* Dimensions */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10 flex-1 w-full">
                      <CircularProgress value={scores.dsa} label="DSA Readiness" />
                      <CircularProgress value={scores.comm} label="Communication" />
                      <CircularProgress value={scores.apti} label="Aptitude" />
                      <CircularProgress value={scores.sys} label="System Design" />
                      <CircularProgress value={scores.resume} label="Resume Strength" />
                      <CircularProgress value={scores.interview} label="Interview Confidence" />
                    </div>
                  </div>

                  <div className="text-center border-t border-white/10 pt-10 relative z-10">
                    <p className="text-xl font-medium mb-8">Your personalised 90-day plan is ready.</p>
                    <button 
                      onClick={() => router.push('/dashboard')}
                      className="bg-[#6366F1] hover:bg-indigo-500 text-white font-bold text-lg px-12 py-5 rounded-lg transition-all shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_50px_rgba(99,102,241,0.6)] hover:-translate-y-1 w-full sm:w-auto inline-flex items-center justify-center gap-3"
                    >
                      Enter HireReady <ChevronRight className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
