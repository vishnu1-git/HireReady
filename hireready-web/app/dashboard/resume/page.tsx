"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  ChevronRight, 
  Download, 
  FileText, 
  Info, 
  Plus, 
  Sparkles, 
  Trash2, 
  X 
} from "lucide-react";

// --- Framer Motion Variants ---
const fadeInUp: import("framer-motion").Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

// --- Mock Data Initialization ---

const initialPersonalInfo = {
  fullName: "Vishnu Reddy",
  email: "vishnu@example.com",
  phone: "+91 98765 43210",
  linkedin: "linkedin.com/in/vishnureddy",
  github: "github.com/vishnucodes",
  city: "Bangalore, India"
};

const initialSkills = {
  technical: ["Python", "JavaScript", "React", "Node.js", "SQL", "DSA"],
  soft: ["Communication", "Leadership", "Agile"]
};

const initialProjects = [
  {
    id: "p1",
    title: "E-commerce Platform",
    tech: "React, Node.js, MongoDB",
    desc: "Built a full stack shopping app with payment integration"
  },
  {
    id: "p2",
    title: "DSA Visualizer",
    tech: "React, JavaScript",
    desc: "Interactive tool to visualize sorting algorithms"
  }
];

export default function ResumeAIPage() {
  const [activeTab, setActiveTab] = useState("Personal");
  
  const [personal, setPersonal] = useState(initialPersonalInfo);
  const [skills, setSkills] = useState(initialSkills);
  const [projects, setProjects] = useState(initialProjects);
  
  const [newSkill, setNewSkill] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  const handlePersonalChange = (field: keyof typeof personal, value: string) => {
    setPersonal(prev => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = (type: "technical" | "soft") => {
    if (!newSkill.trim()) return;
    setSkills(prev => ({ ...prev, [type]: [...prev[type], newSkill.trim()] }));
    setNewSkill("");
  };

  const handleRemoveSkill = (type: "technical" | "soft", skill: string) => {
    setSkills(prev => ({ ...prev, [type]: prev[type].filter(s => s !== skill) }));
  };

  const handleAddProject = () => {
    const newProj = { id: `p${Date.now()}`, title: "New Project", tech: "Technologies used", desc: "Project description goes here..." };
    setProjects(prev => [...prev, newProj]);
  };

  const handleProjectChange = (id: string, field: keyof typeof initialProjects[0], value: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const handleRemoveProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const handleDownload = () => {
    setToast("Download coming soon! (Generating PDF...)");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="flex flex-col h-screen bg-[#050810] text-white font-sans overflow-hidden selection:bg-indigo-500/30 relative">
      
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className="fixed top-6 left-1/2 z-50 bg-[#6366F1] text-white px-6 py-3 rounded-lg shadow-xl font-medium"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <header className="h-16 border-b border-white/5 bg-[#0A0F1E] flex items-center px-6 shrink-0 z-20">
        <div className="flex items-center gap-3 font-bold text-lg">
          <FileText className="text-[#6366F1] h-6 w-6" />
          Resume AI
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* PANEL 1: EDITOR (40%) */}
        <div className="w-full md:w-[40%] bg-[#0A0F1E]/50 border-r border-white/5 flex flex-col h-[50vh] md:h-full shrink-0">
          
          {/* Tabs */}
          <div className="flex overflow-x-auto border-b border-white/5 custom-scrollbar shrink-0 px-2 pt-2">
            {["Personal", "Experience", "Education", "Skills", "Projects"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === tab ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-gray-400 hover:text-gray-300'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Form Area */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            
            {activeTab === "Personal" && (
              <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="space-y-4">
                {Object.entries({
                  fullName: "Full Name", email: "Email Address", phone: "Phone Number", 
                  linkedin: "LinkedIn URL", github: "GitHub URL", city: "City, Country"
                }).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{label}</label>
                    <input 
                      type="text" 
                      value={personal[key as keyof typeof personal]}
                      onChange={e => handlePersonalChange(key as keyof typeof personal, e.target.value)}
                      className="w-full bg-[#050810] border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === "Skills" && (
              <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="space-y-8">
                
                {/* Tech Skills */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Technical Skills</label>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {skills.technical.map(s => (
                      <span key={s} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm flex items-center gap-2 group">
                        {s}
                        <button onClick={() => handleRemoveSkill("technical", s)} className="text-gray-500 hover:text-red-400 transition-colors"><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Add tech skill..." 
                      value={newSkill}
                      onChange={e => setNewSkill(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddSkill("technical")}
                      className="flex-1 bg-[#050810] border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <button onClick={() => handleAddSkill("technical")} className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/30 transition-colors">
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Soft Skills */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Soft Skills</label>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {skills.soft.map(s => (
                      <span key={s} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm flex items-center gap-2 group">
                        {s}
                        <button onClick={() => handleRemoveSkill("soft", s)} className="text-gray-500 hover:text-red-400 transition-colors"><X className="h-3 w-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {activeTab === "Projects" && (
              <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="space-y-6">
                {projects.map((proj, idx) => (
                  <div key={proj.id} className="p-4 bg-[#050810] border border-white/10 rounded-xl relative group">
                    <button onClick={() => handleRemoveProject(proj.id)} className="absolute top-4 right-4 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="space-y-3 pr-8">
                      <input 
                        type="text" 
                        value={proj.title}
                        onChange={e => handleProjectChange(proj.id, "title", e.target.value)}
                        className="w-full bg-transparent border-b border-white/10 pb-1 font-bold text-white focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
                        placeholder="Project Title"
                      />
                      <input 
                        type="text" 
                        value={proj.tech}
                        onChange={e => handleProjectChange(proj.id, "tech", e.target.value)}
                        className="w-full bg-transparent border-b border-white/10 pb-1 text-sm text-indigo-400 focus:outline-none focus:border-indigo-500 placeholder:text-gray-600"
                        placeholder="Technologies (e.g. React, Node.js)"
                      />
                      <textarea 
                        value={proj.desc}
                        onChange={e => handleProjectChange(proj.id, "desc", e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-gray-300 h-24 resize-none focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 custom-scrollbar"
                        placeholder="What did you build? What impact did it have?"
                      />
                    </div>
                  </div>
                ))}
                
                <button onClick={handleAddProject} className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 border-dashed rounded-xl text-sm font-medium text-gray-300 transition-colors flex items-center justify-center gap-2">
                  <Plus className="h-4 w-4" /> Add Project
                </button>
              </motion.div>
            )}

            {(activeTab === "Experience" || activeTab === "Education") && (
              <div className="h-full flex items-center justify-center text-gray-500 text-sm italic">
                {activeTab} editor coming soon...
              </div>
            )}
          </div>
        </div>

        {/* PANEL 2: LIVE PREVIEW (60%) */}
        <div className="w-full md:w-[60%] bg-gray-900 flex flex-col h-[50vh] md:h-full relative overflow-hidden">
          
          {/* Preview Header */}
          <div className="absolute top-0 w-full p-4 flex justify-between items-start z-10 pointer-events-none">
            <div className="bg-amber-500 text-amber-950 font-bold px-3 py-1.5 rounded-full text-xs shadow-lg flex items-center gap-2 pointer-events-auto group relative cursor-help">
              <Info className="h-3.5 w-3.5" />
              ATS Score: 74%
              
              {/* Tooltip */}
              <div className="absolute top-full left-0 mt-2 w-64 p-3 bg-gray-800 text-gray-200 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl border border-white/10">
                Add more measurable achievements to improve your ATS score
              </div>
            </div>

            <button 
              onClick={handleDownload}
              className="bg-gray-800/80 hover:bg-gray-700 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium transition-colors pointer-events-auto"
            >
              <Download className="h-4 w-4" /> Download PDF
            </button>
          </div>

          {/* Paper Container */}
          <div className="flex-1 overflow-y-auto p-4 md:p-12 custom-scrollbar flex justify-center pb-32 md:pb-12">
            
            {/* The Resume Paper */}
            <div className="bg-white w-full max-w-[210mm] min-h-[297mm] shadow-2xl p-8 md:p-12 text-gray-800 font-sans shrink-0 origin-top transform scale-75 sm:scale-90 md:scale-100 transition-transform">
              
              {/* Header */}
              <div className="text-center border-b-2 border-gray-300 pb-6 mb-6">
                <h1 className="text-3xl font-serif text-gray-900 font-bold mb-2 uppercase tracking-wider">{personal.fullName || "Your Name"}</h1>
                <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                  {personal.email && <span>{personal.email}</span>}
                  {personal.phone && <span>• {personal.phone}</span>}
                  {personal.city && <span>• {personal.city}</span>}
                </div>
                <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-blue-600 mt-1">
                  {personal.linkedin && <a href="#">{personal.linkedin}</a>}
                  {personal.github && <a href="#">{personal.github}</a>}
                </div>
              </div>

              {/* Skills */}
              <div className="mb-6">
                <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-3">Skills</h2>
                <div className="text-sm">
                  <div className="mb-1"><span className="font-bold">Languages & Tech:</span> {skills.technical.join(", ")}</div>
                  <div><span className="font-bold">Core Competencies:</span> {skills.soft.join(", ")}</div>
                </div>
              </div>

              {/* Projects */}
              <div className="mb-6">
                <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-3">Projects</h2>
                <div className="space-y-4">
                  {projects.map(proj => (
                    <div key={proj.id}>
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="font-bold text-gray-900">{proj.title}</h3>
                        <span className="text-xs font-mono text-gray-500 italic">{proj.tech}</span>
                      </div>
                      <ul className="list-disc list-outside ml-4 text-sm text-gray-700 space-y-1">
                        <li>{proj.desc}</li>
                      </ul>
                    </div>
                  ))}
                  {projects.length === 0 && <p className="text-sm text-gray-400 italic">No projects added yet.</p>}
                </div>
              </div>

              {/* Education (Static mock for preview) */}
              <div className="mb-6 opacity-50">
                <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-3">Education</h2>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-gray-900">University Name</h3>
                  <span className="text-xs text-gray-600 font-bold">2020 - 2024</span>
                </div>
                <div className="text-sm text-gray-700">B.Tech in Computer Science</div>
              </div>

            </div>
          </div>
        </div>

      </main>

      {/* BOTTOM ARIA ANALYSIS BAR */}
      <div className="bg-[#0A0F1E] border-t border-white/10 p-4 md:p-6 shrink-0 relative z-30">
        <div className="max-w-5xl mx-auto bg-[#050810] border-l-4 border-indigo-500 border-y border-r border-white/5 rounded-r-xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center shrink-0 border border-indigo-500/30">
              <Brain className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-indigo-400 tracking-wider mb-1 uppercase">ARIA Analysis</h4>
              <p className="text-sm text-gray-300 leading-relaxed max-w-3xl">
                Your resume is missing quantifiable achievements. Instead of "Built an app", write <span className="text-white font-medium bg-white/5 px-1 rounded">"Built an app used by 200+ users, reducing load time by 40%"</span>. This increases recruiter response rate by 3x.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setShowAIAssistant(true)}
            className="w-full md:w-auto px-6 py-2.5 bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-bold rounded-lg transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)] shrink-0 flex items-center justify-center gap-2"
          >
            <Sparkles className="h-4 w-4" /> Improve with ARIA
          </button>
        </div>
      </div>

      {/* ARIA ASSISTANT MODAL */}
      <AnimatePresence>
        {showAIAssistant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowAIAssistant(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#0A0F1E] border border-white/10 w-full max-w-2xl rounded-2xl overflow-hidden relative z-10 shadow-2xl flex flex-col max-h-[80vh]"
            >
              <div className="p-5 border-b border-white/5 flex justify-between items-center bg-[#050810]">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-indigo-400" />
                  <h3 className="font-bold text-lg">ARIA Suggestions</h3>
                </div>
                <button onClick={() => setShowAIAssistant(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                <p className="text-sm text-gray-400">I rewrote some of your project bullets to be more impactful based on ATS tracking metrics.</p>
                
                {[
                  { old: "Built a full stack shopping app with payment integration", new: "Architected a full-stack e-commerce platform using React and Node.js, integrating Stripe API to securely process $5k+ in test transactions with zero downtime." },
                  { old: "Interactive tool to visualize sorting algorithms", new: "Developed a DSA visualizer achieving 60fps rendering, demonstrating 5+ complex sorting algorithms (Merge, Quick) to improve student comprehension." },
                  { old: "Added login and signup pages", new: "Implemented secure JWT-based authentication system, reducing unauthorized access attempts by 100% and securing 500+ mock user records." }
                ].map((sugg, i) => (
                  <div key={i} className="bg-[#050810] border border-white/5 rounded-xl p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <p className="text-sm text-gray-500 line-through">{sugg.old}</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                      <p className="text-sm text-green-400 font-medium">{sugg.new}</p>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
                        Apply this bullet <ChevronRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
