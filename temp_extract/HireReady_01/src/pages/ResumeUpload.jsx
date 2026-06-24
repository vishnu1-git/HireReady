import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import { parseResumeText } from '../utils/aiEngine';
import GlassCard from '../components/ui/GlassCard';
import { 
  FileText, UploadCloud, CheckCircle, RefreshCw, 
  AlertCircle, ArrowRight, Play, Check 
} from 'lucide-react';

export default function ResumeUpload() {
  const { theme, user, resumeData, setResumeData, uploadAndParseResume } = useContext(AppContext);
  const navigate = useNavigate();

  const [scanning, setScanning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');

  // Sample Resume text presets for quick developer review
  const RESUME_TEMPLATES = {
    web: `Trinesh Sharma\nFrontend Engineer Candidate\nSkills: React, JavaScript, HTML, CSS, Git, Tailwind CSS\nExperience: React Intern at Alpha Corp. Built custom admin dashboards and managed state using Redux. Increased performance by 20%.\nEducation: B.Tech Computer Science (2027)`,
    data: `Aishwarya Roy\nData Analyst Candidate\nSkills: Python, SQL, Tableau, Excel, Data Analysis, Pandas\nExperience: Created database schemas and visualized active client telemetry metrics. Managed large datasets using pandas.\nEducation: B.Sc Statistics (2026)`
  };

  const handleStartParsing = (text, name) => {
    setSelectedFileName(name);
    setScanning(true);
    setLogs([]);
    
    // Simulate terminal logs
    const logTimeline = [
      '⚡ [SYSTEM] Activating HireReady ATS parser...',
      '📂 [SYSTEM] Parsing document file schema & encoding structures...',
      '🔍 [PARSER] Running semantic keyword analysis...',
      '🧪 [AI ENGINE] Extracting domain credentials & skills profiles...',
      '✅ [SUCCESS] Matching parsed items to target career tracks...'
    ];

    logTimeline.forEach((msg, idx) => {
      setTimeout(() => {
        setLogs(prev => [...prev, msg]);
      }, idx * 400);
    });

    // Call NLP parser utility
    setTimeout(async () => {
      const parsed = await parseResumeText(text, user?.geminiApiKey);
      setResumeData(parsed);
      setScanning(false);
    }, 2200);
  };

  const handleUploadAndParse = async (file) => {
    setSelectedFileName(file.name);
    setScanning(true);
    setLogs([
      '⚡ [SYSTEM] Activating HireReady ATS parser...',
      '📂 [SYSTEM] Uploading document file to secure storage...',
      '🔍 [PARSER] Running semantic keyword analysis on backend...',
      '✅ [SUCCESS] Generating ATS score & suggested improvements...'
    ]);

    try {
      await uploadAndParseResume(file);
    } catch (err) {
      setLogs(prev => [...prev, `❌ [ERROR] ${err.message || 'Failed to parse resume.'}`]);
      // Alert after timeout so user can read the error log
      setTimeout(() => setScanning(false), 2000);
      return;
    }
    setScanning(false);
  };

  // Drag and drop event handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleUploadAndParse(file);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleUploadAndParse(file);
    }
  };

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        
        {/* Header */}
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl">AI Resume Scanner</h1>
          <p className="text-slate-400 text-xs mt-1">
            Validate how ATS systems perceive your resume. Receive detailed design adjustments, keyword optimization, and custom interview tracks.
          </p>
        </div>

        {scanning ? (
          /* SCANNING SIMULATION OVERLAY PANEL */
          <GlassCard glow={true} className="flex flex-col items-center justify-center py-16 text-center relative overflow-hidden">
            {/* Laser Line scrolling effect */}
            <div className="laser-line animate-scan top-0 bottom-0"></div>

            <RefreshCw className="w-12 h-12 text-brand-400 animate-spin mb-6" />
            <h3 className="font-display font-bold text-lg mb-2 text-slate-200">Aria is Parsing Your Resume</h3>
            <p className="text-slate-400 text-xs max-w-sm mb-6">Running custom heuristic arrays to extract technical skills and structural weaknesses...</p>

            {/* Rolling Logs Console */}
            <div className={`w-full max-w-md p-4 rounded-lg text-left font-mono text-[10px] space-y-1.5 min-h-[120px] max-h-[120px] overflow-y-auto border ${
              theme === 'dark' ? 'bg-[#090d16]/90 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}>
              {logs.map((log, idx) => (
                <div key={idx} className={log.includes('✅') ? 'text-emerald-400 font-bold' : ''}>
                  {log}
                </div>
              ))}
            </div>
          </GlassCard>
        ) : !resumeData ? (
          /* UPLOAD FORM PANEL */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Drag & drop console */}
            <div className="lg:col-span-2">
              <GlassCard 
                className={`relative border-2 border-dashed py-14 px-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragActive 
                    ? 'border-brand-500 bg-brand-500/5' 
                    : theme === 'dark' 
                      ? 'border-slate-800 hover:border-slate-750 hover:bg-slate-900/10' 
                      : 'border-slate-300 hover:border-slate-400 hover:bg-slate-100/50'
                }`}
                hoverable={false}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="resume-file-input"
                  className="hidden"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileChange}
                />
                <label htmlFor="resume-file-input" className="cursor-pointer flex flex-col items-center justify-center">
                  <UploadCloud className="w-12 h-12 text-slate-500 mb-4 animate-float" />
                  <span className="text-sm font-semibold text-slate-200">Drag and drop your resume file here</span>
                  <span className="text-xs text-slate-400 mt-1 block">Supports PDF, DOCX, or TXT (Max 5MB)</span>
                  
                  <span className="mt-6 inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-xs font-bold shadow-md hover:bg-brand-500 transition-colors">
                    <span>Select File</span>
                  </span>
                </label>
              </GlassCard>
            </div>

            {/* Quick Presets for Demo Review */}
            <div className="space-y-4">
              <div className="bg-slate-900/10 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-850 dark:border-slate-800/40">
                <h3 className="font-display font-bold text-xs text-slate-200 uppercase tracking-wide mb-1 flex items-center">
                  <FileText className="w-4 h-4 text-brand-400 mr-1.5" />
                  <span>Developer Sandbox Fast-Track</span>
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                  No resume file ready? Click a sample template profile to instantly populate parsed keywords and try mock HR evaluations!
                </p>
                
                <div className="space-y-2.5">
                  <button
                    onClick={() => handleStartParsing(RESUME_TEMPLATES.web, 'Trinesh_Sharma_Frontend_Resume.pdf')}
                    className={`w-full text-left p-3 rounded-lg border text-xs flex justify-between items-center transition-all ${
                      theme === 'dark' 
                        ? 'border-slate-800 hover:border-brand-500/30 hover:bg-slate-800 bg-[#0d121f]' 
                        : 'border-slate-200 hover:border-brand-200 hover:bg-slate-100 bg-white'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-300">Trinesh - React Candidate</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Skills: React, JS, Git, HTML/CSS</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
                  </button>

                  <button
                    onClick={() => handleStartParsing(RESUME_TEMPLATES.data, 'Aishwarya_Roy_Data_Resume.pdf')}
                    className={`w-full text-left p-3 rounded-lg border text-xs flex justify-between items-center transition-all ${
                      theme === 'dark' 
                        ? 'border-slate-800 hover:border-brand-500/30 hover:bg-slate-800 bg-[#0d121f]' 
                        : 'border-slate-200 hover:border-brand-200 hover:bg-slate-100 bg-white'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-300">Aishwarya - Data Analyst</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Skills: Python, SQL, Tableau, Pandas</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-brand-400" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        ) : (
          /* ATS SCAN RESULTS VIEW PANEL */
          <div className="space-y-6">
            
            {/* Scanned Header */}
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              theme === 'dark' ? 'bg-[#0d121f] border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="flex items-center space-x-3 text-xs">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-200">Resume Parsed Successfully</p>
                  <p className="text-slate-400 text-[10px] mt-0.5">Document scanned: {selectedFileName || 'Uploaded_Resume.pdf'}</p>
                </div>
              </div>
              <button
                onClick={() => setResumeData(null)}
                className="flex items-center space-x-1 border border-slate-800 hover:bg-slate-800 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white transition-all text-[10px] font-bold"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Re-scan File</span>
              </button>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Experience level & suggestion card */}
              <GlassCard glow={true} className="flex flex-col items-center justify-center text-center">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-2">Parsed Career Level</p>
                <p className="text-3xl font-display font-extrabold text-brand-400 mb-3">{resumeData.experienceLevel}</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Based on structural data, you fit into the **{resumeData.experienceLevel}** tier. Mock questions will adapt accordingly.
                </p>
              </GlassCard>

              {/* Extracted skills card */}
              <GlassCard className="md:col-span-2 space-y-4">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-200">ATS Extracted Keywords</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Matching terms found in your credential schema</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumeData.skills.map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-full text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Suggestions Warnings checklist */}
            <GlassCard className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-slate-200">Recommended ATS Improvements</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Optimize layout arrays to bypass ATS rejection filters</p>
              </div>

              <div className="space-y-3">
                {resumeData.improvements.map((imp, idx) => (
                  <div key={idx} className="p-3.5 bg-yellow-500/5 border border-yellow-500/10 dark:border-yellow-500/10 text-slate-350 rounded-xl text-xs flex items-start space-x-2.5">
                    <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <span className="leading-relaxed">{imp}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Prompt Actions CTA */}
            <div className="flex justify-end gap-3.5">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => navigate('/interview')}
                className="flex items-center space-x-1.5 px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-900/10 transition-all transform active:scale-95 duration-100"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Start Practice Interview</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
