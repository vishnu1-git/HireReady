import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { dashboardService } from '../services/dashboardService';
import { 
  Award, Briefcase, Users, FileText, CheckSquare, 
  ArrowRight, Sparkles, Plus, Play, Calendar, ShieldCheck, Flame, Zap, Trophy
} from 'lucide-react';

export default function Dashboard() {
  const { 
    theme, user, interviews, aptitudeHistory, gdRooms, resumeData, getCareerReadinessScore 
  } = useContext(AppContext);
  const navigate = useNavigate();
  const [liveStats, setLiveStats] = useState(null);

  // Load real dashboard stats from DB
  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await dashboardService.getStats();
        if (res.success && res.data) setLiveStats(res.data);
      } catch (e) {
        console.error('Dashboard stats failed:', e);
      }
    };
    if (user) loadStats();
  }, [user]);

  // Guard routing & redirect mentors/admins
  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.role === 'mentor') {
      navigate('/mentor');
    } else if (user.role === 'admin') {
      navigate('/admin');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'candidate') return null;

  const readinessScore = liveStats?.readinessScore || getCareerReadinessScore();
  const xp = liveStats?.user?.xp || 0;
  const level = liveStats?.user?.level || 1;
  const streak = liveStats?.user?.streak || 0;
  const badges = liveStats?.user?.badges || [];

  // Milestone checklists
  const checklists = [
    { text: 'Upload your professional resume', done: !!resumeData, link: '/resume-upload', action: 'Upload' },
    { text: 'Complete an Aptitude timed test', done: aptitudeHistory.length > 0, link: '/aptitude', action: 'Start' },
    { text: 'Take your first AI HR Mock Interview', done: interviews.length > 0, link: '/interview', action: 'Practice' },
    { text: 'Participate in a Group Discussion room', done: gdRooms.length > 0, link: '/group-discussion', action: 'Join' }
  ];

  const doneCount = checklists.filter(item => item.done).length;

  // Calculate statistics averages
  const avgAptitude = aptitudeHistory.length > 0 
    ? Math.round(aptitudeHistory.reduce((sum, item) => sum + item.score, 0) / aptitudeHistory.length) 
    : 0;

  const avgInterview = interviews.length > 0 
    ? Math.round(interviews.reduce((sum, item) => sum + item.score, 0) / interviews.length) 
    : 0;

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">Candidate Hub</h1>
            <p className="text-slate-400 text-xs mt-1">
              Analyze metrics, test your aptitude, and review expert AI interview coaching feedback.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {streak > 0 && (
              <div className="flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/20 px-3 py-1.5 rounded-xl">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold text-orange-400">{streak} day streak</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-indigo-400">Lv.{level} · {xp} XP</span>
            </div>
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-brand-400">
              <Sparkles className="w-4 h-4 text-glow" />
              <span>Target: {user.targetRole}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Grid 1: Radial score and Checklist */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Radial score card */}
          <GlassCard glow={true} className="flex flex-col items-center justify-center text-center">
            <p className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-4">Placement Readiness Score</p>
            
            {/* SVG Radial circle */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  className="stroke-slate-800 fill-none"
                  strokeWidth="8"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  className="stroke-brand-500 fill-none"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 68}
                  strokeDashoffset={2 * Math.PI * 68 * (1 - readinessScore / 100)}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                />
              </svg>
              <div className="absolute text-center">
                <span className="font-display font-extrabold text-4xl text-glow">{readinessScore}%</span>
                <span className="text-[10px] text-slate-400 block font-bold uppercase mt-0.5">Ready</span>
              </div>
            </div>

            <div className="mt-6 space-y-1">
              <h3 className="font-display font-bold text-sm text-slate-200">
                {readinessScore > 80 ? 'Placement Secured Level' : readinessScore > 50 ? 'Intermediate Candidate' : 'Beginner Candidate'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                {readinessScore > 80 
                  ? 'Excellent profile index! Practice mock interviews consistently to maintain active confidence states.' 
                  : 'Complete your placement roadmap milestones below to raise your success likelihood.'}
              </p>
            </div>
          </GlassCard>

          {/* Gamified Checklist */}
          <GlassCard className="lg:col-span-2">
            <div className="flex justify-between items-center border-b border-slate-850 pb-3 mb-4 dark:border-slate-800/60">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200">Placement Preparation Checklist</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Perform practice loops to verify profile credentials</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 bg-brand-600/10 border border-brand-500/20 text-brand-400 rounded-lg">
                {doneCount} / 4 Completed
              </span>
            </div>

            {/* Checklist elements */}
            <div className="space-y-3.5">
              {checklists.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    item.done 
                      ? 'bg-emerald-500/5 border-emerald-500/10 dark:border-emerald-500/10 text-slate-300'
                      : theme === 'dark'
                        ? 'bg-[#0d1220] border-slate-850 text-slate-400'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="flex items-center space-x-3 text-xs font-medium">
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                      item.done 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'border-slate-600 dark:border-slate-700'
                    }`}>
                      {item.done && <CheckSquare className="w-3.5 h-3.5" />}
                    </div>
                    <span className={item.done ? 'line-through text-slate-500' : ''}>{item.text}</span>
                  </div>
                  {!item.done && (
                    <Link
                      to={item.link}
                      className="flex items-center space-x-1 text-[11px] font-bold text-brand-400 hover:text-brand-300 transition-colors uppercase tracking-wider"
                    >
                      <span>{item.action}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                  {item.done && (
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center">
                      <ShieldCheck className="w-3.5 h-3.5 mr-0.5" /> Checked
                    </span>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Dynamic Grid 2: Statistics counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Interviews Logged', val: interviews.length, color: 'text-brand-400', icon: Briefcase },
            { label: 'Avg Interview Score', val: avgInterview > 0 ? `${avgInterview}%` : 'N/A', color: 'text-indigo-400', icon: Sparkles },
            { label: 'Avg Aptitude Score', val: avgAptitude > 0 ? `${avgAptitude}%` : 'N/A', color: 'text-cyan-400', icon: Award },
            { label: 'GD Rooms Joined', val: gdRooms.length, color: 'text-emerald-400', icon: Users }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <GlassCard key={idx} className="p-4" hoverable={false}>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block leading-tight">
                    {stat.label}
                  </span>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <p className={`text-2xl sm:text-3xl font-display font-extrabold mt-2 ${stat.color}`}>{stat.val}</p>
              </GlassCard>
            );
          })}
        </div>

        {/* Dynamic Grid 3: History lists */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Interview history panel */}
          <GlassCard className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-850 pb-3 dark:border-slate-800/60">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200">AI Mock Interview Logs</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Click any record to review complete question feedback</p>
              </div>
              <Link
                to="/interview"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-[11px] font-bold shadow-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Session</span>
              </Link>
            </div>

            {interviews.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs">
                No mock interviews taken yet. Start an interview simulation to receive AI reports!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b text-slate-400 font-bold uppercase tracking-wider ${
                      theme === 'dark' ? 'border-slate-850' : 'border-slate-100'
                    }`}>
                      <th className="pb-2.5">Track Name</th>
                      <th className="pb-2.5">Date</th>
                      <th className="pb-2.5">Duration</th>
                      <th className="pb-2.5">Score</th>
                      <th className="pb-2.5 text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interviews.map((int) => (
                      <tr 
                        key={int.id} 
                        className={`border-b group hover:bg-slate-900/10 dark:hover:bg-slate-900/40 ${
                          theme === 'dark' ? 'border-slate-850' : 'border-slate-100'
                        }`}
                      >
                        <td className="py-3 font-semibold text-slate-200">{int.track}</td>
                        <td className="py-3 text-slate-400">{int.date}</td>
                        <td className="py-3 text-slate-400">{int.duration}</td>
                        <td className="py-3">
                          <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                            int.score >= 80 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : int.score >= 60 
                                ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {int.score}%
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <Link
                            to={`/feedback/${int.id}`}
                            className="inline-flex items-center space-x-0.5 text-brand-400 hover:text-brand-300 font-bold"
                          >
                            <span>Analyze</span>
                            <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>

          {/* Aptitude summary side card */}
          <GlassCard className="space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-slate-200">Aptitude Progress</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Average scores mapped by topic</p>
            </div>

            {aptitudeHistory.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No quizzes attempted yet. Solve quantitative logical sheets to test analytics.
              </div>
            ) : (
              <div className="space-y-4 text-xs font-semibold text-slate-300">
                {['Quantitative', 'Logical', 'Verbal'].map((cat) => {
                  const items = aptitudeHistory.filter(h => h.category === cat);
                  const avg = items.length > 0 
                    ? Math.round(items.reduce((s, i) => s + i.score, 0) / items.length) 
                    : 0;

                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between">
                        <span>{cat} Ability</span>
                        <span className="text-brand-400">{avg > 0 ? `${avg}%` : 'No attempts'}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full"
                          style={{ width: `${avg}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}

                <div className="pt-2 border-t border-slate-850 dark:border-slate-800/60">
                  <Link
                    to="/aptitude"
                    className="flex justify-center items-center space-x-1 w-full bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-350 hover:bg-slate-800 py-2 rounded-lg transition-colors"
                  >
                    <Play className="w-3 h-3 fill-slate-350" />
                    <span>Practice Tests</span>
                  </Link>
                </div>
              </div>
            )}
          </GlassCard>
        </div>

      </div>
    </div>
  );
}
