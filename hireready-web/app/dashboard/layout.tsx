"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  Home, Code2, Mic, Brain, Building2, 
  Briefcase, Trophy, TerminalSquare 
} from "lucide-react";
import AriaChat from "../../components/AriaChat";
import AuthGuard from "../../components/AuthGuard";
import { getUser } from "@/lib/auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getUser());
  }, []);

  const navItems = [
    { icon: <Home />, name: "Dashboard", href: "/dashboard" },
    { icon: <Code2 />, name: "CodeForge", href: "/dashboard/codeforge" },
    { icon: <Mic />, name: "MockStorm", href: "/dashboard/mockstorm" },
    { icon: <Brain />, name: "MindCraft", href: "/dashboard/mindcraft" },
    { icon: <Trophy />, name: "Leaderboard", href: "/dashboard/leaderboard" },
    { icon: <Briefcase />, name: "Jobs", href: "/dashboard/jobs" },
    { icon: <Building2 />, name: "CompanyVerse", href: "/dashboard/companyverse" },
  ];

  return (
    <AuthGuard>
      <div className="flex h-screen bg-[#050810] text-white font-sans overflow-hidden selection:bg-indigo-500/30">
        
        {/* SIDEBAR NAVIGATION */}
        <nav className="fixed md:static bottom-0 w-full md:w-20 lg:w-24 h-16 md:h-full bg-[#0A0F1E] border-t md:border-t-0 md:border-r border-white/10 flex md:flex-col items-center py-0 md:py-8 px-4 md:px-0 z-50">
          
          <div className="hidden md:flex items-center justify-center w-full mb-8">
            <TerminalSquare className="text-[#6366F1] h-8 w-8" />
          </div>

          <div className="flex md:flex-col items-center justify-around md:justify-start w-full md:gap-4 flex-1">
            {navItems.map((item, idx) => {
              const isActive = pathname === item.href;
              return (
                <Link key={idx} href={item.href} className={`p-3 rounded-xl transition-colors relative group flex items-center justify-center ${isActive ? 'bg-[#6366F1]/10 text-[#6366F1]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  <span className="[&>svg]:h-6 [&>svg]:w-6">{item.icon}</span>
                  <span className="absolute left-14 bg-[#0A0F1E] border border-white/10 px-2 py-1 rounded text-xs hidden md:group-hover:block opacity-0 group-hover:opacity-100 whitespace-nowrap z-50">
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex flex-col items-center mt-auto gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm border border-white/20">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              {user?.xp || 0} XP
            </div>
          </div>
        </nav>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 overflow-hidden flex flex-col relative w-full h-[calc(100vh-64px)] md:h-full">
          {children}
        </div>
        
      </div>
      <AriaChat />
    </AuthGuard>
  );
}
