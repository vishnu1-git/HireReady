import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  ShieldAlert, Sparkles, Users, Award, Briefcase, 
  Trash2, Plus, CheckCircle, RefreshCw, Layers, PlusCircle, Check 
} from 'lucide-react';
import { adminService } from '../services/adminService';

export default function AdminDashboard() {
  const { 
    theme, user, mockAllUsers, interviews, aptitudeHistory, gdRooms, 
    aptitudeQuestions, addAptitudeQuestion, deleteAptitudeQuestion 
  } = useContext(AppContext);
  const navigate = useNavigate();

  // MCQ Creator Form state
  const [newCat, setNewCat] = useState('Quantitative');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // System Stats state
  const [systemStats, setSystemStats] = useState({
    totalUsers: 0,
    totalInterviews: 0,
    totalAptitudeTests: 0,
    totalGdRooms: 0
  });

  const fetchStats = async () => {
    try {
      const res = await adminService.getDashboardStats();
      if (res && res.success && res.data) {
        setSystemStats({
          totalUsers: res.data.totalUsers || 0,
          totalInterviews: res.data.totalInterviews || 0,
          totalAptitudeTests: res.data.totalAptitudeTests || 0,
          totalGdRooms: res.data.totalGdRooms || 0
        });
      }
    } catch (e) {
      console.error('Failed to load system stats:', e);
    }
  };

  // Guard routing & redirect non-admins
  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.role === 'candidate') {
      navigate('/dashboard');
    } else if (user.role === 'mentor') {
      navigate('/mentor');
    } else if (user.role === 'admin') {
      fetchStats();
    }
  }, [user, navigate]);

  if (!user || user.role !== 'admin') return null;

  const handleAddMCQ = (e) => {
    e.preventDefault();
    if (!newQuestionText.trim() || !optA.trim() || !optB.trim() || !explanation.trim()) return;

    const newQuestion = {
      category: newCat,
      question: newQuestionText,
      options: [optA, optB, optC || 'N/A', optD || 'N/A'],
      correctIndex: Number(correctIndex),
      explanation
    };

    // Save using context state
    addAptitudeQuestion(newQuestion);

    // Form resets
    setNewQuestionText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectIndex(0);
    setExplanation('');

    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      fetchStats(); // Refresh stats after adding a question
    }, 2000);
  };

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">

        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-4 dark:border-slate-800/60">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">System Administration</h1>
            <p className="text-slate-400 text-xs mt-1">Monitor site operations, view user telemetry, and customize the timed aptitude question banks.</p>
          </div>
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-red-400">
            <ShieldAlert className="w-4 h-4 text-glow" />
            <span>Admin Console</span>
          </div>
        </div>

        {/* Telemetry strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Registered Accounts', count: systemStats.totalUsers, color: 'text-brand-400', icon: Users },
            { label: 'Total Mock Interviews', count: systemStats.totalInterviews, color: 'text-indigo-400', icon: Briefcase },
            { label: 'Timed Tests Completed', count: systemStats.totalAptitudeTests, color: 'text-cyan-400', icon: Award },
            { label: 'Active GD Rooms', count: systemStats.totalGdRooms, color: 'text-emerald-400', icon: Layers }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <GlassCard key={idx} className="p-4" hoverable={false}>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block leading-tight">{stat.label}</span>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <p className="text-2xl font-display font-extrabold mt-2 text-slate-200">{stat.count}</p>
              </GlassCard>
            );
          })}
        </div>

        {/* Dual panels: user directories & question editor */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT PANELS: USER LISTS & MCQ CREATOR FORM */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* User Directory */}
            <GlassCard className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200">User Account Telemetry</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Directory details of simulated active users</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b text-slate-400 font-bold uppercase tracking-wider ${
                      theme === 'dark' ? 'border-slate-850' : 'border-slate-100'
                    }`}>
                      <th className="pb-2">Account Name</th>
                      <th className="pb-2">Email</th>
                      <th className="pb-2">Role Permissions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockAllUsers.map((item, idx) => (
                      <tr 
                        key={idx} 
                        className={`border-b ${
                          theme === 'dark' ? 'border-slate-850' : 'border-slate-100'
                        }`}
                      >
                        <td className="py-2.5 font-semibold text-slate-200">{item.name}</td>
                        <td className="py-2.5 text-slate-400">{item.email}</td>
                        <td className="py-2.5">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                            item.role === 'admin' 
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                              : item.role === 'mentor' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {item.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>

            {/* MCQ CREATOR FORM */}
            <GlassCard className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200">Aptitude MCQ Builder Form</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Add custom questions to the central quiz bank database</p>
              </div>

              <form onSubmit={handleAddMCQ} className="space-y-4 text-xs">
                {submitSuccess && (
                  <div className="p-3 text-xs bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center space-x-1.5 animate-pulse">
                    <CheckCircle className="w-4 h-4" />
                    <span>MCQ question successfully added to the active database!</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Category Track
                    </label>
                    <select
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                      className={`w-full text-xs px-2.5 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="Quantitative">Quantitative</option>
                      <option value="Logical">Logical</option>
                      <option value="Verbal">Verbal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Correct Answer Option Index
                    </label>
                    <select
                      value={correctIndex}
                      onChange={(e) => setCorrectIndex(Number(e.target.value))}
                      className={`w-full text-xs px-2.5 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="0">Option A (Index 0)</option>
                      <option value="1">Option B (Index 1)</option>
                      <option value="2">Option C (Index 2)</option>
                      <option value="3">Option D (Index 3)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Question Text
                  </label>
                  <textarea
                    rows="2"
                    value={newQuestionText}
                    onChange={(e) => setNewQuestionText(e.target.value)}
                    placeholder="Enter the mathematical or verbal problem statement..."
                    className={`w-full text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 border resize-none ${
                      theme === 'dark' 
                        ? 'bg-[#0b0f19] border-slate-800 text-white' 
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                {/* Multiple choice options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Option A</label>
                    <input
                      type="text" value={optA} onChange={(e) => setOptA(e.target.value)}
                      placeholder="Option A value"
                      className={`w-full text-xs px-3 py-2 rounded-lg border ${
                        theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Option B</label>
                    <input
                      type="text" value={optB} onChange={(e) => setOptB(e.target.value)}
                      placeholder="Option B value"
                      className={`w-full text-xs px-3 py-2 rounded-lg border ${
                        theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Option C (Optional)</label>
                    <input
                      type="text" value={optC} onChange={(e) => setOptC(e.target.value)}
                      placeholder="Option C value"
                      className={`w-full text-xs px-3 py-2 rounded-lg border ${
                        theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Option D (Optional)</label>
                    <input
                      type="text" value={optD} onChange={(e) => setOptD(e.target.value)}
                      placeholder="Option D value"
                      className={`w-full text-xs px-3 py-2 rounded-lg border ${
                        theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Step-by-step Explanatory Solution Rationale
                  </label>
                  <textarea
                    rows="3"
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Describe mathematical formulas or logical definitions..."
                    className={`w-full text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500 border resize-none ${
                      theme === 'dark' 
                        ? 'bg-[#0b0f19] border-slate-800 text-white' 
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!newQuestionText.trim() || !optA.trim() || !explanation.trim()}
                  className="w-full bg-brand-600 hover:bg-brand-500 text-white py-2.5 rounded-lg text-xs font-bold shadow-md transition-colors flex items-center justify-center space-x-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Question to active Bank</span>
                </button>
              </form>
            </GlassCard>

          </div>

          {/* RIGHT PANELS: ACTIVE QUESTIONS DATABASE */}
          <GlassCard className="space-y-4">
            <div>
              <h3 className="font-display font-bold text-base text-slate-200">Quiz Database</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Edit or delete preloaded testing questions</p>
            </div>

            {/* Questions database list */}
            <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
              {aptitudeQuestions.map((q) => (
                <div 
                  key={q.id} 
                  className={`p-3 rounded-lg border space-y-2 text-xs relative group ${
                    theme === 'dark' ? 'bg-[#0d121f] border-slate-850' : 'bg-white border-slate-200'
                  }`}
                >
                  {/* Delete button */}
                  <button
                    onClick={async () => {
                      await deleteAptitudeQuestion(q.id);
                      fetchStats();
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Delete Question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex justify-between items-center pr-6">
                    <span className="text-[9px] px-2 py-0.5 bg-brand-500/10 border border-brand-500/20 text-brand-400 font-bold rounded uppercase">
                      {q.category}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">{q.id}</span>
                  </div>

                  <p className="font-semibold text-slate-250 leading-relaxed pr-6">{q.question}</p>
                </div>
              ))}
            </div>
          </GlassCard>

        </div>

      </div>
    </div>
  );
}
