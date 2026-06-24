import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  Sparkles, Briefcase, Award, Users, ChevronRight, CheckCircle2, 
  HelpCircle, UserCheck, Play, ArrowRight, BrainCircuit 
} from 'lucide-react';

export default function LandingPage() {
  const { theme } = useContext(AppContext);
  
  // Placement Success Calculator state
  const [projects, setProjects] = useState(2);
  const [dsaScore, setDsaScore] = useState(60);
  const [interviewsDone, setInterviewsDone] = useState(1);
  const [confidence, setConfidence] = useState(50);

  // Chat sandbox state
  const [demoMessage, setDemoMessage] = useState('');
  const [demoResponse, setDemoResponse] = useState({
    sender: 'Aria',
    text: "Hi there! I am Aria, your AI Recruitment Coach. Type a sample answer to the HR question: 'Why should we hire you?' and click Analyze to test my intelligence!"
  });
  const [demoAnalyzing, setDemoAnalyzing] = useState(false);

  // Calculate Success score
  const calculateSuccess = () => {
    const projPoints = Math.min(projects * 15, 30);
    const dsaPoints = Math.min(dsaScore * 0.35, 35);
    const intPoints = Math.min(interviewsDone * 10, 20);
    const confPoints = Math.min(confidence * 0.15, 15);
    return Math.round(projPoints + dsaPoints + intPoints + confPoints);
  };

  const scoreResult = calculateSuccess();

  // Mini Sandbox Chat logic
  const handleDemoAnalyze = (e) => {
    e.preventDefault();
    if (!demoMessage.trim()) return;

    setDemoResponse({ sender: 'User', text: demoMessage });
    setDemoAnalyzing(true);

    setTimeout(() => {
      const length = demoMessage.length;
      let review = '';
      if (length < 20) {
        review = "⚠️ Feedback (Score: 45/100): Your response is too short. Try to elaborate on how your practical projects solve real organizational problems rather than just saying you are a hard worker.";
      } else if (demoMessage.toLowerCase().includes('learn') || demoMessage.toLowerCase().includes('project')) {
        review = "✅ Feedback (Score: 82/100): Solid answer! You focused well on learning agility and project building. To excel, mention specific technologies and the metrics of success you achieved.";
      } else {
        review = "✅ Feedback (Score: 72/100): Good professional vocabulary. Make sure to back your credentials with tangible achievements or a story using the STAR framework (Situation, Task, Action, Result).";
      }

      setDemoResponse({
        sender: 'Aria',
        text: review
      });
      setDemoAnalyzing(false);
    }, 1500);
  };

  return (
    <div className={`min-h-screen relative overflow-hidden transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      {/* Decorative Blur Orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-violet-600/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none"></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center relative z-10">
        <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-6 border ${
          theme === 'dark' 
            ? 'bg-brand-950/40 border-brand-500/20 text-brand-400' 
            : 'bg-brand-50 border-brand-100 text-brand-600'
        }`}>
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Placement Accelerator</span>
        </div>

        <h1 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight leading-tight">
          Placement Preparation,<br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-brand-400 via-indigo-500 to-cyan-400 bg-clip-text text-transparent text-glow">
            Supercharged by AI.
          </span>
        </h1>
        
        <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal">
          Train with realistic HR interview avatars, master quantitative and logical reasoning tests, and dominate peer group discussions to land your dream career role.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link
            to="/auth"
            className="flex items-center space-x-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all transform active:scale-95 duration-150"
          >
            <span>Start Practicing Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#sandbox"
            className={`flex items-center space-x-2 px-7 py-3.5 rounded-xl border font-semibold text-sm transition-all transform active:scale-95 duration-150 ${
              theme === 'dark'
                ? 'border-slate-800 bg-slate-900/50 text-slate-300 hover:bg-slate-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Play className="w-4 h-4 fill-slate-400" />
            <span>Try AI Recruiter Demo</span>
          </a>
        </div>

        {/* Stats Strip */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { metric: '94%', label: 'Placement Rate' },
            { metric: '15,000+', label: 'Mock Interviews Taken' },
            { metric: '200+', label: 'Aptitude Question Bank' },
            { metric: '10+', label: 'Target Career Tracks' }
          ].map((stat, i) => (
            <div key={i} className="p-4 border-r border-slate-800/10 last:border-0 dark:border-slate-800/60">
              <p className="text-3xl font-extrabold font-display bg-gradient-to-r from-brand-400 to-indigo-500 bg-clip-text text-transparent">
                {stat.metric}
              </p>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Sandbox Division */}
      <div id="sandbox" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Interactive AI Chat sandbox demo */}
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-brand-400 uppercase tracking-widest mb-2">
                <BrainCircuit className="w-4 h-4" />
                <span>Interactive Recruiter Simulation</span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
                Test Aria, Our Smart Recruitment Specialist
              </h2>
              <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                Experience HireReady’s real-time transcript critiques immediately. Aria checks your vocabulary structure, syntax lengths, and technical keywords.
              </p>
            </div>

            <GlassCard glow={true}>
              <div className={`p-3.5 rounded-lg text-xs font-mono mb-4 border ${
                theme === 'dark' ? 'bg-[#0d121f] border-slate-800' : 'bg-slate-100 border-slate-200'
              }`}>
                <p className="text-slate-400 font-semibold mb-1">CURRENT HR QUESTION SELECTION:</p>
                <p className="text-emerald-400">“Why should we hire you over other freshers?”</p>
              </div>

              {/* Chat Thread */}
              <div className="space-y-3.5 min-h-[160px] flex flex-col justify-end">
                <div className={`p-4 rounded-xl text-xs max-w-[85%] self-start ${
                  theme === 'dark' ? 'bg-slate-900 border border-slate-800' : 'bg-slate-100'
                }`}>
                  <p className="font-bold text-brand-400 mb-1">Aria (AI Coach)</p>
                  <p className="leading-relaxed whitespace-pre-wrap">{demoResponse.text}</p>
                </div>

                {demoResponse.sender === 'User' && (
                  <div className="p-4 rounded-xl text-xs max-w-[85%] self-end bg-brand-600 text-white shadow-md">
                    <p className="font-bold mb-1">You (Candidate)</p>
                    <p>{demoResponse.text}</p>
                  </div>
                )}

                {demoAnalyzing && (
                  <div className="flex items-center space-x-1.5 text-xs text-slate-400 pl-3">
                    <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                    <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                    <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                    <span className="ml-1 text-[11px]">Aria is auditing your vocabulary...</span>
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={handleDemoAnalyze} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={demoMessage}
                  onChange={(e) => setDemoMessage(e.target.value)}
                  placeholder="Type your response here..."
                  className={`flex-1 text-xs rounded-lg px-3.5 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                    theme === 'dark' 
                      ? 'bg-[#0b0f19] border-slate-800 text-white' 
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                  disabled={demoAnalyzing}
                />
                <button
                  type="submit"
                  disabled={demoAnalyzing || !demoMessage.trim()}
                  className="bg-brand-600 text-white text-xs font-semibold px-5 py-3 rounded-lg hover:bg-brand-500 disabled:opacity-50 transition-colors shadow-md shadow-brand-900/10 flex items-center space-x-1"
                >
                  <span>Analyze</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </form>
            </GlassCard>
          </div>

          {/* Dynamic Placement Success Calculator Widget */}
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2">
                <Award className="w-4 h-4" />
                <span>Active Success Analytics</span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
                Simulate Your Placement Readiness
              </h2>
              <p className="text-slate-400 text-sm mt-2 leading-relaxed">
                Adjust the career milestones below to see your placement probability index. Watch how mock interview practices and robust portfolios multiply your opportunities.
              </p>
            </div>

            <GlassCard className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-500/10 to-transparent pointer-events-none"></div>
              
              {/* Score Display */}
              <div className="flex items-center justify-between border-b border-slate-850 pb-5 mb-5 dark:border-slate-800/60">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Placement Readiness Success Index</p>
                  <p className="text-2xl font-display font-extrabold text-indigo-400 mt-1">
                    {scoreResult}% Ready
                  </p>
                </div>
                <div className={`text-xs px-3 py-1.5 rounded-full font-bold border ${
                  scoreResult > 80 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : scoreResult > 55 
                      ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' 
                      : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {scoreResult > 80 ? 'Placement Star' : scoreResult > 55 ? 'Rising Candidate' : 'Needs Practice'}
                </div>
              </div>

              {/* Slider Slates */}
              <div className="space-y-4">
                {/* Sliders 1 */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1 text-slate-300">
                    <span>Robust Projects Built</span>
                    <span className="text-brand-400">{projects} Projects</span>
                  </div>
                  <input
                    type="range" min="0" max="4" step="1"
                    value={projects}
                    onChange={(e) => setProjects(Number(e.target.value))}
                    className="w-full accent-brand-500 cursor-pointer"
                  />
                </div>
                {/* Sliders 2 */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1 text-slate-300">
                    <span>Technical & DSA Aptitude Score</span>
                    <span className="text-brand-400">{dsaScore}%</span>
                  </div>
                  <input
                    type="range" min="10" max="100" step="5"
                    value={dsaScore}
                    onChange={(e) => setDsaScore(Number(e.target.value))}
                    className="w-full accent-brand-500 cursor-pointer"
                  />
                </div>
                {/* Sliders 3 */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1 text-slate-300">
                    <span>Mock Interviews Practiced</span>
                    <span className="text-brand-400">{interviewsDone} Interviews</span>
                  </div>
                  <input
                    type="range" min="0" max="5" step="1"
                    value={interviewsDone}
                    onChange={(e) => setInterviewsDone(Number(e.target.value))}
                    className="w-full accent-brand-500 cursor-pointer"
                  />
                </div>
                {/* Sliders 4 */}
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1 text-slate-300">
                    <span>Self Confidence Level</span>
                    <span className="text-brand-400">{confidence}%</span>
                  </div>
                  <input
                    type="range" min="20" max="100" step="5"
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                    className="w-full accent-brand-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="mt-5 text-center bg-slate-950/20 dark:bg-slate-900/40 p-3 rounded-lg text-[11px] leading-relaxed text-slate-400">
                {scoreResult > 80 
                  ? "🎉 Amazing! You have a high profile index. Recruiters prioritize candidates with structured mock runs and custom technical portfolios." 
                  : "💡 Pro Tip: Practicing 2 more simulated AI interviews and improving your logical test scores will increase your probability index by 18%!"}
              </div>
            </GlassCard>
          </div>

        </div>
      </div>

      {/* Visual Feature Grids */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10 border-t border-slate-900/10 dark:border-slate-900">
        <div className="text-center mb-12">
          <h2 className="font-display font-extrabold text-3xl">
            Complete Placement Arsenal
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto mt-2">
            Every feature you need to overcome job search anxiety, optimize your presentation credentials, and test your logical skills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Briefcase,
              title: 'AI Resume Scanner & Parsing',
              desc: 'Upload your resume to extract key professional metrics instantly. Aria suggests detailed adjustments to pass heavy automated ATS screening filters.'
            },
            {
              icon: BrainCircuit,
              title: 'Interactive AI Mock HR',
              desc: 'Simulate face-to-face webcam mock sessions. Get detailed feedback transcripts explaining structural flaws and exact terms needed for high ratings.'
            },
            {
              icon: Award,
              title: 'Timed Aptitude & Verbal Tests',
              desc: 'Take quantitative, verbal, and logical reasoning quizzes under time pressure. Review detailed, structured mathematical formula explanations.'
            },
            {
              icon: Users,
              title: 'Simulated GD Boardrooms',
              desc: 'Step into peer boardrooms with responsive active AI opponents. Practice pacing, logical structured interjections, and validation skills.'
            },
            {
              icon: UserCheck,
              title: 'Collaborative Mentor Grading',
              desc: 'Need human expert views? Upload your interview results to our verified Mentor Queue for construct reviews and official digital credentials.'
            },
            {
              icon: HelpCircle,
              title: 'Central Telemetry Controls',
              desc: 'Admins monitor active sessions and edit user listings. Directly add or update aptitude questions to customize active testing pools.'
            }
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <GlassCard key={i} className="hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                <div className="w-10 h-10 rounded-lg bg-brand-600/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-base mb-2 text-slate-200">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
