"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Brain, FileText, Target, Send, Calendar, CheckCircle2, MessageSquare, Zap } from "lucide-react";

interface Message {
  id: string;
  role: "aria" | "student";
  content: string;
}

const hardcodedProfile = {
  name: "Vishnu",
  dreamCompany: "Google",
  hireReadyScore: 61,
  weakestSkill: "System Design",
  daysRemaining: 86,
  problemsSolved: 12,
  currentStreak: 4
};

export default function AriaInsightPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "aria",
      content: "Hey Vishnu! 👋 I'm ARIA. I've been monitoring your placement preparation journey closely. You're maintaining a great 4-day streak, but with 86 days left until Google's hiring season, we need to optimize. Your DSA is solid, but System Design is currently sitting at 24% readiness—that's a critical vulnerability. Let's fix that today. How do you want to proceed?"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text: string = inputValue) => {
    if (!text.trim() || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: "student", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    const ariaMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: ariaMsgId, role: "aria", content: "" }]);

    try {
      const response = await fetch("/api/aria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          context: "Dedicated ARIA coaching session.",
          studentProfile: hardcodedProfile
        })
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        setMessages(prev => prev.map(m => 
          m.id === ariaMsgId ? { ...m, content: m.content + chunk } : m
        ));
      }
    } catch (error) {
      console.error("Error communicating with ARIA:", error);
      setMessages(prev => prev.map(m => 
        m.id === ariaMsgId ? { ...m, content: m.content + " [Error: Could not connect to ARIA.]" } : m
      ));
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { title: "Analyze my weaknesses", icon: <Target className="h-5 w-5 text-red-400" />, prompt: "Analyze my current weaknesses in detail based on my profile." },
    { title: "Build me a 7-day study plan", icon: <Calendar className="h-5 w-5 text-indigo-400" />, prompt: "Build me a 7-day study plan to improve my System Design." },
    { title: "What should I focus on today?", icon: <Zap className="h-5 w-5 text-amber-400" />, prompt: "What exactly should I focus on today to get the maximum ROI on my time?" }
  ];

  const quickStats = [
    { label: "Conversations with ARIA", value: "12", icon: <MessageSquare className="h-4 w-4" /> },
    { label: "Hints taken in CodeForge", value: "8", icon: <Brain className="h-4 w-4" /> },
    { label: "Interview feedback sessions", value: "3", icon: <CheckCircle2 className="h-4 w-4" /> },
    { label: "Study plans generated", value: "2", icon: <FileText className="h-4 w-4" /> }
  ];

  return (
    <div className="flex flex-col h-screen bg-[#050810] text-white font-sans overflow-hidden">
      <div className="max-w-5xl mx-auto w-full h-full flex flex-col p-6 md:p-8">
        
        {/* Header */}
        <header className="flex items-center gap-4 mb-8 shrink-0">
          <div className="w-14 h-14 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
            <Brain className="h-7 w-7 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">ARIA Insights</h1>
            <p className="text-gray-400 text-sm">Your AI Placement Coach</p>
          </div>
        </header>

        {/* Quick Actions */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 shrink-0">
          {quickActions.map((action, idx) => (
            <button 
              key={idx}
              onClick={() => handleSend(action.prompt)}
              disabled={isTyping}
              className="bg-[#0A0F1E] border border-white/5 p-4 rounded-xl flex items-center gap-3 hover:border-indigo-500/30 hover:bg-white/[0.02] transition-all text-left disabled:opacity-50"
            >
              <div className="p-2 bg-white/5 rounded-lg">{action.icon}</div>
              <span className="font-medium text-sm text-gray-300">{action.title}</span>
            </button>
          ))}
        </section>

        {/* Main Chat Interface */}
        <section className="flex-1 bg-[#0A0F1E] border border-white/10 rounded-2xl flex flex-col overflow-hidden mb-8 shadow-2xl relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar relative z-10">
            {messages.map(msg => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id} 
                className={`flex gap-4 ${msg.role === 'student' ? 'flex-row-reverse' : ''}`}
              >
                {msg.role === 'aria' && (
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.2)] mt-1">
                    <Brain className="h-5 w-5 text-indigo-400" />
                  </div>
                )}
                {msg.role === 'student' && (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 border border-white/20 mt-1 font-bold text-sm">
                    V
                  </div>
                )}
                <div className={`max-w-[85%] rounded-3xl px-6 py-4 text-sm md:text-base ${
                  msg.role === 'student' 
                    ? 'bg-[#6366F1] text-white rounded-tr-sm shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                    : 'bg-[#050810] text-gray-200 border border-white/10 border-l-4 border-l-indigo-500 rounded-tl-sm leading-relaxed whitespace-pre-wrap'
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 border border-indigo-500/30 mt-1">
                  <Brain className="h-5 w-5 text-indigo-400" />
                </div>
                <div className="bg-[#050810] border border-white/10 border-l-4 border-l-indigo-500 rounded-3xl rounded-tl-sm px-6 py-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-[#050810] border-t border-white/5 shrink-0 z-10">
            <div className="relative max-w-4xl mx-auto flex items-center">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Message ARIA..."
                className="w-full bg-[#0A0F1E] border border-white/10 rounded-2xl pl-6 pr-16 py-4 text-sm text-gray-200 focus:outline-none focus:border-indigo-500/50 transition-colors shadow-inner"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isTyping}
                className="absolute right-3 p-2 bg-[#6366F1] text-white rounded-xl disabled:opacity-50 hover:bg-indigo-500 transition-colors shadow-[0_0_10px_rgba(99,102,241,0.3)]"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0 pb-4">
          {quickStats.map((stat, idx) => (
            <div key={idx} className="bg-[#0A0F1E] border border-white/5 p-4 rounded-xl flex flex-col justify-between">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                {stat.icon}
                <span className="text-xs font-medium uppercase tracking-wider">{stat.label}</span>
              </div>
              <span className="text-2xl font-bold text-white">{stat.value}</span>
            </div>
          ))}
        </section>

      </div>
    </div>
  );
}
