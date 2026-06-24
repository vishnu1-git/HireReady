"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, MapPin, DollarSign, Building2, Search, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [applyingTo, setApplyingTo] = useState<string | null>(null);
  const [appliedJobs, setAppliedJobs] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      const token = getToken();
      if (!token) return;
      try {
        const res = await api.get('/jobs', token);
        if (res.success) {
          setJobs(res.data);
          // Pre-populate applied state if backend sends it, assuming `hasApplied` boolean
          const appliedState: Record<string, boolean> = {};
          res.data.forEach((j: any) => {
            if (j.hasApplied) appliedState[j._id] = true;
          });
          setAppliedJobs(appliedState);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleApply = async (id: string) => {
    setApplyingTo(id);
    try {
      const token = getToken();
      const res = await api.post(`/jobs/${id}/apply`, {}, token);
      if (res.success) {
        setAppliedJobs(prev => ({ ...prev, [id]: true }));
        setToast("Application submitted successfully!");
      } else {
        setToast(res.error || "Failed to apply");
      }
    } catch (e) {
      setToast("An error occurred");
    } finally {
      setApplyingTo(null);
      setTimeout(() => setToast(null), 3000);
    }
  };

  const filteredJobs = jobs.filter(j => {
    if (filter !== "All" && j.type !== filter) return false;
    if (search && !j.title.toLowerCase().includes(search.toLowerCase()) && !j.company.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#050810] text-white font-sans overflow-y-auto pb-20 relative">
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: -20, x: "-50%" }}
            className="fixed top-6 left-1/2 z-50 bg-[#6366F1] text-white px-6 py-3 rounded-lg shadow-xl font-medium"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-10 border-b border-white/5 pb-6">
          <Briefcase className="h-8 w-8 text-[#6366F1]" />
          <h1 className="text-3xl font-bold">Job Board</h1>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search roles or companies..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#0A0F1E] border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto custom-scrollbar">
            {["All", "Full-time", "Internship", "Remote"].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`whitespace-nowrap px-6 py-3.5 rounded-xl text-sm font-medium border transition-colors ${filter === f ? 'bg-[#6366F1] border-[#6366F1] text-white' : 'bg-[#0A0F1E] text-gray-400 border-white/10 hover:border-white/30 hover:text-gray-200'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center text-gray-400 py-20">Loading jobs...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job, idx) => (
              <motion.div 
                key={job._id || idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#0A0F1E] border border-white/5 p-6 rounded-2xl hover:border-indigo-500/30 transition-colors flex flex-col group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center border border-indigo-500/30">
                    <Building2 className="h-6 w-6 text-indigo-400" />
                  </div>
                  <span className="px-3 py-1 bg-white/5 text-xs text-gray-400 font-medium rounded-full border border-white/5">
                    {job.type}
                  </span>
                </div>
                
                <h2 className="text-xl font-bold mb-1 group-hover:text-indigo-400 transition-colors">{job.title}</h2>
                <p className="text-indigo-300 font-medium text-sm mb-4">{job.company}</p>
                
                <div className="space-y-2 mb-6 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span className="truncate">{job.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 shrink-0" />
                    <span>{job.salary || "Competitive"}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {job.tags?.map((tag: string, i: number) => (
                    <span key={i} className="px-2 py-1 bg-[#050810] text-xs font-medium text-gray-400 rounded-md border border-white/5">
                      {tag}
                    </span>
                  ))}
                </div>
                
                <div className="mt-auto">
                  <button 
                    onClick={() => handleApply(job._id)}
                    disabled={appliedJobs[job._id] || applyingTo === job._id}
                    className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${appliedJobs[job._id] ? 'bg-green-500/10 text-green-400 border border-green-500/20 cursor-not-allowed' : 'bg-[#6366F1] hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)] hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] disabled:opacity-50'}`}
                  >
                    {appliedJobs[job._id] ? (
                      <><CheckCircle2 className="h-4 w-4" /> Applied</>
                    ) : applyingTo === job._id ? (
                      "Applying..."
                    ) : (
                      "Apply Now"
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
            {filteredJobs.length === 0 && (
              <div className="col-span-full text-center text-gray-400 py-12">
                No jobs found matching your criteria.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
