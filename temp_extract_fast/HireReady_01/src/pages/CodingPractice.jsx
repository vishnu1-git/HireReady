import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import Editor from '@monaco-editor/react';
import { codingService } from '../services/codingService';
import { 
  Play, Send, Code, Terminal, List, Trophy, AlertTriangle, 
  Search, ShieldAlert, Sparkles, CheckCircle, XCircle, Clock
} from 'lucide-react';

export default function CodingPractice() {
  const { theme, user } = useContext(AppContext);
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [code, setCode] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [isLoadingProblems, setIsLoadingProblems] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Custom execution states
  const [customStdin, setCustomStdin] = useState('');
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'submissions'
  
  // Filters
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch problems
  const fetchProblems = async () => {
    setIsLoadingProblems(true);
    try {
      const res = await codingService.getProblems();
      if (res && res.success && res.data) {
        setProblems(res.data);
        if (res.data.length > 0) {
          handleSelectProblem(res.data[0]);
        }
      }
    } catch (e) {
      console.error('Failed to load coding problems:', e);
    } finally {
      setIsLoadingProblems(false);
    }
  };

  // Fetch submissions
  const fetchSubmissions = async () => {
    try {
      const res = await codingService.getSubmissions();
      if (res && res.success && res.data) {
        setSubmissions(res.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchProblems();
    fetchSubmissions();
  }, []);

  const handleSelectProblem = async (problem) => {
    setIsLoadingDetail(true);
    setRunResult(null);
    setSubmitResult(null);
    setActiveTab('description');
    try {
      const res = await codingService.getProblemById(problem._id);
      if (res && res.success && res.data) {
        setSelectedProblem(res.data);
        setCode(res.data.starterCode || '');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleRunCode = async () => {
    if (!selectedProblem) return;
    setIsRunning(true);
    setRunResult(null);
    try {
      const res = await codingService.runCode(selectedProblem.language, code, customStdin);
      if (res && res.success) {
        setRunResult(res.data);
      }
    } catch (e) {
      setRunResult({ stderr: e.message || 'Run failed due to connection error.' });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem) return;
    setIsSubmitting(true);
    setSubmitResult(null);
    try {
      const res = await codingService.submitCode(selectedProblem._id, selectedProblem.language, code, 0);
      if (res && res.success) {
        setSubmitResult(res.data);
        fetchSubmissions(); // reload history
        setActiveTab('submissions');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProblems = problems.filter(p => {
    const matchesDiff = difficultyFilter === 'all' || p.difficulty === difficultyFilter;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesDiff && matchesSearch;
  });

  return (
    <div className={`min-h-screen py-6 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 dark:border-slate-800 border-slate-200">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl flex items-center">
              <Code className="w-8 h-8 mr-2 text-brand-500 text-glow" />
              Coding Arena
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Select a coding challenge, write compiler-safe solutions, and run test suites.
            </p>
          </div>
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-brand-400 mt-2 sm:mt-0">
            <Sparkles className="w-4 h-4 text-glow animate-pulse" />
            <span>Real-time Code Sandbox</span>
          </div>
        </div>

        {/* Core Layout Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SIDEBAR: PROBLEM DIRECTORY (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4">
            <GlassCard className="p-4 space-y-4">
              <div className="flex items-center justify-between border-b pb-2 dark:border-slate-800/80 border-slate-200">
                <span className="font-display font-bold text-xs uppercase tracking-wider text-slate-400">Problem List</span>
                <Trophy className="w-4 h-4 text-yellow-500" />
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search by title, tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-9 pr-3 py-1.5 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                    theme === 'dark' 
                      ? 'bg-slate-950 border-slate-800 text-white' 
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* Difficulty Filters */}
              <div className="flex space-x-1 justify-between text-[10px] font-bold">
                {['all', 'easy', 'medium', 'hard'].map(diff => (
                  <button
                    key={diff}
                    onClick={() => setDifficultyFilter(diff)}
                    className={`px-2.5 py-1 rounded-md uppercase tracking-wider border transition-all ${
                      difficultyFilter === diff
                        ? 'bg-brand-650/20 text-brand-400 border-brand-500/35'
                        : theme === 'dark'
                          ? 'border-slate-800 text-slate-400 hover:text-slate-200'
                          : 'border-slate-200 text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              {/* List Container */}
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {isLoadingProblems ? (
                  <div className="text-center py-8 text-xs text-slate-500 animate-pulse">Loading problems...</div>
                ) : filteredProblems.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500">No matching problems found.</div>
                ) : (
                  filteredProblems.map(p => (
                    <div
                      key={p._id}
                      onClick={() => handleSelectProblem(p)}
                      className={`p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                        selectedProblem?._id === p._id
                          ? 'bg-brand-600/10 border-brand-500/30'
                          : theme === 'dark'
                            ? 'bg-[#0b0f19] border-slate-850 hover:bg-slate-900/60'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-slate-200 truncate max-w-[130px]">{p.title}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-bold ${
                          p.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          p.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                          'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {p.difficulty}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-2 text-[9px] text-slate-500">
                        <span className="uppercase font-mono font-bold text-brand-400">{p.language}</span>
                        <span>{p.marks} pts</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>

          {/* MAIN IDE INTERFACE (lg:col-span-9) */}
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            
            {/* PROBLEM DESCRIPTION / DETAILS PANE */}
            <GlassCard className="flex flex-col space-y-4 min-h-[550px]">
              
              {/* Tab Selector */}
              <div className="flex border-b dark:border-slate-800 border-slate-200 text-xs font-bold">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`px-4 py-2 border-b-2 transition-all ${
                    activeTab === 'description'
                      ? 'border-brand-500 text-brand-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setActiveTab('submissions')}
                  className={`px-4 py-2 border-b-2 transition-all ${
                    activeTab === 'submissions'
                      ? 'border-brand-500 text-brand-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Submissions
                </button>
              </div>

              {isLoadingDetail ? (
                <div className="flex-grow flex items-center justify-center text-slate-500 text-xs animate-pulse">
                  Loading problem specifications...
                </div>
              ) : !selectedProblem ? (
                <div className="flex-grow flex items-center justify-center text-slate-500 text-xs">
                  Please select a problem from the sidebar directory.
                </div>
              ) : activeTab === 'description' ? (
                /* Description Tab */
                <div className="flex-grow overflow-y-auto space-y-4 pr-1 text-xs text-slate-300">
                  <div>
                    <h2 className="text-lg font-bold text-slate-100 font-display">{selectedProblem.title}</h2>
                    <div className="flex space-x-2 mt-1 items-center">
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                        selectedProblem.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        selectedProblem.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                        'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {selectedProblem.difficulty}
                      </span>
                      <span className="text-slate-500">|</span>
                      <span className="font-mono text-brand-400 font-bold uppercase">{selectedProblem.language}</span>
                      <span className="text-slate-500">|</span>
                      <span>Max score: {selectedProblem.marks} pts</span>
                    </div>
                  </div>

                  {/* Problem Description Details */}
                  <div className="prose prose-invert max-w-none dark:text-slate-300 text-slate-650 leading-relaxed border-t border-b py-4 dark:border-slate-800 border-slate-200 whitespace-pre-line font-medium text-xs">
                    {selectedProblem.description}
                  </div>

                  {/* Tags */}
                  {selectedProblem.tags && selectedProblem.tags.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Related Topics</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProblem.tags.map(t => (
                          <span key={t} className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-md text-[9px] font-semibold">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Examples (Non-hidden test cases) */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sample Test Cases</h4>
                    {selectedProblem.testCases.map((tc, idx) => (
                      <div key={idx} className="space-y-1.5 p-3 rounded-lg border dark:bg-slate-950/70 bg-slate-100 dark:border-slate-800 border-slate-200">
                        <span className="text-[10px] font-bold text-brand-400">Example {idx + 1}</span>
                        <div className="grid grid-cols-2 gap-4 text-[11px] font-mono">
                          <div>
                            <span className="text-[9px] text-slate-500 block">Input</span>
                            <pre className="mt-0.5 whitespace-pre-wrap">{tc.input}</pre>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block">Output</span>
                            <pre className="mt-0.5 whitespace-pre-wrap">{tc.output}</pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Submissions Tab */
                <div className="flex-grow overflow-y-auto space-y-3 pr-1 text-xs">
                  <h3 className="font-bold text-slate-200 font-display">Attempt History</h3>
                  {submissions.filter(sub => sub.question?._id === selectedProblem._id).length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                      No submissions logged for this question yet. Submit your code to check validation results.
                    </div>
                  ) : (
                    submissions.filter(sub => sub.question?._id === selectedProblem._id).map((sub, idx) => (
                      <div key={sub._id} className="p-3 rounded-lg border dark:bg-slate-950 bg-white dark:border-slate-800 border-slate-200 flex justify-between items-center">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold font-mono text-[10px] text-slate-400">Attempt #{submissions.length - idx}</span>
                            <span className={`font-bold px-1.5 py-0.5 rounded text-[9px] ${
                              sub.totalScore === sub.maxScore
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-red-500/10 text-red-400'
                            }`}>
                              {sub.totalScore}/{sub.maxScore} Score
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                            <span className="uppercase font-bold">{sub.language}</span>
                            <span>•</span>
                            <span className="flex items-center"><Clock className="w-3 h-3 mr-0.5" />{new Date(sub.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        {sub.totalScore === sub.maxScore ? (
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </GlassCard>

            {/* INTERACTIVE CODE EDITOR PANE */}
            <div className="flex flex-col space-y-4">
              <GlassCard className="flex-grow flex flex-col p-0 overflow-hidden relative border dark:border-slate-800/60 border-slate-200">
                {/* Editor Top Bar */}
                <div className="flex justify-between items-center px-4 py-2 border-b dark:border-slate-800 border-slate-200 bg-slate-900/10">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Solution Editor</span>
                  {selectedProblem && (
                    <span className="text-[9px] font-mono bg-brand-500/10 border border-brand-500/20 text-brand-400 px-2.5 py-0.5 rounded font-bold uppercase">
                      {selectedProblem.language}
                    </span>
                  )}
                </div>

                {/* Monaco Editor Wrapper */}
                <div className="flex-grow h-80 dark:bg-[#1e1e1e] bg-white relative">
                  <Editor
                    height="100%"
                    language={selectedProblem?.language === 'javascript' ? 'javascript' : selectedProblem?.language === 'python' ? 'python' : 'java'}
                    theme={theme === 'dark' ? 'vs-dark' : 'light'}
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    options={{
                      fontSize: 12,
                      minimap: { enabled: false },
                      scrollbar: { vertical: 'auto', horizontal: 'auto' },
                      wordWrap: 'on',
                      lineNumbers: 'on',
                      tabSize: 4
                    }}
                  />
                </div>

                {/* Actions Bar */}
                <div className="p-3 border-t dark:border-slate-800 border-slate-200 flex justify-end space-x-2.5 dark:bg-slate-950/20 bg-slate-100">
                  <button
                    onClick={handleRunCode}
                    disabled={isRunning || isSubmitting || !selectedProblem}
                    className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-350 hover:bg-slate-800 hover:text-white font-bold text-xs flex items-center space-x-1.5 transition-colors disabled:opacity-50"
                  >
                    {isRunning ? (
                      <span className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-slate-350" />
                    )}
                    <span>Run Code</span>
                  </button>
                  
                  <button
                    onClick={handleSubmitCode}
                    disabled={isRunning || isSubmitting || !selectedProblem}
                    className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-md disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Submit Solution</span>
                  </button>
                </div>
              </GlassCard>

              {/* TERMINAL PANEL: INPUT / OUTPUT AND SUBMISSION RESULTS */}
              <GlassCard className="p-4 space-y-3">
                <div className="flex items-center space-x-1 border-b pb-2 dark:border-slate-800 border-slate-200">
                  <Terminal className="w-4 h-4 text-brand-400" />
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Console Console</span>
                </div>

                {/* Custom input stdin */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Custom Testcase Input</label>
                  <textarea
                    rows="2"
                    placeholder="Provide standard inputs here (one per line, format like example cases)..."
                    value={customStdin}
                    onChange={(e) => setCustomStdin(e.target.value)}
                    className={`w-full text-xs font-mono p-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none ${
                      theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  />
                </div>

                {/* Output Display */}
                {runResult && (
                  <div className="space-y-1 text-xs border-t dark:border-slate-800 border-slate-200 pt-3">
                    <span className="font-bold text-slate-400 block uppercase tracking-wide text-[10px]">Compilation Execution Output</span>
                    {runResult.stderr ? (
                      <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                        {runResult.stderr}
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-850 text-emerald-400 font-mono text-[11px] whitespace-pre-wrap">
                        {runResult.stdout || 'Program compiled successfully with zero output.'}
                      </div>
                    )}
                  </div>
                )}

                {submitResult && (
                  <div className="space-y-2 border-t dark:border-slate-800 border-slate-200 pt-3 text-xs">
                    <span className="font-bold text-slate-400 block uppercase tracking-wide text-[10px]">Test Suite Verdict</span>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2.5 py-1 rounded text-xs font-extrabold uppercase tracking-wide ${
                        submitResult.passedCount === submitResult.totalCount
                          ? 'bg-emerald-500/15 border border-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/15 border border-red-500/20 text-red-400'
                      }`}>
                        {submitResult.passedCount === submitResult.totalCount ? 'Accepted' : 'Failed'}
                      </span>
                      <span className="font-bold text-slate-300">
                        {submitResult.passedCount} / {submitResult.totalCount} Test Cases Passed
                      </span>
                    </div>

                    {/* Individual test case results */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                      {submitResult.testResults?.map((tr) => (
                        <div
                          key={tr.caseId}
                          className={`p-2.5 rounded-lg border flex items-center justify-between text-[11px] font-semibold ${
                            tr.passed
                              ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400'
                              : 'bg-red-500/5 border-red-500/10 text-red-400'
                          }`}
                        >
                          <span>Case #{tr.caseId}</span>
                          <div className="flex items-center space-x-1">
                            {tr.passed ? (
                              <>
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Passed</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{tr.error || 'Wrong Answer'}</span>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
