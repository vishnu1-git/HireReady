import React, { useContext, useState } from 'react';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { jobService } from '../services/jobService';
import {
  Briefcase, MapPin, Clock, DollarSign, ExternalLink, Star,
  Search, Filter, Bookmark, BookmarkCheck, Building2,
  Zap, TrendingUp, Users, ChevronRight, Globe
} from 'lucide-react';

// NOTE: This static job list is retained only as a fallback. Real job data is fetched from the backend API.
const fallbackJobs = [
  {
    id: 1,
    title: 'Software Engineer',
    company: 'Google',
    logo: 'G',
    location: 'Hyderabad, India',
    type: 'Full-time',
    salary: '₹18–28 LPA',
    posted: '2 days ago',
    tags: ['React', 'Node.js', 'Python'],
    badge: 'Hot',
    badgeColor: 'bg-red-500',
    applicants: 3200,
    match: 92,
    remote: false,
    desc: "Build next-gen products for Google's core infrastructure. Must have strong DSA skills.",
  },
  {
    id: 2,
    title: 'Data Scientist',
    company: 'Microsoft',
    logo: 'M',
    location: 'Bengaluru, India',
    type: 'Full-time',
    salary: '₹16–24 LPA',
    posted: '1 day ago',
    tags: ['Python', 'ML', 'SQL'],
    badge: 'New',
    badgeColor: 'bg-emerald-500',
    applicants: 1850,
    match: 88,
    remote: true,
    desc: 'Drive data-driven decisions at scale using ML models and statistical analysis.',
  },
  // Additional fallback items can be added here.
  {
    id: 4,
    title: 'Product Manager',
    company: 'Zomato',
    logo: 'Z',
    location: 'Mumbai, India',
    type: 'Full-time',
    salary: '₹20–30 LPA',
    posted: '3 days ago',
    tags: ['Product', 'Management', 'Agile'],
    badge: 'Hot',
    badgeColor: 'bg-red-500',
    applicants: 2500,
    match: 90,
    remote: false,
    desc: 'Build robust microservices powering real-time food delivery infrastructure.',
  },
  {
    id: 6,
    title: 'ML Engineer',
    company: 'PhonePe',
    logo: 'P',
    location: 'Bengaluru, India',
    type: 'Full-time',
    salary: '₹15–22 LPA',
    posted: '4 days ago',
    tags: ['TensorFlow', 'PyTorch', 'Python'],
    badge: 'Hot',
    badgeColor: 'bg-red-500',
    applicants: 1540,
    match: 85,
    remote: false,
    desc: 'Build fraud detection and personalization models serving 400M+ users.',
  },
];
// End of fallback definition.

const COMPANY_COLORS = {
  G: 'from-blue-500 to-green-400',
  M: 'from-blue-600 to-cyan-400',
  F: 'from-yellow-500 to-orange-400',
  Z: 'from-red-500 to-pink-500',
  S: 'from-orange-500 to-red-400',
  P: 'from-indigo-600 to-purple-500',
};

const JOB_TYPES = ['All', 'Full-time', 'Remote', 'Internship'];
const DOMAINS = ['All', 'Engineering', 'Data Science', 'Product', 'Design'];

export default function JobBoard() {
  const { theme } = useContext(AppContext);
  const dark = theme === 'dark';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('All');
  const [activeDomain, setActiveDomain] = useState('All');
  const [bookmarked, setBookmarked] = useState(new Set());

  // Fetch jobs from backend on mount
  React.useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await jobService.getJobs();
        if (response && response.data && response.data.length) {
          setJobs(response.data);
          setSelectedJob(response.data[0]);
        } else {
          setJobs(fallbackJobs);
          setSelectedJob(fallbackJobs[0]);
        }
      } catch (err) {
        console.error('Failed to fetch jobs, using fallback', err);
        setJobs(fallbackJobs);
        setSelectedJob(fallbackJobs[0]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const toggleBookmark = (id) => {
    setBookmarked(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered = jobs.filter(j => {
    const q = search.toLowerCase();
    const matchSearch = j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q) || j.tags.some(t => t.toLowerCase().includes(q));
    const matchType = activeType === 'All' || j.type === activeType || (activeType === 'Remote' && j.remote);
    return matchSearch && matchType;
  });

  const matchColor = (score) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 75) return 'text-yellow-400';
    return 'text-orange-400';
  };

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      dark ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6 relative z-10">

        {/* Header */}
        <div>
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-brand-500/20 bg-brand-500/5 text-brand-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Placement Opportunities</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl">Job Board</h1>
          <p className={`text-sm mt-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            AI-matched placement opportunities curated for your profile and skill level.
          </p>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: Briefcase, label: 'Open Roles', val: '1,240+', color: 'text-brand-400' },
            { icon: Building2, label: 'Top Companies', val: '380+', color: 'text-indigo-400' },
            { icon: Users, label: 'Applications Today', val: '8.5K', color: 'text-cyan-400' },
            { icon: TrendingUp, label: 'Avg Offer', val: '₹14 LPA', color: 'text-emerald-400' },
          ].map(({ icon: Icon, label, val, color }) => (
            <GlassCard key={label} hoverable={false} className="flex items-center space-x-3 py-3 px-4">
              <Icon className={`w-5 h-5 ${color} shrink-0`} />
              <div>
                <p className={`font-display font-extrabold text-base ${color}`}>{val}</p>
                <p className={`text-[10px] uppercase tracking-wider ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className={`flex items-center space-x-2 flex-1 px-3.5 py-2.5 rounded-xl border ${
            dark ? 'bg-slate-900/60 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by role, company, or skill..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent outline-none text-sm w-full placeholder-slate-500"
            />
          </div>
          <div className="flex space-x-1 p-1 rounded-xl bg-slate-900/60 border border-slate-800">
            {JOB_TYPES.map(t => (
              <button key={t} onClick={() => setActiveType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeType === t ? 'bg-brand-600 text-white' : dark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
                }`}
              >{t}</button>
            ))}
          </div>
        </div>

        {/* Job Split-View */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          {/* Job List */}
          <div className="lg:col-span-2 space-y-3 max-h-[680px] overflow-y-auto pr-1 custom-scroll">
            {filtered.map(job => (
              <button
                key={job.id}
                onClick={() => setSelectedJob(job)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selectedJob?.id === job.id
                    ? dark ? 'bg-brand-600/10 border-brand-500/40' : 'bg-brand-50 border-brand-300'
                    : dark ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${COMPANY_COLORS[job.logo]} flex items-center justify-center text-white font-bold text-base shrink-0`}>
                      {job.logo}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{job.title}</p>
                      <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{job.company}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    {job.badge && (
                      <span className={`${job.badgeColor} text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider`}>
                        {job.badge}
                      </span>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); toggleBookmark(job.id); }}>
                      {bookmarked.has(job.id)
                        ? <BookmarkCheck className="w-4 h-4 text-brand-400" />
                        : <Bookmark className={`w-4 h-4 ${dark ? 'text-slate-600 hover:text-slate-400' : 'text-slate-300 hover:text-slate-500'}`} />
                      }
                    </button>
                  </div>
                </div>
                <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  <span className="flex items-center space-x-1"><MapPin className="w-3 h-3" /><span>{job.location}</span></span>
                  <span className="flex items-center space-x-1"><DollarSign className="w-3 h-3" /><span>{job.salary}</span></span>
                  <span className="flex items-center space-x-1"><Clock className="w-3 h-3" /><span>{job.posted}</span></span>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex flex-wrap gap-1">
                    {job.tags.slice(0, 2).map(t => (
                      <span key={t} className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        dark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                      }`}>{t}</span>
                    ))}
                  </div>
                  <span className={`text-xs font-bold ${matchColor(job.match)}`}>
                    <Zap className="w-3 h-3 inline mr-0.5" />{job.match}% match
                  </span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-500 text-sm">
                No jobs found matching your search.
              </div>
            )}
          </div>

          {/* Job Detail */}
          {selectedJob && (
            <GlassCard className="lg:col-span-3 space-y-5">
              {/* Company Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${COMPANY_COLORS[selectedJob.logo]} flex items-center justify-center text-white font-bold text-2xl shadow-lg`}>
                    {selectedJob.logo}
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-xl">{selectedJob.title}</h2>
                    <p className={`text-sm ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{selectedJob.company}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleBookmark(selectedJob.id)}
                  className={`p-2 rounded-xl border transition-all ${
                    dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {bookmarked.has(selectedJob.id)
                    ? <BookmarkCheck className="w-5 h-5 text-brand-400" />
                    : <Bookmark className="w-5 h-5 text-slate-400" />
                  }
                </button>
              </div>

              {/* Meta */}
              <div className={`grid grid-cols-2 gap-3 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                {[
                  { icon: MapPin, val: selectedJob.location },
                  { icon: DollarSign, val: selectedJob.salary },
                  { icon: Clock, val: selectedJob.posted },
                  { icon: Globe, val: selectedJob.remote ? 'Remote OK' : 'On-site' },
                ].map(({ icon: Icon, val }) => (
                  <div key={val} className={`flex items-center space-x-2 p-2.5 rounded-lg ${dark ? 'bg-slate-800/60' : 'bg-slate-50'}`}>
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-medium">{val}</span>
                  </div>
                ))}
              </div>

              {/* AI Match Score */}
              <div className={`p-4 rounded-xl border ${dark ? 'bg-brand-600/5 border-brand-500/20' : 'bg-brand-50 border-brand-200'}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-brand-400 flex items-center space-x-1">
                    <Zap className="w-3.5 h-3.5" /><span>AI Profile Match</span>
                  </span>
                  <span className={`font-display font-extrabold text-xl ${matchColor(selectedJob.match)}`}>{selectedJob.match}%</span>
                </div>
                <div className={`h-2 rounded-full ${dark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-700"
                    style={{ width: `${selectedJob.match}%` }} />
                </div>
                <p className={`text-[10px] mt-2 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                  Based on your resume skills, aptitude scores, and interview performance.
                </p>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-bold text-sm mb-2">About the Role</h3>
                <p className={`text-xs leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{selectedJob.desc}</p>
              </div>

              {/* Skills */}
              <div>
                <h3 className="font-bold text-sm mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.tags.map(t => (
                    <span key={t} className="px-3 py-1 rounded-full text-xs font-medium bg-brand-600/10 text-brand-400 border border-brand-500/20">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Applicants */}
              <div className={`flex items-center justify-between text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                <span className="flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5" />
                  <span><strong>{selectedJob.applicants.toLocaleString()}</strong> applicants</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Star className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Highly competitive</span>
                </span>
              </div>

              {/* CTA */}
              <div className="flex gap-3 pt-2">
                <button className="flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all shadow-lg">
                  <span>Apply Now</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button className={`px-4 rounded-xl border font-bold text-sm transition-all ${
                  dark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </GlassCard>
          )}
        </div>

      </div>
    </div>
  );
}
