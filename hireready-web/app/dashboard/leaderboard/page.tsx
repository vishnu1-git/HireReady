"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Flame, Medal, Star, Shield, Crown } from "lucide-react";
import { api } from "@/lib/api";
import { getToken, getUser } from "@/lib/auth";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    setCurrentUser(getUser());
    const fetchLeaderboard = async () => {
      const token = getToken();
      if (!token) return;
      try {
        const res = await api.get('/leaderboard', token);
        if (res.success) setLeaderboard(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-yellow-400" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-300" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-lg font-bold text-gray-500 w-6 text-center">{rank}</span>;
  };

  return (
    <div className="min-h-screen bg-[#050810] text-white font-sans overflow-y-auto pb-20">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-10 border-b border-white/5 pb-6">
          <Trophy className="h-8 w-8 text-[#6366F1]" />
          <h1 className="text-3xl font-bold">Global Leaderboard</h1>
        </div>

        <div className="bg-[#0A0F1E] border border-white/5 rounded-2xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 right-1/4 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-400 bg-white/5">
                  <th className="px-6 py-4 font-medium">Rank</th>
                  <th className="px-6 py-4 font-medium">Student</th>
                  <th className="px-6 py-4 font-medium text-right">Score</th>
                  <th className="px-6 py-4 font-medium text-center">Level</th>
                  <th className="px-6 py-4 font-medium text-center">Streak</th>
                  <th className="px-6 py-4 font-medium text-center">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">Loading rankings...</td>
                  </tr>
                ) : (
                  leaderboard.map((student, idx) => {
                    const rank = idx + 1;
                    const isCurrentUser = currentUser && (student._id === currentUser.id || student.email === currentUser.email);
                    
                    return (
                      <motion.tr 
                        key={student._id || idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={`transition-colors ${isCurrentUser ? 'bg-indigo-500/20 hover:bg-indigo-500/30' : 'hover:bg-white/[0.02]'}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-center w-8 h-8">
                            {getRankIcon(rank)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isCurrentUser ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-300 border border-white/10'}`}>
                              {student.name?.charAt(0) || "U"}
                            </div>
                            <span className={`font-semibold ${isCurrentUser ? 'text-indigo-300' : 'text-gray-200'}`}>
                              {student.name || "Anonymous"} {isCurrentUser && <span className="text-xs ml-2 bg-indigo-500 text-white px-2 py-0.5 rounded-full">You</span>}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                            {student.readinessScore || 0}%
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="inline-flex items-center gap-1 text-sm font-mono text-gray-300 bg-white/5 px-2 py-1 rounded">
                            <Shield className="h-3 w-3 text-indigo-400" /> {student.level || 1}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="inline-flex items-center gap-1 text-sm font-mono text-gray-300">
                            <Flame className={`h-4 w-4 ${student.streak > 0 ? 'text-[#FF6B6B] fill-[#FF6B6B]' : 'text-gray-600'}`} /> 
                            {student.streak || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <span className="inline-flex items-center justify-center gap-1 text-sm text-gray-300">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500/20" /> 
                            {student.badges?.length || 0}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
                {!loading && leaderboard.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">No data available yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
