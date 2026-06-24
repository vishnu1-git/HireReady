"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { 
  Activity, Brain, Building2, Calendar, CheckCircle2, 
  ChevronRight, Clock, Code2, FileText, Flame, Home, 
  Mic, Settings, TerminalSquare, Trophy, Zap
} from "lucide-react";
import { api } from "@/lib/api";
import { getToken, getUser } from "@/lib/auth";

// --- Framer Motion Variants ---
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

export default function DashboardPage() {
  const [toast, setToast] = useState<string | null>(null);
  const [ariaBriefing, setAriaBriefing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState<any>(null);
  const [userContext, setUserContext] = useState<any>(null);

  useEffect(() => {
    setUserContext(getUser());
    
    const fetchStats = async () => {
      try {
        const token = getToken();
        if (!token) return;
        const res = await api.get('/dashboard/stats', token);
        if (res.success) {
          setStatsData(res.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    if (!statsData) return;
    const fetchBriefing = async () => {
      try {
        const response = await fetch('/api/aria', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: "Give a short sharp morning briefing for this student. Max 2 sentences. Be specific to their profile. Tell them exactly what to focus on today.",
            context: "Morning Dashboard Load",
            studentProfile: {
              name: statsData.user?.name || "Student",
              hireReadyScore: statsData.readinessScore || 0,
              problemsSolved: statsData.coding?.solved || 0,
              currentStreak: statsData.user?.streak || 0
            }
          })
        });
        
        if (!response.body) return;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        setAriaBriefing("");
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          setAriaBriefing(prev => (prev || "") + decoder.decode(value, { stream: true }));
        }
      } catch (e) {
        console.error(e);
        setAriaBriefing("Couldn't fetch your briefing. Keep focusing on System Design today.");
      }
    };
    fetchBriefing();
  }, [statsData]);

  const handleNavClick = (itemName: string) => {
    setToast(`${itemName} module coming soon!`);
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-[#050810] text-white">Loading stats...</div>;
  }

  const dnaSummary = [
    { label: "HireReady Score", value: `${statsData?.readinessScore || 0}%`, icon: <Trophy className="h-5 w-5 text-indigo-400" /> },
    { label: "XP Points", value: statsData?.user?.xp || 0, icon: <Zap className="h-5 w-5 text-indigo-400" /> },
    { label: "Level", value: statsData?.user?.level || 1, icon: <Building2 className="h-5 w-5 text-indigo-400" /> },
    { label: "Problems Solved", value: statsData?.coding?.solved || 0, icon: <Code2 className="h-5 w-5 text-indigo-400" /> },
  ];

  const skills = [
    { name: "Aptitude Score", progress: statsData?.aptitude?.avgScore || 0 },
    { name: "Interviews Completed", progress: statsData?.interviews?.completed || 0 },
  ];

  const activityFeed = statsData?.interviews?.recent || [
    { title: "Joined HireReady", time: "recently", color: "bg-indigo-500" }
  ];

  return (
    <div className="flex h-screen bg-[#050810] text-white font-sans overflow-hidden selection:bg-indigo-500/30">
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: -20, x: "-50%" }}
            className="fixed top-6 left-1/2 z-50 bg-[#6366F1] text-white px-6 py-3 rounded-lg shadow-xl font-medium"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="fixed md:static bottom-0 w-full md:w-20 lg:w-24 h-16 md:h-full bg-[#0A0F1E] border-t md:border-t-0 md:border-r border-white/10 flex md:flex-col items-center justify-between py-0 md:py-8 px-4 md:px-0 z-40">
        <div className="hidden md:flex items-center justify-center w-full mb-8">
          <TerminalSquare className="text-[#6366F1] h-8 w-8" />
        </div>
        <div className="flex md:flex-col items-center justify-around md:justify-start w-full md:gap-8 flex-1">
          <button className="p-3 bg-[#6366F1]/10 text-[#6366F1] rounded-xl transition-colors relative group">
            <Home className="h-6 w-6" />
            <span className="absolute left-14 bg-[#0A0F1E] border border-white/10 px-2 py-1 rounded text-xs hidden md:group-hover:block opacity-0 group-hover:opacity-100 whitespace-nowrap z-50">Dashboard</span>
          </button>
          {[
            { icon: <Code2 />, name: "CodeForge" },
            { icon: <Mic />, name: "MockStorm" },
            { icon: <Brain />, name: "MindCraft" },
            { icon: <Building2 />, name: "CompanyVerse" },
            { icon: <FileText />, name: "Resume AI" },
            { icon: <Settings />, name: "Settings" }
          ].map((item, idx) => (
            <button key={idx} onClick={() => handleNavClick(item.name)} className="p-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors relative group">
              <span className="[&>svg]:h-6 [&>svg]:w-6">{item.icon}</span>
              <span className="absolute left-14 bg-[#0A0F1E] border border-white/10 px-2 py-1 rounded text-xs hidden md:group-hover:block opacity-0 group-hover:opacity-100 whitespace-nowrap z-50">{item.name}</span>
            </button>
          ))}
        </div>
        <div className="hidden md:flex mt-auto w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 items-center justify-center font-bold text-sm border border-white/20">
          {statsData?.user?.name?.charAt(0) || "U"}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto overflow-x-hidden h-[calc(100vh-64px)] md:h-full relative custom-scrollbar pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto px-6 py-8 md:py-12 w-full">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-12">
            <motion.section variants={fadeInUp} className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/5">
              <div>
                <h1 className="text-3xl md:text-5xl font-bold mb-2">Good morning, {statsData?.user?.name || "Student"}.</h1>
                <p className="text-gray-400 text-lg">Stay locked in.</p>
              </div>
              <div className="flex items-center gap-4 bg-[#0A0F1E] px-4 py-3 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 font-mono text-sm">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-300">{new Date().toLocaleDateString()}</span>
                </div>
                <div className="w-px h-6 bg-white/10" />
                <div className="flex items-center gap-2 font-bold text-[#FF6B6B]">
                  <Flame className="h-5 w-5 fill-[#FF6B6B]" />
                  <span>{statsData?.user?.streak || 0} day streak</span>
                </div>
              </div>
            </motion.section>

            <motion.section variants={fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {dnaSummary.map((item, idx) => (
                <div key={idx} className="bg-[#0A0F1E] border border-white/5 p-5 rounded-2xl flex items-start justify-between group hover:border-indigo-500/30 transition-colors">
                  <div>
                    <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wider">{item.label}</p>
                    <p className="text-2xl font-bold">{item.value}</p>
                  </div>
                  <div className="p-2 bg-indigo-500/10 rounded-lg">{item.icon}</div>
                </div>
              ))}
            </motion.section>

            <motion.section variants={fadeInUp}>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Activity className="text-indigo-400 h-5 w-5" /> Quick Stats
              </h2>
              <div className="bg-[#0A0F1E] border border-white/5 p-6 rounded-2xl space-y-6">
                {skills.map((skill, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-gray-300">{skill.name}</span>
                      <span className="text-indigo-400">{skill.progress}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.section variants={fadeInUp} className="pb-10">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Clock className="text-gray-400 h-5 w-5" /> Recent activity
              </h2>
              <div className="bg-[#0A0F1E] border border-white/5 p-6 rounded-2xl">
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-white/10 before:to-transparent">
                  {activityFeed.map((activity: any, idx: number) => (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className={`flex items-center justify-center w-5 h-5 rounded-full border-4 border-[#0A0F1E] bg-indigo-500 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 absolute left-0 md:left-1/2 -ml-0.5 md:ml-0`} />
                      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-2rem)] ml-8 md:ml-0 p-4 rounded-xl border border-white/5 bg-[#050810] group-hover:border-white/10 transition-colors">
                        <p className="font-medium text-sm text-gray-200">{activity.title || activity.type || 'Activity'}</p>
                        <time className="text-xs text-gray-500 mt-1 block font-mono">{new Date(activity.createdAt || Date.now()).toLocaleDateString()}</time>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          </motion.div>
        </div>
      </main>

      <aside className="hidden xl:flex flex-col w-80 bg-[#0A0F1E] border-l border-white/10 h-full p-6 overflow-y-auto">
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-5 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 opacity-20"><Brain className="h-16 w-16 text-indigo-400" /></div>
          <div className="flex items-center gap-3 mb-3 relative z-10">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              <div className="w-3 h-3 bg-indigo-400 rounded-full animate-pulse" />
            </div>
            <div>
              <p className="font-bold text-sm text-indigo-400">ARIA AI</p>
              <p className="text-xs text-gray-500">Just now</p>
            </div>
          </div>
          {ariaBriefing === null ? (
            <div className="space-y-2 relative z-10">
              <div className="h-4 bg-indigo-500/20 rounded animate-pulse w-full"></div>
              <div className="h-4 bg-indigo-500/20 rounded animate-pulse w-3/4"></div>
            </div>
          ) : (
            <p className="text-sm text-gray-300 leading-relaxed relative z-10 whitespace-pre-wrap">
              {ariaBriefing}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
