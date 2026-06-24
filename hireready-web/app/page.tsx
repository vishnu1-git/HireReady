"use client";

import { motion, Variants } from "framer-motion";
import { 
  ArrowRight, 
  Brain, 
  Building2, 
  Code2, 
  Compass, 
  Crosshair, 
  MessageSquare, 
  Mic, 
  MonitorPlay, 
  Target, 
  TerminalSquare, 
  Trophy,
  Users
} from "lucide-react";
import Link from "next/link";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.6, ease: "easeOut" } 
  }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050810] text-white font-sans overflow-x-hidden selection:bg-indigo-500/30">
      
      {/* Background Grid Lines */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <div className="relative z-10">
        
        {/* Navbar */}
        <nav className="border-b border-white/5 bg-[#050810]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
              <TerminalSquare className="text-[#6366F1] h-6 w-6" />
              <span>HireReady</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
              <a href="#" className="hover:text-white transition-colors">Platform</a>
              <a href="#" className="hover:text-white transition-colors">Pricing</a>
              <a href="#" className="hover:text-white transition-colors">Wall of Love</a>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/auth?mode=login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors mr-4">Log in</Link>
              <Link href="/auth" className="bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-md transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)]">
                Start for free
              </Link>
            </div>
          </div>
        </nav>

        {/* SECTION 1 - HERO */}
        <motion.section 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="min-h-[calc(100vh-73px)] flex flex-col justify-center items-center text-center px-6 relative"
        >
          <motion.div variants={fadeInUp} className="max-w-4xl mx-auto flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              SYSTEM ONLINE // ARIA v1.0
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
              Your placement season <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">starts now.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mb-12 leading-relaxed">
              HireReady is the only platform that builds every skill you need — DSA, system design, aptitude, communication, resume — all in one place, guided by AI.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-20 w-full sm:w-auto">
              <Link href="/auth" className="w-full sm:w-auto bg-[#6366F1] hover:bg-indigo-500 text-white font-semibold px-8 py-4 rounded-lg transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_40px_rgba(99,102,241,0.6)]">
                Start for free <ArrowRight className="h-5 w-5" />
              </Link>
              <button className="w-full sm:w-auto bg-transparent border border-white/20 hover:bg-white/5 text-white font-semibold px-8 py-4 rounded-lg transition-all flex items-center justify-center gap-2">
                <MonitorPlay className="h-5 w-5" /> See how it works
              </button>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-8 text-sm font-mono text-gray-500 pt-8 border-t border-white/10 w-full max-w-2xl justify-center">
              <div className="flex items-center gap-2"><Users className="h-4 w-4 text-[#10B981]" /> 12,400+ students trained</div>
              <div className="hidden md:block text-gray-700">•</div>
              <div className="flex items-center gap-2"><Building2 className="h-4 w-4 text-[#10B981]" /> 340+ companies cracked</div>
              <div className="hidden md:block text-gray-700">•</div>
              <div className="flex items-center gap-2"><Trophy className="h-4 w-4 text-[#10B981]" /> 91% offer rate</div>
            </div>
          </motion.div>
        </motion.section>

        {/* SECTION 2 - THE PROBLEM */}
        <motion.section 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="py-32 px-6 max-w-7xl mx-auto"
        >
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Placements are broken. <span className="text-gray-500">We fixed it.</span></h2>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Compass className="h-6 w-6 text-red-400" />,
                text: "LeetCode for DSA. LinkedIn for jobs. YouTube for prep. Everything is scattered."
              },
              {
                icon: <Crosshair className="h-6 w-6 text-red-400" />,
                text: "Generic content. Zero personalization. You study hard but don't know if you're ready."
              },
              {
                icon: <MessageSquare className="h-6 w-6 text-red-400" />,
                text: "Mock interviews cost money. Good mentors are rare. Feedback is almost nonexistent."
              },
              {
                icon: <Target className="h-6 w-6 text-red-400" />,
                text: "Most students realize too late what companies actually want."
              }
            ].map((item, idx) => (
              <motion.div 
                key={idx} 
                variants={fadeInUp}
                className="bg-[#0A0F1E] border-l-2 border-l-red-500/50 border-t border-b border-r border-white/5 p-6 flex flex-col gap-4 relative group"
              >
                <div className="bg-red-500/10 p-3 w-fit rounded-lg">{item.icon}</div>
                <p className="text-gray-400 leading-relaxed text-sm">{item.text}</p>
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 3 - THE SOLUTION */}
        <motion.section 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="py-32 px-6 bg-[#0A0F1E]/50 border-y border-white/5"
        >
          <div className="max-w-7xl mx-auto">
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">One platform. Every skill. <span className="text-[#6366F1]">Total readiness.</span></h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: "CodeForge", desc: "AI adaptive DSA practice tailored to your weak points.", icon: <Code2 /> },
                { name: "MockStorm", desc: "Voice & video mock interviews with our AI engine.", icon: <Mic /> },
                { name: "MindCraft", desc: "Aptitude, logic & quantitative reasoning engine.", icon: <Brain /> },
                { name: "CompanyVerse", desc: "Explore companies and see your real-time match score.", icon: <Building2 /> },
                { name: "SoftSkill Dojo", desc: "Communication, email writing, and behavioral mastery.", icon: <MessageSquare /> },
                { name: "WarRoom", desc: "Your personal command center tracking your readiness.", icon: <MonitorPlay /> }
              ].map((feature, idx) => (
                <motion.div 
                  key={idx}
                  variants={fadeInUp}
                  className="bg-[#050810] border border-white/10 p-8 rounded-xl hover:-translate-y-2 transition-transform duration-300 group hover:border-[#6366F1]/50 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#6366F1]/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-[#6366F1]/20 transition-colors" />
                  <div className="text-[#6366F1] mb-6 p-3 bg-[#6366F1]/10 w-fit rounded-lg border border-[#6366F1]/20 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.name}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* SECTION 4 - SOCIAL PROOF */}
        <motion.section 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="py-32 px-6 max-w-7xl mx-auto"
        >
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Students who used HireReady</h2>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: "The WarRoom dashboard showed me exactly what I lacked. Cracked my dream role in 2 months.",
                name: "Rahul Verma",
                college: "NIT Trichy",
                company: "Placed at Microsoft"
              },
              {
                quote: "MockStorm's AI interviews felt incredibly real. I wasn't nervous at all during the actual round.",
                name: "Ananya Sharma",
                college: "BITS Pilani",
                company: "Placed at Amazon"
              },
              {
                quote: "I was struggling with DP until CodeForge adapted to my mistakes and retrained me from scratch.",
                name: "Karan Patel",
                college: "VIT Vellore",
                company: "Placed at Google"
              }
            ].map((testimonial, idx) => (
              <motion.div 
                key={idx}
                variants={fadeInUp}
                className="bg-[#0A0F1E] border border-white/5 p-8 rounded-xl flex flex-col justify-between"
              >
                <div className="mb-8">
                  <div className="flex gap-1 mb-4 text-[#10B981]">
                    {[1,2,3,4,5].map(star => (
                      <svg key={star} className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                    ))}
                  </div>
                  <p className="text-gray-300 italic">"{testimonial.quote}"</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{testimonial.name}</h4>
                    <p className="text-xs text-gray-500">{testimonial.college}</p>
                    <p className="text-xs text-[#10B981] font-medium mt-0.5">{testimonial.company}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* SECTION 5 - CTA */}
        <motion.section 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="py-32 px-6 border-y border-white/5 bg-[#050810] relative overflow-hidden"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#6366F1]/10 blur-[120px] rounded-full pointer-events-none" />
          <motion.div variants={fadeInUp} className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-bold mb-8">
              90 days. One platform. <br className="hidden md:block" />
              <span className="text-[#6366F1]">Your dream offer.</span>
            </h2>
            <Link href="/auth" className="inline-block bg-[#6366F1] hover:bg-indigo-500 text-white font-bold text-lg px-10 py-5 rounded-lg transition-all shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:shadow-[0_0_50px_rgba(99,102,241,0.7)] hover:-translate-y-1">
              Begin your journey
            </Link>
          </motion.div>
        </motion.section>

        {/* SECTION 6 - FOOTER */}
        <footer className="py-12 px-6 border-t border-white/5 bg-[#050810]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex flex-col items-center md:items-start gap-2">
              <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                <TerminalSquare className="text-[#6366F1] h-6 w-6" />
                <span>HireReady</span>
              </div>
              <p className="text-gray-500 text-sm">Mission control for your career.</p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-400">
              <a href="#" className="hover:text-white transition-colors">About</a>
              <a href="#" className="hover:text-white transition-colors">Features</a>
              <a href="#" className="hover:text-white transition-colors">Pricing</a>
              <a href="#" className="hover:text-white transition-colors">Blog</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
          <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-sm text-gray-600">
            © {new Date().getFullYear()} HireReady. All rights reserved.
          </div>
        </footer>

      </div>
    </div>
  );
}
