import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { leaderboardService } from '../services/leaderboardService';
import GlassCard from '../components/ui/GlassCard';
import {
  Trophy, Medal, Star, TrendingUp, Zap, Users, Award,
  Crown, Flame, Target, ChevronUp, ChevronDown, Minus, RefreshCw, AlertCircle
} from 'lucide-react';

const BADGE_COLORS = {
  'Placement Pro': 'from-yellow-500 to-amber-400',
  'Interview Star': 'from-purple-500 to-pink-400',
  'Logic Master': 'from-blue-500 to-cyan-400',
  'GD Champion': 'from-emerald-500 to-teal-400',
  'Rising Star': 'from-orange-500 to-red-400',
  'Aptitude Ace': 'from-indigo-500 to-violet-400',
  'Consistent': 'from-slate-500 to-slate-400',
  'Grinder': 'from-rose-500 to-pink-400',
  'Hustler': 'from-lime-500 to-green-400',
  'Rookie': 'from-sky-500 to-blue-400',
};

const TABS = ['Overall', 'Aptitude', 'Interviews', 'Streak'];

export default function Leaderboard() {
  const { theme, user } = useContext(AppContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overall');
  const [hoveredRow, setHoveredRow] = useState(null);

  const [boardData, setBoardData] = useState([]);
  const [myRankInfo, setMyRankInfo] = useState({ rank: '—', score: 0 });
  const [loading, setLoading] = useState(true);

  const dark = theme === 'dark';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await leaderboardService.getLeaderboard();
        if (res.success && res.data) {
          const mapped = res.data.leaderboard.map((entry) => {
            const score = entry.compositeScore;
            let badge = 'Rookie';
            if (score >= 90) badge = 'Placement Pro';
            else if (score >= 80) badge = 'Interview Star';
            else if (score >= 70) badge = 'Logic Master';
            else if (score >= 60) badge = 'GD Champion';
            else if (score >= 50) badge = 'Rising Star';
            
            return {
              rank: entry.rank,
              name: entry.user.name,
              college: entry.user.email.split('@')[1] === 'student.com' ? 'IIT Bombay' : entry.user.email.split('@')[1] || 'IIT Bombay',
              score: entry.compositeScore,
              badge,
              streak: entry.breakdown.consistency,
              interviews: entry.activity.totalInterviews,
              aptitude: entry.breakdown.aptitude,
              change: 0
            };
          });
          setBoardData(mapped);
        }

        if (user) {
          const rankRes = await leaderboardService.getMyRank();
          if (rankRes.success && rankRes.data) {
            setMyRankInfo({
              rank: rankRes.data.rank,
              score: rankRes.data.score
            });
          }
        }
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const getSortedUsers = () => {
    const copy = [...boardData];
    if (activeTab === 'Aptitude') return copy.sort((a, b) => b.aptitude - a.aptitude);
    if (activeTab === 'Interviews') return copy.sort((a, b) => b.interviews - a.interviews);
    if (activeTab === 'Streak') return copy.sort((a, b) => b.streak - a.streak);
    return copy;
  };

  const sorted = getSortedUsers();
  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  // Pad top3 visually if less than 3 students exist
  const paddedTop3 = [...top3];
  while (paddedTop3.length < 3) {
    paddedTop3.push({ rank: paddedTop3.length + 1, name: 'Trainee Participant', college: 'Unassigned', score: 0, badge: 'Rookie', streak: 0, interviews: 0, aptitude: 0, change: 0 });
  }

  const podiumOrder = [paddedTop3[1], paddedTop3[0], paddedTop3[2]]; // 2nd, 1st, 3rd for visual podium
  const podiumHeights = ['h-28', 'h-36', 'h-20'];
  const podiumColors = ['from-slate-400 to-slate-500', 'from-yellow-400 to-amber-500', 'from-orange-400 to-amber-600'];
  const podiumIcons = [<Medal className="w-5 h-5" />, <Crown className="w-6 h-6" />, <Award className="w-5 h-5" />];
  const crownColor = ['text-slate-300', 'text-yellow-400', 'text-orange-400'];

  const getRankIcon = (rank, change) => {
    if (change > 0) return <span className="flex items-center text-emerald-400 text-[10px] font-bold"><ChevronUp className="w-3 h-3" />+{change}</span>;
    if (change < 0) return <span className="flex items-center text-red-400 text-[10px] font-bold"><ChevronDown className="w-3 h-3" />{change}</span>;
    return <span className="flex items-center text-slate-500 text-[10px]"><Minus className="w-3 h-3" /></span>;
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        dark ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
      }`}>
        <div className="flex items-center space-x-2 text-xs">
          <RefreshCw className="w-4 h-4 animate-spin text-brand-400" />
          <span>Syncing student ranks...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      dark ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-yellow-500/20 bg-yellow-500/5 text-yellow-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>Live Rankings</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl">
            <span className="bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-500 bg-clip-text text-transparent">
              HireReady Leaderboard
            </span>
          </h1>
          <p className={`text-sm max-w-lg mx-auto ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Compete with peers across India. Top scorers earn verified placement badges and recruiter visibility.
          </p>
        </div>

        {/* My Rank Banner */}
        {user && (
          <div className={`rounded-2xl border p-4 flex items-center justify-between ${
            dark ? 'bg-brand-600/10 border-brand-500/20' : 'bg-brand-50 border-brand-200'
          }`}>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                {user.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-sm">{user.name} <span className="text-xs text-slate-400 font-normal">— You</span></p>
                <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Current Rank: <span className="font-bold text-brand-400">#{myRankInfo.rank}</span></p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display font-extrabold text-2xl text-brand-400">{myRankInfo.score || '—'}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">Your Score</p>
            </div>
            <div className="hidden sm:flex items-center space-x-1 text-orange-400">
              <Flame className="w-4 h-4" />
              <span className="text-xs font-bold">Keep practicing to climb!</span>
            </div>
          </div>
        )}

        {/* Podium Top 3 */}
        <GlassCard glow className="pb-0 overflow-hidden">
          <p className="text-center text-xs uppercase font-bold tracking-widest text-slate-400 mb-8">Top Performers This Month</p>
          <div className="flex items-end justify-center gap-4 px-4">
            {podiumOrder.map((u, i) => (
              <div key={i} className="flex flex-col items-center flex-1 max-w-[160px]">
                {/* Avatar */}
                <div className={`w-14 h-14 rounded-full bg-gradient-to-tr ${BADGE_COLORS[u.badge] || 'from-slate-500 to-slate-600'} flex items-center justify-center text-white font-bold text-xl shadow-xl mb-2 ring-4 ${
                  i === 1 ? 'ring-yellow-400/40 scale-110' : i === 0 ? 'ring-slate-400/30' : 'ring-orange-400/30'
                }`}>
                  {u.name.charAt(0)}
                </div>
                {/* Crown */}
                <div className={`${crownColor[i]} mb-1`}>{podiumIcons[i]}</div>
                <p className="font-bold text-xs text-center leading-tight">{u.name}</p>
                <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'} text-center`}>{u.college}</p>
                <p className="font-display font-extrabold text-lg mt-1" style={{color: i===1?'#fbbf24':i===0?'#94a3b8':'#fb923c'}}>{u.score}</p>
                {/* Podium Block */}
                <div className={`w-full ${podiumHeights[i]} bg-gradient-to-t ${podiumColors[i]} rounded-t-xl mt-3 flex items-start justify-center pt-2`}>
                  <span className="text-white font-extrabold text-lg">#{u.rank}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Tab Filter */}
        <div className="flex space-x-1 p-1 rounded-xl bg-slate-900/60 border border-slate-800/50 w-fit mx-auto">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab
                  ? 'bg-brand-600 text-white shadow-md'
                  : dark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Rankings Table */}
        <GlassCard>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className={`border-b text-slate-400 uppercase tracking-wider font-bold ${dark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <th className="pb-3 text-left w-12">Rank</th>
                  <th className="pb-3 text-left">Candidate</th>
                  <th className="pb-3 text-center">Badge</th>
                  <th className="pb-3 text-center">Score</th>
                  <th className="pb-3 text-center hidden sm:table-cell">Aptitude</th>
                  <th className="pb-3 text-center hidden md:table-cell">Interviews</th>
                  <th className="pb-3 text-center hidden lg:table-cell">Streak</th>
                  <th className="pb-3 text-right">Change</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((u, idx) => (
                  <tr
                    key={idx}
                    onMouseEnter={() => setHoveredRow(idx)}
                    onMouseLeave={() => setHoveredRow(null)}
                    className={`border-b transition-all cursor-pointer ${
                      dark ? 'border-slate-800/50' : 'border-slate-100'
                    } ${hoveredRow === idx ? dark ? 'bg-slate-800/40' : 'bg-slate-100' : ''}`}
                  >
                    <td className="py-3.5">
                      <span className={`font-display font-extrabold text-base ${
                        u.rank === 1 ? 'text-yellow-400' : u.rank === 2 ? 'text-slate-300' : u.rank === 3 ? 'text-orange-400' : dark ? 'text-slate-500' : 'text-slate-400'
                      }`}>
                        #{u.rank}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center space-x-2.5">
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${BADGE_COLORS[u.badge] || 'from-slate-500 to-slate-600'} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold">{u.name}</p>
                          <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{u.college}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold text-white bg-gradient-to-r ${BADGE_COLORS[u.badge] || 'from-slate-550 to-slate-450'}`}>
                        {u.badge}
                      </span>
                    </td>
                    <td className="py-3.5 text-center font-display font-extrabold text-sm">{u.score}</td>
                    <td className="py-3.5 text-center hidden sm:table-cell text-slate-300">{u.aptitude}%</td>
                    <td className="py-3.5 text-center hidden md:table-cell text-slate-300">{u.interviews}</td>
                    <td className="py-3.5 text-center hidden lg:table-cell">
                      <span className="flex items-center justify-center space-x-0.5 text-orange-400">
                        <Flame className="w-3 h-3" />
                        <span className="font-bold">{u.streak}%</span>
                      </span>
                    </td>
                    <td className="py-3.5 text-right">{getRankIcon(u.rank, u.change)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Stats Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Users, label: 'Total Users', val: '4,820+', color: 'text-brand-400' },
            { icon: Zap, label: 'Tests Taken', val: '28,300+', color: 'text-yellow-400' },
            { icon: Target, label: 'Avg Score', val: '74%', color: 'text-cyan-400' },
            { icon: TrendingUp, label: 'Placed This Month', val: '312', color: 'text-emerald-400' },
          ].map(({ icon: Icon, label, val, color }) => (
            <GlassCard key={label} className="text-center py-5" hoverable={false}>
              <Icon className={`w-5 h-5 mx-auto mb-2 ${color}`} />
              <p className={`font-display font-extrabold text-xl ${color}`}>{val}</p>
              <p className={`text-[10px] uppercase tracking-wider mt-1 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
            </GlassCard>
          ))}
        </div>

      </div>
    </div>
  );
}
