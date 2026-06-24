import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { companyService } from '../services/companyService';
import GlassCard from '../components/ui/GlassCard';
import {
  Building2, Star, Users, ExternalLink, ChevronRight, ChevronDown, ChevronUp,
  BookOpen, Target, Briefcase, Layers, Search, Filter, RefreshCw, Award,
  CheckCircle, XCircle, AlertCircle, Code, MessageSquare, Brain,
} from 'lucide-react';

const DIFFICULTY_COLORS = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  Hard: 'text-red-400 bg-red-500/10 border-red-500/20',
};

const QUESTION_TYPE_ICON = {
  technical: Code,
  behavioral: MessageSquare,
  hr: Users,
  coding: Brain,
  system_design: Layers,
};

export default function CompanyPrep() {
  const { theme, user } = useContext(AppContext);
  const navigate = useNavigate();
  const dark = theme === 'dark';

  const [companies, setCompanies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedProcess, setExpandedProcess] = useState(null);
  const [questionFilter, setQuestionFilter] = useState('all');

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    fetchCompanies();
  }, [user]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await companyService.getCompanies();
      if (res.success) setCompanies(res.data || []);
    } catch (e) {
      console.error('Failed to load companies:', e);
    } finally {
      setLoading(false);
    }
  };

  const selectCompany = async (company) => {
    setSelected(company);
    setDetailLoading(true);
    setActiveTab('overview');
    setExpandedProcess(null);
    try {
      const res = await companyService.getCompanyBySlug(company.slug);
      if (res.success) {
        setSelected(res.data.company);
        setQuestions(res.data.questions || []);
      }
    } catch (e) {
      console.error('Failed to load company details:', e);
    } finally {
      setDetailLoading(false);
    }
  };

  const filteredCompanies = companies.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchDiff = !filterDifficulty || c.difficulty === filterDifficulty;
    return matchSearch && matchDiff;
  });

  const filteredQuestions = questions.filter(q =>
    questionFilter === 'all' || q.type === questionFilter
  );

  const bg = dark ? 'bg-slate-950' : 'bg-slate-50';
  const text = dark ? 'text-white' : 'text-slate-900';

  return (
    <div className={`min-h-screen ${bg} ${text} transition-all duration-300`}>
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border-b border-slate-800 px-4 py-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-7 h-7 text-brand-400" />
            <h1 className="font-display font-extrabold text-2xl bg-gradient-to-r from-brand-400 to-indigo-400 bg-clip-text text-transparent">
              Company Prep Hub
            </h1>
          </div>
          <p className="text-slate-400 text-sm ml-10">
            Insider hiring processes, past questions, and prep strategies for top companies
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">
        {/* LEFT: Company List */}
        <div className="w-full lg:w-80 flex-shrink-0 space-y-4">
          {/* Filters */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search companies..."
                className="w-full pl-9 pr-3 py-2 bg-slate-800/70 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
            <select
              value={filterDifficulty}
              onChange={e => setFilterDifficulty(e.target.value)}
              className="bg-slate-800/70 border border-slate-700 rounded-lg text-xs text-slate-300 px-2 py-2 focus:outline-none"
            >
              <option value="">All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          {/* Company Cards */}
          {loading ? (
            <div className="flex justify-center py-12">
              <RefreshCw className="w-6 h-6 animate-spin text-brand-400" />
            </div>
          ) : (
            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1 custom-scrollbar">
              {filteredCompanies.map(company => (
                <button
                  key={company._id}
                  onClick={() => selectCompany(company)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    selected?._id === company._id
                      ? 'border-brand-500/50 bg-brand-500/10'
                      : dark
                        ? 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/60'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-sm text-slate-100">{company.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${DIFFICULTY_COLORS[company.difficulty] || DIFFICULTY_COLORS.Medium}`}>
                      {company.difficulty}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{company.industry} · {company.headquarters}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="text-[11px] text-slate-400">{company.rating}/5</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Company Detail */}
        <div className="flex-1 min-w-0">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center space-y-4">
              <Building2 className="w-16 h-16 text-slate-700" />
              <h3 className="font-display font-bold text-lg text-slate-400">Select a company</h3>
              <p className="text-sm text-slate-500 max-w-xs">Choose any company from the list to view its hiring process, interview questions, and prep tips.</p>
            </div>
          ) : detailLoading ? (
            <div className="flex justify-center py-24">
              <RefreshCw className="w-8 h-8 animate-spin text-brand-400" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Company Header */}
              <GlassCard className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display font-extrabold text-xl text-slate-100">{selected.name}</h2>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${DIFFICULTY_COLORS[selected.difficulty] || ''}`}>
                        {selected.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{selected.industry} · {selected.headquarters} · Founded {selected.founded}</p>
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <span className="flex items-center gap-1 text-[11px] text-slate-400"><Users className="w-3 h-3" />{selected.employees} employees</span>
                      <span className="flex items-center gap-1 text-[11px] text-yellow-400"><Star className="w-3 h-3 fill-yellow-400" />{selected.rating}/5 rating</span>
                    </div>
                  </div>
                  {selected.website && (
                    <a href={selected.website} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[11px] text-brand-400 hover:text-brand-300 border border-brand-500/20 bg-brand-500/5 px-3 py-1.5 rounded-lg transition">
                      <ExternalLink className="w-3 h-3" /> Visit Website
                    </a>
                  )}
                </div>
                <p className="text-[13px] text-slate-400 mt-4 leading-relaxed">{selected.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(selected.tags || []).map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">{tag}</span>
                  ))}
                </div>
              </GlassCard>

              {/* Tabs */}
              <div className="flex gap-1 bg-slate-900/60 border border-slate-800 rounded-xl p-1">
                {['overview', 'process', 'questions', 'tips'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 text-xs font-bold capitalize rounded-lg transition-all ${
                      activeTab === tab
                        ? 'bg-brand-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab === 'process' ? 'Hiring Process' : tab === 'tips' ? 'Prep Tips' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Roles */}
                  <GlassCard className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-brand-400" /> Open Roles
                    </h3>
                    {(selected.roles || []).map((role, i) => (
                      <div key={i} className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl space-y-1.5">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-bold text-slate-100">{role.title}</p>
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">{role.ctcRange}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(role.skills || []).map(s => (
                            <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">{s}</span>
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-500">{role.rounds} rounds</p>
                      </div>
                    ))}
                  </GlassCard>
                  {/* Interview Style */}
                  <GlassCard className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Target className="w-3.5 h-3.5 text-indigo-400" /> Interview Style
                    </h3>
                    <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl">
                      <p className="text-sm font-bold text-indigo-300">{selected.interviewStyle}</p>
                    </div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-2">Stats</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg text-center">
                        <p className="text-lg font-extrabold text-brand-400">{selected.hiringProcess?.length || 0}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Rounds</p>
                      </div>
                      <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg text-center">
                        <p className="text-lg font-extrabold text-yellow-400">{questions.length}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Questions</p>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              )}

              {activeTab === 'process' && (
                <div className="space-y-3">
                  {(selected.hiringProcess || []).map((step, i) => (
                    <GlassCard key={i} hoverable={false} className="p-0 overflow-hidden">
                      <button
                        onClick={() => setExpandedProcess(expandedProcess === i ? null : i)}
                        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                            {step.round}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-100">{step.name}</p>
                            <p className="text-[11px] text-slate-500">{step.duration}</p>
                          </div>
                        </div>
                        {expandedProcess === i ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>
                      {expandedProcess === i && (
                        <div className="px-5 pb-4 pt-1 text-[13px] text-slate-400 leading-relaxed border-t border-slate-800">
                          {step.description}
                        </div>
                      )}
                    </GlassCard>
                  ))}
                </div>
              )}

              {activeTab === 'questions' && (
                <div className="space-y-4">
                  {/* Question type filter */}
                  <div className="flex gap-2 flex-wrap">
                    {['all', 'technical', 'behavioral', 'hr', 'coding', 'system_design'].map(type => (
                      <button
                        key={type}
                        onClick={() => setQuestionFilter(type)}
                        className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
                          questionFilter === type
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'
                        }`}
                      >
                        {type === 'all' ? 'All' : type.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </button>
                    ))}
                  </div>
                  {filteredQuestions.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 text-sm">No questions for this filter.</div>
                  ) : (
                    <div className="space-y-3">
                      {filteredQuestions.map((q, i) => {
                        const QIcon = QUESTION_TYPE_ICON[q.type] || Code;
                        return (
                          <GlassCard key={i} hoverable={false} className="space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                <QIcon className="w-3.5 h-3.5 text-brand-400 mt-0.5 flex-shrink-0" />
                                <p className="text-[13px] text-slate-200 font-medium leading-relaxed">{q.questionText}</p>
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border flex-shrink-0 ${DIFFICULTY_COLORS[q.difficulty] || ''}`}>
                                {q.difficulty}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 ml-6 flex-wrap">
                              <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">{q.round}</span>
                              <span className="text-[10px] text-slate-500">{q.topic}</span>
                            </div>
                            {q.answer && (
                              <div className="ml-6 p-3 bg-brand-500/5 border border-brand-500/10 rounded-lg text-[12px] text-slate-400 leading-relaxed">
                                <span className="text-brand-400 font-bold block mb-1">💡 Hint:</span>
                                {q.answer}
                              </div>
                            )}
                          </GlassCard>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'tips' && (
                <div className="space-y-3">
                  {(selected.prepTips || []).map((tip, i) => (
                    <GlassCard key={i} hoverable={false} className="flex items-start gap-3">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <p className="text-[13px] text-slate-300 leading-relaxed">{tip}</p>
                    </GlassCard>
                  ))}
                  <GlassCard className="mt-4 p-4 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-200">Ready to practice?</p>
                    <p className="text-xs text-slate-400">Start a mock interview tailored for {selected.name}</p>
                    <button
                      onClick={() => navigate('/interview')}
                      className="mt-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-lg transition"
                    >
                      Start Mock Interview →
                    </button>
                  </GlassCard>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
