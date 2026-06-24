"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Brain } from "lucide-react";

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

export default function AriaChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "aria",
      content: "Hey Vishnu! 👋 I've been analyzing your progress. Your DSA is improving but System Design needs urgent attention. Want me to build you a 7-day System Design crash course right now?"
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

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: "student", content: inputValue };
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
          context: "General chat session from the floating widget.",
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

  return (
    <>
      {/* Floating Orb */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.6)] hover:shadow-[0_0_30px_rgba(99,102,241,0.8)] transition-shadow z-50 group"
          >
            <div className="absolute inset-0 rounded-full bg-[#6366F1] animate-ping opacity-20" />
            <Brain className="h-8 w-8 group-hover:scale-110 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-6 right-6 w-[400px] h-[500px] bg-[#0A0F1E] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 flex flex-col"
          >
            {/* Header */}
            <div className="h-16 bg-[#050810] border-b border-white/5 flex items-center justify-between px-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center shadow-[0_0_10px_rgba(99,102,241,0.3)]">
                    <Brain className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#050810]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-200">ARIA</h3>
                  <p className="text-xs text-indigo-400 font-medium">Your placement coach</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map(msg => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'student' ? 'flex-row-reverse' : ''}`}>
                  {msg.role === 'aria' && (
                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                      <Brain className="h-4 w-4 text-indigo-400" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    msg.role === 'student' 
                      ? 'bg-[#6366F1] text-white rounded-br-none' 
                      : 'bg-[#050810] text-gray-200 border border-white/5 border-l-2 border-l-indigo-500 rounded-bl-none leading-relaxed whitespace-pre-wrap'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <Brain className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div className="bg-[#050810] border border-white/5 border-l-2 border-l-indigo-500 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 border-t border-white/5 bg-[#050810] shrink-0">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask ARIA anything..."
                  className="w-full bg-[#0A0F1E] border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-gray-200 focus:outline-none focus:border-indigo-500/50 transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isTyping}
                  className="absolute right-2 p-1.5 bg-[#6366F1] text-white rounded-lg disabled:opacity-50 transition-opacity"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
