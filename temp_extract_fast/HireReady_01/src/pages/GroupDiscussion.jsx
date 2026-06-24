import React, { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../contexts/AppContext';
import GlassCard from '../components/ui/GlassCard';
import { 
  Users, Send, Award, ArrowLeft, RefreshCw, 
  Sparkles, ShieldCheck, Play, UserCheck, MessageSquare 
} from 'lucide-react';

export default function GroupDiscussion() {
  const { theme, user, addGDRecord, createGDRoom, sendGDMessage, endGDRoom } = useContext(AppContext);
  const navigate = useNavigate();

  // Settings phase
  const [topic, setTopic] = useState('Impact of AI on Jobs');
  const [started, setStarted] = useState(false);
  const [roomId, setRoomId] = useState(null);
  
  // Boardroom debate phase
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [activeSpeaker, setActiveSpeaker] = useState(null); // 'user', 'rohan', 'priya', 'amit', 'sneha'
  const [peersTyping, setPeersTyping] = useState(null); // name of peer typing
  const [userAttempts, setUserAttempts] = useState(0);
  const [evaluating, setEvaluating] = useState(false);

  // Score evaluation phase
  const [finished, setFinished] = useState(false);
  const [evalReport, setEvalReport] = useState(null);

  // Topic scripts
  const TOPIC_SCRIPTS = {
    'Impact of AI on Jobs': [
      { sender: 'amit', name: 'Amit (PM Consultant)', text: "I'll start. In my view, AI is not going to replace jobs; rather, it will replace people who don't know how to use AI. Historical shifts like industrialization showed that automation creates new sectors. We will see demand rise for prompt engineering and systems orchestration." },
      { sender: 'priya', name: 'Priya (Data Lead)', text: "I agree with Amit. However, we must not downplay the friction of this transition. While new technical jobs arise, low-skilled administrative and repetitive analytical jobs will face immediate displacement. Upskilling programs must run at a national level to balance this." },
      { sender: 'rohan', name: 'Rohan (React Developer)', text: "That is true. But even in high-skilled developer roles, AI tools like Copilot are doubling throughput. What used to take three frontend developers can now be built by one senior developer. This implies the total hiring headcount in software will definitely contract." },
      { sender: 'sneha', name: 'Sneha (HR Specialist)', text: "From an organizational standpoint, soft-skills will become the ultimate differentiator. Emotional intelligence, teamwork, and cultural management cannot be duplicated by language models. Recruiters will place a massive premium on candidate communication." }
    ],
    'WFH vs Office Collaboration': [
      { sender: 'sneha', name: 'Sneha (HR Specialist)', text: "Let's open the floor. WFH has dramatically reduced infrastructure overheads and increased job satisfaction. However, HR statistics show that remote onboarding leads to a faster turnover rate because candidates fail to develop deep cultural bonds." },
      { sender: 'rohan', name: 'Rohan (React Developer)', text: "I want to pitch in. For developers, remote work provides deep focused blocks without office interruptions. Commutes are exhausted. Our productivity index is higher. We do need physical sprints occasionally, but core delivery is perfect remote." },
      { sender: 'amit', name: 'Amit (PM Consultant)', text: "I have a divergent view. Strategic roadmapping and high-level product design suffer dramatically without whiteboards and coffee room interjections. Remote channels are too scheduled; we lose spontaneous, organic innovations." },
      { sender: 'priya', name: 'Priya (Data Lead)', text: "Adding to Amit's point, collaborative data operations require continuous cross-team checks. Standardizing tools helps, but hybrid structures (3 days office, 2 days remote) offer the most balanced compromise for data integrity." }
    ]
  };

  const scriptRef = useRef([]);
  const scriptIndex = useRef(0);
  const timerRef = useRef(null);

  // Route guard
  useEffect(() => {
    if (!user) {
      navigate('/auth');
    }
  }, [user, navigate]);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleStartGD = async () => {
    setMessages([]);
    setUserAttempts(0);
    scriptIndex.current = 0;
    scriptRef.current = TOPIC_SCRIPTS[topic] || TOPIC_SCRIPTS['Impact of AI on Jobs'];

    try {
      const roomData = await createGDRoom(topic);
      if (roomData) {
        setRoomId(roomData._id);
        setStarted(true);
        setFinished(false);
        // Start peer speech cycle
        triggerNextPeerSpeech();
      }
    } catch (err) {
      console.error('Failed to create/join GD room on backend:', err);
    }
  };

  const triggerNextPeerSpeech = () => {
    if (scriptIndex.current >= scriptRef.current.length) {
      setActiveSpeaker(null);
      setPeersTyping(null);
      return;
    }

    const nextSpeech = scriptRef.current[scriptIndex.current];
    setPeersTyping(nextSpeech.name);
    setActiveSpeaker(null);

    // Simulate typing delay
    timerRef.current = setTimeout(() => {
      setPeersTyping(null);
      setActiveSpeaker(nextSpeech.sender);
      setMessages(prev => [...prev, {
        sender: nextSpeech.sender,
        name: nextSpeech.name,
        text: nextSpeech.text
      }]);
      scriptIndex.current++;

      // Schedule next speech
      timerRef.current = setTimeout(() => {
        // Trigger next peer if user hasn't interjected
        triggerNextPeerSpeech();
      }, 4500);

    }, 2000);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || evaluating) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    const statement = userInput;
    setUserInput('');
    setActiveSpeaker('user');
    setMessages(prev => [...prev, {
      sender: 'user',
      name: `You (${user.name})`,
      text: statement
    }]);

    setUserAttempts(prev => prev + 1);

    // Post message to backend
    try {
      await sendGDMessage(roomId, statement);
    } catch (err) {
      console.error('Failed to send GD message to backend:', err);
    }

    // Resume peer debates after a short lag
    timerRef.current = setTimeout(() => {
      triggerNextPeerSpeech();
    }, 2500);
  };

  const handleEvaluateGD = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setEvaluating(true);

    try {
      const res = await endGDRoom(roomId);
      if (res && res.success) {
        const room = res.data.room;
        const scores = res.data.scores || [];
        const myScore = scores.find(s => s.user.toString() === user._id.toString()) || {
          scores: { overall: 5 },
          messageCount: userAttempts,
          totalWords: messages.filter(m => m.sender === 'user').reduce((acc, m) => acc + m.text.split(' ').length, 0),
          aiRemark: 'Review your performance manually.'
        };

        const finalScore = (myScore.scores?.overall || 5) * 10;
        
        addGDRecord(topic, finalScore, myScore.aiRemark);

        setEvalReport({
          score: finalScore,
          wordCount: myScore.totalWords || 0,
          attempts: myScore.messageCount || userAttempts,
          critique: myScore.aiRemark
        });
        setFinished(true);
      }
    } catch (err) {
      console.error('Failed to evaluate GD on backend:', err);
    } finally {
      setEvaluating(false);
    }
  };

  if (!user) return null;

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
      theme === 'dark' ? 'bg-slate-950 text-white bg-grid-pattern' : 'bg-slate-50 text-slate-900 bg-grid-pattern-light'
    }`}>
      <div className="max-w-5xl mx-auto space-y-8 relative z-10">

        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-4 dark:border-slate-800/60">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl">Simulated GD Boardroom</h1>
            <p className="text-slate-400 text-xs mt-1">
              Practice turn-taking, validate logical statements, and receive structured peer-interjection reviews.
            </p>
          </div>
        </div>

        {!started && !finished ? (
          /* GD TOPIC SELECTION PHASE */
          <GlassCard glow={true} className="max-w-xl mx-auto p-8 space-y-6 text-center">
            <Users className="w-12 h-12 text-brand-400 mx-auto animate-float" />
            
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-slate-200">Enter Virtual Boardroom</h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                Join a dynamic discussion table with active AI peers. Select your research topic below.
              </p>
            </div>

            <div className="text-left space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Choose Debate Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className={`w-full text-xs px-3.5 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                    theme === 'dark' 
                      ? 'bg-slate-950 border-slate-800 text-white' 
                      : 'bg-white border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="Impact of AI on Jobs">The Impact of Artificial Intelligence on Jobs</option>
                  <option value="WFH vs Office Collaboration">Remote Work vs In-office Collaboration</option>
                </select>
              </div>

              {/* Tips strip */}
              <div className="p-3 bg-brand-500/5 border border-brand-500/10 rounded-lg text-[10px] leading-relaxed text-slate-400 flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-brand-400 mt-0.5 flex-shrink-0" />
                <span>
                  💡 Pro Tip: Don't just output raw opinions. Quote peers statements (e.g., "I agree with Amit, however...") to score high on Collaborative Validation.
                </span>
              </div>
            </div>

            <button
              onClick={handleStartGD}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white py-3 rounded-lg text-xs font-semibold shadow-md shadow-brand-900/10 flex items-center justify-center space-x-1.5"
            >
              <Play className="w-4 h-4 fill-white mr-1" />
              <span>Join Discussion Room</span>
            </button>
          </GlassCard>
        ) : started && !finished ? (
          /* ACTIVE BOARDROOM CHAT DEBATE CONTROLLER */
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            
            {/* LEFT AREA: CONFERENCE BOARDROOM VISUAL MOCK */}
            <div className="lg:col-span-2 space-y-4">
              <GlassCard hoverable={false} className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-4 text-center">Boardroom Seat Grid</p>
                
                {/* Visual boardroom table */}
                <div className="relative aspect-square max-w-[240px] mx-auto rounded-full border-4 border-slate-850 flex items-center justify-center dark:border-slate-800">
                  
                  {/* Center table text */}
                  <div className="text-center font-display font-extrabold text-[10px] text-slate-500 uppercase tracking-widest leading-snug p-4">
                    Active Boardroom
                  </div>

                  {/* Seat 1: Amit (PM) */}
                  <div 
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                      activeSpeaker === 'amit' 
                        ? 'bg-brand-600 border-brand-500 text-white scale-105 shadow-[0_0_12px_rgba(139,92,246,0.5)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                    title="Amit"
                  >
                    AM
                  </div>

                  {/* Seat 2: Priya (Data) */}
                  <div 
                    className={`absolute top-1/3 -right-3 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                      activeSpeaker === 'priya' 
                        ? 'bg-brand-600 border-brand-500 text-white scale-105 shadow-[0_0_12px_rgba(139,92,246,0.5)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                    title="Priya"
                  >
                    PR
                  </div>

                  {/* Seat 3: Sneha (HR) */}
                  <div 
                    className={`absolute bottom-1/10 left-1/5 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                      activeSpeaker === 'sneha' 
                        ? 'bg-brand-600 border-brand-500 text-white scale-105 shadow-[0_0_12px_rgba(139,92,246,0.5)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                    title="Sneha"
                  >
                    SN
                  </div>

                  {/* Seat 4: Rohan (React) */}
                  <div 
                    className={`absolute top-1/3 -left-3 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                      activeSpeaker === 'rohan' 
                        ? 'bg-brand-600 border-brand-500 text-white scale-105 shadow-[0_0_12px_rgba(139,92,246,0.5)]' 
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                    title="Rohan"
                  >
                    RO
                  </div>

                  {/* Seat 5: You (Candidate) */}
                  <div 
                    className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                      activeSpeaker === 'user' 
                        ? 'bg-emerald-600 border-emerald-500 text-white scale-105 shadow-[0_0_12px_rgba(16,185,129,0.5)]' 
                        : 'bg-slate-950 border-slate-800 text-emerald-450'
                    }`}
                    title="You"
                  >
                    YOU
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-850 dark:border-slate-800/60 flex flex-col items-center">
                  <button
                    onClick={handleEvaluateGD}
                    disabled={evaluating}
                    className="w-full bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold py-2.5 rounded-lg shadow-md flex items-center justify-center space-x-1"
                  >
                    {evaluating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                        <span>Compiling Boardroom Grades...</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4 mr-1" />
                        <span>Leave & Evaluate GD</span>
                      </>
                    )}
                  </button>
                </div>
              </GlassCard>
            </div>

            {/* RIGHT AREA: BOARDROOM CHAT THREAD CONSOLE */}
            <div className="lg:col-span-3">
              <GlassCard hoverable={false} className="flex flex-col h-[480px] relative">
                
                {/* Active chat thread */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
                  
                  {messages.length === 0 && !peersTyping && (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      Connecting to discussion table... Peer members are organizing notes.
                    </div>
                  )}

                  {messages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex flex-col max-w-[85%] text-xs leading-relaxed ${
                        msg.sender === 'user' 
                          ? 'self-end ml-auto bg-emerald-600 text-white rounded-2xl rounded-tr-none p-3.5 shadow-md shadow-emerald-900/10' 
                          : 'self-start bg-slate-900 border border-slate-800 text-slate-200 rounded-2xl rounded-tl-none p-3.5'
                      }`}
                    >
                      <p className={`font-bold text-[9px] uppercase tracking-wider mb-1 ${
                        msg.sender === 'user' ? 'text-emerald-200' : 'text-brand-400'
                      }`}>
                        {msg.name}
                      </p>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  ))}

                  {peersTyping && (
                    <div className="flex items-center space-x-1.5 text-xs text-slate-400 pl-3">
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                      <span className="typing-dot w-2 h-2 rounded-full bg-brand-400"></span>
                      <span className="ml-1 text-[10px] font-semibold text-slate-450">{peersTyping} is formulating an argument...</span>
                    </div>
                  )}
                </div>

                {/* Contribution Input form */}
                <form onSubmit={handleUserSubmit} className="mt-auto border-t border-slate-850 pt-4 dark:border-slate-800/60 flex gap-2">
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Type your debate contribution here..."
                    className={`flex-1 text-xs rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 border ${
                      theme === 'dark' 
                        ? 'bg-[#0b0f19] border-slate-800 text-white' 
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                    disabled={evaluating}
                  />
                  <button
                    type="submit"
                    disabled={evaluating || !userInput.trim()}
                    className="bg-emerald-600 text-white text-xs font-semibold px-4 rounded-lg hover:bg-emerald-500 transition-colors shadow-md flex items-center justify-center self-end py-3"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </GlassCard>
            </div>

          </div>
        ) : (
          /* POST-GD PERFORMANCE SCORECARD AND CRITIQUE */
          <GlassCard glow={true} className="max-w-xl mx-auto p-8 space-y-6 text-center">
            <Award className="w-12 h-12 text-brand-400 mx-auto animate-float" />
            
            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-xl text-slate-200">Boardroom Performance Report</h3>
              <p className="text-slate-400 text-xs">Topic track: {topic}</p>
            </div>

            {/* Score grids */}
            <div className="grid grid-cols-3 gap-3 border-y border-slate-850 py-5 dark:border-slate-800/60">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Evaluation Score</p>
                <p className="text-2xl font-display font-extrabold text-brand-400 mt-1">{evalReport.score}%</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Interjections</p>
                <p className="text-2xl font-display font-extrabold text-indigo-400 mt-1">{evalReport.attempts} Speech</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Words</p>
                <p className="text-2xl font-display font-extrabold text-cyan-400 mt-1">{evalReport.wordCount} words</p>
              </div>
            </div>

            <div className={`p-4 rounded-xl text-xs leading-relaxed border text-left ${
              theme === 'dark' ? 'bg-[#0a0f19] border-slate-850 text-slate-350' : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}>
              <p className="font-bold text-brand-450 mb-1 flex items-center">
                <ShieldCheck className="w-4 h-4 text-brand-400 mr-1" />
                <span>Coach Aria Performance Critique:</span>
              </p>
              {evalReport.critique}
            </div>

            {/* Back action */}
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all"
              >
                Return to Dashboard
              </button>
              <button
                onClick={() => {
                  setStarted(false);
                  setFinished(false);
                  setEvalReport(null);
                }}
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-900/10 transition-all"
              >
                Join Another Room
              </button>
            </div>

          </GlassCard>
        )}

      </div>
    </div>
  );
}
