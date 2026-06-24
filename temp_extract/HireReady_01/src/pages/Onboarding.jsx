import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { request } from '../services/api';
import GlassCard from '../components/ui/GlassCard';
import {
  CheckCircle, ChevronRight, ChevronLeft, Sparkles, RefreshCw,
  User, Target, BookOpen, Calendar, Trophy
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'About You', icon: User, desc: 'Tell us your background' },
  { id: 2, title: 'Target Roles', icon: Target, desc: 'Where do you want to go?' },
  { id: 3, title: 'Target Companies', icon: Trophy, desc: 'Dream companies to crack' },
  { id: 4, title: 'Skills & Gaps', icon: BookOpen, desc: 'What you know & need' },
  { id: 5, title: 'Timeline', icon: Calendar, desc: 'When is your deadline?' },
];

const ROLE_OPTIONS = ['Software Engineer', 'Data Analyst', 'Product Manager', 'Full Stack Developer',
  'Backend Engineer', 'Frontend Engineer', 'Data Scientist', 'DevOps Engineer', 'ML Engineer', 'Other'];

const COMPANY_OPTIONS = ['Google', 'Amazon', 'Microsoft', 'TCS', 'Infosys', 'Wipro', 'Flipkart',
  'Swiggy', 'Zomato', 'Razorpay', 'Accenture', 'Deloitte', 'PhonePe', 'Paytm', 'Other'];

const SKILL_OPTIONS = ['JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'SQL', 'MongoDB',
  'DSA', 'System Design', 'Machine Learning', 'AWS', 'Docker', 'Git', 'REST APIs'];

const WEAK_OPTIONS = ['DSA', 'System Design', 'Aptitude', 'Communication', 'Behavioral Questions',
  'Database', 'Operating Systems', 'Networking', 'OOP Concepts', 'Problem Solving'];

export default function Onboarding() {
  const { user, theme } = useContext(AppContext);
  const navigate = useNavigate();
  const dark = theme === 'dark';

  const [step, setStep] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    branch: '',
    cgpa: '',
    year: '',
    college: '',
    targetRoles: [],
    targetCompanies: [],
    currentSkills: [],
    weakAreas: [],
    targetDate: '',
    dailyHours: '2',
    hasBacklog: false,
  });

  const toggleArrayItem = (field, item) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const handleSubmit = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await request('/auth/generate-roadmap', {
        method: 'POST',
        body: JSON.stringify({
          name: user?.name || 'Student',
          targetRole: form.targetRoles[0] || 'Software Engineer',
          targetCompanies: form.targetCompanies,
          cgpa: form.cgpa,
          skills: form.currentSkills,
          weakAreas: form.weakAreas,
          targetDate: form.targetDate,
        }),
      });
      if (res.success) {
        setRoadmap(res.data.roadmap);
      } else {
        // Use fallback roadmap
        setRoadmap([
          { week: 1, focus: 'DSA Fundamentals', tasks: ['Arrays & Strings (LeetCode Easy)', 'HashMap & Set patterns', '2 mock aptitude tests'] },
          { week: 2, focus: `${form.targetRoles[0] || 'Core'} Skills`, tasks: ['Domain-specific concepts', 'Project walkthrough practice', '3 behavioral questions daily'] },
          { week: 3, focus: 'Mock Interviews', tasks: ['5 AI mock technical interviews', '10 behavioral questions STAR-method', `${form.targetCompanies[0] || 'Target'} company research`] },
          { week: 4, focus: 'Final Sprint', tasks: ['LeetCode medium-hard daily', 'Resume/LinkedIn optimization', 'Offer negotiation prep'] },
        ]);
      }
    } catch (e) {
      setRoadmap([
        { week: 1, focus: 'DSA Fundamentals', tasks: ['Arrays, Strings, HashMaps', 'Two pointer & sliding window', 'Daily aptitude practice'] },
        { week: 2, focus: 'Core Technical Skills', tasks: ['Domain concepts', 'System design basics', 'Database & OS revision'] },
        { week: 3, focus: 'Mock Interviews', tasks: ['AI interview sessions daily', 'Company-specific question banks', 'Group discussion practice'] },
        { week: 4, focus: 'Polish & Apply', tasks: ['Resume optimization', 'Online assessments practice', 'Network with alumni'] },
      ]);
    } finally {
      setGenerating(false);
    }
  };

  const bg = dark ? 'bg-slate-950' : 'bg-slate-50';
  const text = dark ? 'text-white' : 'text-slate-900';

  if (roadmap) {
    return (
      <div className={`min-h-screen ${bg} ${text} py-12 px-4`}>
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-brand-500/10 border-2 border-brand-500/30 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8 text-brand-400" />
            </div>
            <h2 className="font-display font-extrabold text-2xl bg-gradient-to-r from-brand-400 to-indigo-400 bg-clip-text text-transparent">
              Your Personalized Study Roadmap
            </h2>
            <p className="text-slate-400 text-sm">AI-curated prep plan by Gemini, based on your profile</p>
          </div>

          {/* Roadmap weeks */}
          <div className="space-y-4">
            {roadmap.map((week, i) => (
              <GlassCard key={i} className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-500 flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0">
                    W{week.week}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-sm">{week.focus}</h3>
                    <p className="text-[11px] text-slate-500">Week {week.week}</p>
                  </div>
                </div>
                <ul className="space-y-1.5 ml-13">
                  {(week.tasks || []).map((task, j) => (
                    <li key={j} className="flex items-start gap-2 text-[13px] text-slate-300">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      {task}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 py-3 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition"
            >
              Go to Dashboard →
            </button>
            <button
              onClick={() => navigate('/interview')}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold rounded-xl border border-slate-700 transition"
            >
              Start Interview Practice
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bg} ${text} flex flex-col items-center justify-start py-12 px-4`}>
      <div className="max-w-2xl w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="font-display font-extrabold text-2xl bg-gradient-to-r from-brand-400 to-indigo-400 bg-clip-text text-transparent">
            Welcome to HireReady, {user?.name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="text-slate-400 text-sm">Let's build your personalized placement prep plan in 5 quick steps</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                  step === s.id
                    ? 'bg-brand-600 text-white'
                    : step > s.id
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-slate-800 text-slate-500'
                }`}
              >
                {step > s.id ? <CheckCircle className="w-3 h-3" /> : <s.icon className="w-3 h-3" />}
                <span className="hidden sm:block">{s.title}</span>
              </div>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-slate-800" />}
            </React.Fragment>
          ))}
        </div>

        {/* Step Content */}
        <GlassCard className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-base text-slate-100">
              Step {step}: {STEPS[step - 1].title}
            </h2>
            <p className="text-xs text-slate-400">{STEPS[step - 1].desc}</p>
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-bold uppercase">Branch / Stream</label>
                  <input
                    value={form.branch}
                    onChange={e => setForm(p => ({ ...p, branch: e.target.value }))}
                    placeholder="e.g. Computer Science"
                    className="w-full px-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-bold uppercase">CGPA</label>
                  <input
                    value={form.cgpa}
                    onChange={e => setForm(p => ({ ...p, cgpa: e.target.value }))}
                    placeholder="e.g. 8.5"
                    type="number" step="0.1" min="0" max="10"
                    className="w-full px-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-bold uppercase">Year</label>
                  <select
                    value={form.year}
                    onChange={e => setForm(p => ({ ...p, year: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none"
                  >
                    <option value="">Select year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year (Final)</option>
                    <option>Graduate</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-400 font-bold uppercase">College</label>
                  <input
                    value={form.college}
                    onChange={e => setForm(p => ({ ...p, college: e.target.value }))}
                    placeholder="e.g. IIT Madras"
                    className="w-full px-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-[12px] text-slate-400">Select all roles you're targeting (can select multiple):</p>
              <div className="flex flex-wrap gap-2">
                {ROLE_OPTIONS.map(role => (
                  <button
                    key={role}
                    onClick={() => toggleArrayItem('targetRoles', role)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium ${
                      form.targetRoles.includes(role)
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <p className="text-[12px] text-slate-400">Which companies are you targeting?</p>
              <div className="flex flex-wrap gap-2">
                {COMPANY_OPTIONS.map(company => (
                  <button
                    key={company}
                    onClick={() => toggleArrayItem('targetCompanies', company)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium ${
                      form.targetCompanies.includes(company)
                        ? 'bg-brand-600 text-white border-brand-600'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {company}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="space-y-3">
                <p className="text-[12px] text-slate-400 font-bold">Current Skills (select what you know):</p>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map(skill => (
                    <button
                      key={skill}
                      onClick={() => toggleArrayItem('currentSkills', skill)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium ${
                        form.currentSkills.includes(skill)
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[12px] text-slate-400 font-bold">Weak Areas (what needs work):</p>
                <div className="flex flex-wrap gap-2">
                  {WEAK_OPTIONS.map(area => (
                    <button
                      key={area}
                      onClick={() => toggleArrayItem('weakAreas', area)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium ${
                        form.weakAreas.includes(area)
                          ? 'bg-red-600/80 text-white border-red-600'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 font-bold uppercase">Target Interview / Placement Date</label>
                <input
                  type="date"
                  value={form.targetDate}
                  onChange={e => setForm(p => ({ ...p, targetDate: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-brand-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 font-bold uppercase">Daily Study Hours Available</label>
                <select
                  value={form.dailyHours}
                  onChange={e => setForm(p => ({ ...p, dailyHours: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none"
                >
                  <option value="1">1 hour</option>
                  <option value="2">2 hours</option>
                  <option value="3">3 hours</option>
                  <option value="4">4+ hours</option>
                  <option value="6">6+ hours (Full-time prep)</option>
                </select>
              </div>
              {/* Summary */}
              <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2 text-xs text-slate-400">
                <p className="font-bold text-slate-300">📋 Your Summary</p>
                <p>🎯 Roles: {form.targetRoles.join(', ') || '—'}</p>
                <p>🏢 Companies: {form.targetCompanies.slice(0, 3).join(', ') || '—'}{form.targetCompanies.length > 3 ? ` +${form.targetCompanies.length - 3} more` : ''}</p>
                <p>💪 Strong: {form.currentSkills.slice(0, 3).join(', ') || '—'}</p>
                <p>🔧 Needs work: {form.weakAreas.slice(0, 3).join(', ') || '—'}</p>
                <p>📅 Deadline: {form.targetDate || '—'}</p>
              </div>
            </div>
          )}
        </GlassCard>

        {/* Navigation */}
        <div className="flex gap-3">
          {step > 1 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold rounded-xl border border-slate-700 transition"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
          {step < STEPS.length ? (
            <button
              onClick={() => setStep(s => s + 1)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold rounded-xl transition"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={generating}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-sm font-bold rounded-xl transition shadow-lg"
            >
              {generating ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Generating Roadmap...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Generate My Roadmap</>
              )}
            </button>
          )}
        </div>

        {error && <p className="text-red-400 text-xs text-center">{error}</p>}
      </div>
    </div>
  );
}
