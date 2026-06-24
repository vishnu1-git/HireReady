import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  User, Key, Plus, Trash2, CheckCircle2, 
  HelpCircle, ShieldCheck, Sparkles, LogOut, Award 
} from 'lucide-react';

export default function ProfilePage() {
  const { theme, user, loginUser, logoutUser, resumeData, setResumeData } = useContext(AppContext);
  const navigate = useNavigate();

  // Settings form state
  const [name, setName] = useState(user?.name || '');
  const [track, setTrack] = useState(user?.targetRole || 'Frontend Developer');
  const [education, setEducation] = useState('B.Tech Computer Science');
  const [newSkill, setNewSkill] = useState('');
  const [apiKey, setApiKey] = useState(user?.geminiApiKey || '');

  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!user) {
    navigate('/auth');
    return null;
  }

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Update global state by re-logging in
    loginUser(name, user.role, track);
    
    // Update API Key inside global state
    const rootUser = JSON.parse(localStorage.getItem('user'));
    if (rootUser) {
      rootUser.geminiApiKey = apiKey;
      localStorage.setItem('user', JSON.stringify(rootUser));
    }
    
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;

    // Append to resume skills state
    const currentSkills = resumeData?.skills || ['React', 'JavaScript', 'HTML/CSS'];
    if (!currentSkills.includes(newSkill)) {
      const updated = [...currentSkills, newSkill];
      setResumeData(prev => ({
        ...(prev || { experienceLevel: 'Fresher', improvements: [], suggestedRoles: [] }),
        skills: updated
      }));
    }
    setNewSkill('');
  };

  const handleDeleteSkill = (skillToDelete) => {
    const currentSkills = resumeData?.skills || ['React', 'JavaScript', 'HTML/CSS'];
    const filtered = currentSkills.filter(s => s !== skillToDelete);
    setResumeData(prev => ({
      ...prev,
      skills: filtered
    }));
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const activeSkillsList = resumeData?.skills || ['React', 'JavaScript', 'HTML/CSS'];

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-4xl mx-auto space-y-8 relative z-10">

        {/* Header */}
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl">Profile Settings</h1>
          <p className="text-slate-400 text-xs mt-1">Manage target placement credentials, skill tags, and secure Gemini API connectors.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT FORM CONTENT: PROFILE AND KEY SETTINGS */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Core Details Form */}
            <GlassCard className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200">Account Benchmarks</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Customize details used for AI mock grading prompts</p>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
                {saveSuccess && (
                  <div className="p-3 text-xs bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 rounded-lg flex items-center space-x-1.5 animate-pulse">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Profile settings successfully synchronized!</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Display Name
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full text-xs pl-9 pr-3 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Education Track
                    </label>
                    <input
                      type="text" value={education} onChange={(e) => setEducation(e.target.value)}
                      className={`w-full text-xs px-3 py-2.5 rounded-lg border ${
                        theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Target Placement Track
                    </label>
                    <select
                      value={track}
                      onChange={(e) => setTrack(e.target.value)}
                      className={`w-full text-xs px-2.5 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="Frontend Developer">Frontend Developer</option>
                      <option value="Fullstack Developer">Fullstack Developer</option>
                      <option value="Data Analyst">Data Analyst</option>
                      <option value="Product Manager">Product Manager</option>
                      <option value="General HR Specialist">General HR Specialist</option>
                    </select>
                  </div>
                </div>

                {/* API KEY SECTION */}
                <div className="pt-4 border-t border-slate-850 dark:border-slate-800/60 space-y-4">
                  <div>
                    <h4 className="font-display font-bold text-sm text-slate-200 flex items-center">
                      <Key className="w-4 h-4 text-brand-450 mr-1.5" />
                      <span>Google Gemini API Connector (Premium)</span>
                    </h4>
                    <p className="text-[11px] text-slate-450 mt-0.5 leading-relaxed">
                      Optionally paste your private API key to switch mock evaluations to real LLM feedback. The key is securely saved client-side only.
                    </p>
                  </div>

                  <div>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="AIzaSy..."
                      className={`w-full text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                        theme === 'dark' 
                          ? 'bg-slate-950 border-slate-800 text-white' 
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>

                  <div className="p-3 bg-brand-600/5 border border-brand-500/10 text-[10px] leading-relaxed text-slate-400 rounded-lg flex items-start space-x-2">
                    <Sparkles className="w-4 h-4 text-brand-400 mt-0.5 flex-shrink-0" />
                    <span>
                      How to get a key: Go to Google AI Studio, click "Get API Key" (available for free), copy it, and paste it here. If left blank, HireReady will run our smart heuristic simulator!
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors"
                  >
                    Save Account Settings
                  </button>
                </div>

              </form>
            </GlassCard>

          </div>

          {/* RIGHT PANELS: SKILLS MANAGER & SESSION CONTROLS */}
          <div className="space-y-6">
            
            {/* Skills manager card */}
            <GlassCard hoverable={false} className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200 font-display">Target Skills Matrix</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Keywords referenced during AI interview loops</p>
              </div>

              {/* Skill Tag editor */}
              <form onSubmit={handleAddSkill} className="flex gap-2 text-xs">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="React, SQL, Java..."
                  className={`flex-1 text-xs rounded-lg px-2.5 py-2 border ${
                    theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200'
                  }`}
                />
                <button
                  type="submit"
                  disabled={!newSkill.trim()}
                  className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold p-2.5 rounded-lg transition-colors flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              {/* Skill Tag list */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-850 dark:border-slate-800/60">
                {activeSkillsList.map((skill, idx) => (
                  <span 
                    key={idx} 
                    className="pl-2.5 pr-1.5 py-0.5 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-full text-[10px] font-bold flex items-center gap-1"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(skill)}
                      className="p-0.5 rounded-full hover:bg-brand-500/20 text-slate-400 hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </GlassCard>

            {/* Session Settings controls */}
            <GlassCard hoverable={false} className="space-y-4">
              <h4 className="text-xs uppercase font-bold tracking-wider text-slate-450 border-b border-slate-850 pb-2 dark:border-slate-800/60">Session Settings</h4>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-1.5 border border-red-500/20 bg-red-500/5 text-red-400 hover:bg-red-500/10 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out Session</span>
              </button>
            </GlassCard>

          </div>

        </div>

      </div>
    </div>
  );
}
