"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, 
  ChevronDown, 
  Filter, 
  Search, 
  Target, 
  TrendingUp, 
  ArrowRight,
  Briefcase
} from "lucide-react";

// --- Framer Motion Variants ---
const fadeInUp: import("framer-motion").Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const staggerContainer: import("framer-motion").Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

// --- Mock Data ---

const companies = [
  {
    id: "google",
    name: "Google",
    type: ["FAANG", "Product"],
    package: "45 LPA",
    difficulty: "Very Hard",
    hiring: "SDE-1, SDE-2",
    matchScore: 61,
    rounds: ["OA", "Technical × 3", "Hiring Manager"],
    actionItems: [
      "Master DP + Graph problems",
      "Practice system design",
      "Improve DSA speed"
    ]
  },
  {
    id: "amazon",
    name: "Amazon",
    type: ["FAANG", "Product"],
    package: "32 LPA",
    difficulty: "Hard",
    hiring: "SDE-1",
    matchScore: 74,
    rounds: ["OA", "Technical × 2", "Bar Raiser"],
    actionItems: [
      "Study Leadership Principles",
      "Practice behavioral STAR answers",
      "Focus on arrays & trees"
    ]
  },
  {
    id: "microsoft",
    name: "Microsoft",
    type: ["FAANG", "Product"],
    package: "38 LPA",
    difficulty: "Hard",
    hiring: "SDE-1, SDE-2",
    matchScore: 68,
    rounds: ["OA", "Technical × 3", "HR"],
    actionItems: [
      "Practice problem-solving out loud",
      "Study OOP deeply",
      "Mock interviews × 3"
    ]
  },
  {
    id: "flipkart",
    name: "Flipkart",
    type: ["Product", "Startup"],
    package: "28 LPA",
    difficulty: "Medium",
    hiring: "SDE-1",
    matchScore: 82,
    rounds: ["OA", "Technical × 2", "HR"],
    actionItems: [
      "Focus on product sense",
      "Practice time complexity analysis",
      "2 mock interviews"
    ]
  },
  {
    id: "swiggy",
    name: "Swiggy",
    type: ["Startup", "Product"],
    package: "22 LPA",
    difficulty: "Medium",
    hiring: "SDE-1",
    matchScore: 88,
    rounds: ["Technical × 2", "HR"],
    actionItems: [
      "You're nearly ready",
      "Do 1 mock interview",
      "Polish your resume"
    ]
  },
  {
    id: "infosys",
    name: "Infosys",
    type: ["Service"],
    package: "8 LPA",
    difficulty: "Easy",
    hiring: "Systems Engineer",
    matchScore: 95,
    rounds: ["Aptitude", "TR", "HR"],
    actionItems: [
      "You're ready",
      "Just practice aptitude once",
      "Prepare HR answers"
    ]
  }
];

// --- Subcomponents ---

function MatchArc({ score }: { score: number }) {
  let color = "stroke-green-500";
  if (score < 60) color = "stroke-red-500";
  else if (score <= 80) color = "stroke-amber-500";

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  // Arc is only half a circle (180 degrees)
  const strokeDashoffset = circumference - ((score / 100) * (circumference / 2));

  return (
    <div className="relative w-16 h-10 flex flex-col items-center justify-end overflow-hidden">
      <svg className="absolute top-0 w-16 h-16 -rotate-180" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={radius} className="stroke-white/10" strokeWidth="6" fill="transparent" strokeDasharray={circumference} strokeDashoffset={circumference / 2} />
        <motion.circle 
          cx="32" 
          cy="32" 
          r={radius} 
          className={color} 
          strokeWidth="6" 
          fill="transparent" 
          strokeLinecap="round" 
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <span className="text-sm font-bold mt-4 z-10">{score}%</span>
    </div>
  );
}

// --- Main Page ---

export default function CompanyVersePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("By match score");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Derive difficulty numeric value for sorting
  const getDiffValue = (d: string) => {
    if (d === "Easy") return 1;
    if (d === "Medium") return 2;
    if (d === "Hard") return 3;
    if (d === "Very Hard") return 4;
    return 0;
  };

  // Derive package numeric value for sorting
  const getPackageValue = (p: string) => parseInt(p.replace(/[^0-9]/g, "")) || 0;

  const filteredCompanies = companies
    .filter(c => filter === "All" || c.type.includes(filter))
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "By match score") return b.matchScore - a.matchScore;
      if (sort === "By salary") return getPackageValue(b.package) - getPackageValue(a.package);
      if (sort === "By difficulty") return getDiffValue(b.difficulty) - getDiffValue(a.difficulty);
      return 0;
    });

  return (
    <div className="flex flex-col h-screen bg-[#050810] text-white font-sans overflow-hidden selection:bg-indigo-500/30">
      
      {/* Top Bar */}
      <header className="h-16 border-b border-white/5 bg-[#0A0F1E] flex items-center px-6 shrink-0 z-20">
        <div className="flex items-center gap-3 font-bold text-lg">
          <Building2 className="text-[#6366F1] h-6 w-6" />
          CompanyVerse
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 relative">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Search & Filters */}
          <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0A0F1E] p-4 rounded-xl border border-white/5">
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search companies..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-[#050810] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar max-w-full">
                {["All", "Product", "Service", "Startup", "FAANG"].map(f => (
                  <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${filter === f ? 'bg-indigo-500 text-white border-indigo-500' : 'bg-[#050810] text-gray-400 border-white/10 hover:border-white/20'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="w-px h-8 bg-white/10 hidden sm:block" />
              <div className="relative shrink-0">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <select 
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  className="bg-[#050810] border border-white/10 rounded-lg pl-9 pr-8 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors text-gray-300 appearance-none cursor-pointer hover:text-white"
                >
                  <option>By match score</option>
                  <option>By salary</option>
                  <option>By difficulty</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
          </motion.div>

          {/* Grid */}
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
            {filteredCompanies.map(company => (
              <motion.div key={company.id} variants={fadeInUp} className="bg-[#0A0F1E] border border-white/5 rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-colors flex flex-col">
                
                {/* Card Header */}
                <div className="p-6 pb-4 border-b border-white/5 flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">{company.name}</h2>
                    <div className="flex flex-wrap gap-2">
                      {company.type.map(t => (
                        <span key={t} className="px-2 py-0.5 bg-white/5 text-gray-300 text-xs font-medium rounded border border-white/10">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <MatchArc score={company.matchScore} />
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Avg Package</p>
                      <p className="font-medium text-green-400">{company.package}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Difficulty</p>
                      <p className={`font-medium ${company.difficulty.includes("Hard") ? "text-red-400" : company.difficulty === "Medium" ? "text-amber-400" : "text-green-400"}`}>
                        {company.difficulty}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Hiring For</p>
                    <p className="font-medium flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gray-400" /> {company.hiring}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-3">Interview Process</p>
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-300 flex-wrap">
                      {company.rounds.map((round, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="px-2 py-1 bg-[#050810] border border-white/10 rounded">{round}</span>
                          {i < company.rounds.length - 1 && <ArrowRight className="h-3 w-3 text-gray-600" />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 border-t border-white/5 flex gap-3">
                  <button 
                    onClick={() => setExpandedId(expandedId === company.id ? null : company.id)}
                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-medium rounded-lg transition-colors border border-white/10"
                  >
                    {expandedId === company.id ? "Hide Details" : "View Details"}
                  </button>
                  <button className="flex-1 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 border border-indigo-500/30 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2">
                    Start Prep <Target className="h-4 w-4" />
                  </button>
                </div>

                {/* Expanded Details Drawer */}
                <AnimatePresence>
                  {expandedId === company.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-indigo-500/20 bg-indigo-500/5"
                    >
                      <div className="p-6 space-y-5">
                        <div>
                          <h4 className="text-sm font-bold text-indigo-400 mb-3 flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" /> What HireReady recommends:
                          </h4>
                          <ul className="space-y-2">
                            {company.actionItems.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                            <span>Gap to close</span>
                            <span>{100 - company.matchScore}% remaining</span>
                          </div>
                          <div className="h-2 w-full bg-[#050810] rounded-full overflow-hidden border border-white/5">
                            <motion.div 
                              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${company.matchScore}%` }}
                              transition={{ duration: 0.8 }}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </motion.div>
            ))}
            
            {filteredCompanies.length === 0 && (
              <div className="col-span-full py-20 text-center text-gray-500">
                No companies found matching your filters.
              </div>
            )}
          </motion.div>

        </div>
      </main>
    </div>
  );
}
