import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../../contexts/AppContext';
import { Sparkles, Heart } from 'lucide-react';

export default function Footer() {
  const { theme } = useContext(AppContext);

  return (
    <footer className={`border-t py-12 transition-all duration-300 ${
      theme === 'dark'
        ? 'bg-[#090d16] border-slate-900 text-slate-400'
        : 'bg-slate-50 border-slate-200 text-slate-600'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_8px_rgba(139,92,246,0.3)]">
                HR
              </div>
              <span className={`font-display font-extrabold text-lg tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                HireReady
              </span>
            </div>
            <p className="text-xs leading-relaxed">
              Elevating career readiness using advanced AI simulations. Practice HR interviews, solve logical quizzes, and speak in peer group discussions with confidence.
            </p>
            <div className="flex items-center space-x-1.5 text-[10px] uppercase font-bold tracking-wider text-brand-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Placement Coach</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Placement Tools
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/resume-upload" className="hover:text-brand-400 transition-colors">Resume Parsing Simulator</Link>
              </li>
              <li>
                <Link to="/interview" className="hover:text-brand-400 transition-colors">AI HR Mock Interview</Link>
              </li>
              <li>
                <Link to="/aptitude" className="hover:text-brand-400 transition-colors">Aptitude & Verbal Tests</Link>
              </li>
              <li>
                <Link to="/group-discussion" className="hover:text-brand-400 transition-colors">Simulated GD Boardroom</Link>
              </li>
            </ul>
          </div>

          {/* Learning Resources */}
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Resources
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">Interview Preparation Wiki</a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">Quantitative Formulas Sheet</a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">GD Do's & Don'ts</a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">Placement Preparation Roadmap</a>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-wider mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              Support & Community
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">Frequently Asked Questions</a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">Connect with Mentors</a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">Admin Telemetry Feedback</a>
              </li>
              <li>
                <span className="block text-[11px] text-slate-500 mt-2">
                  Have a bug or feedback? Raise a ticket in the profile panel.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className={`mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between text-xs ${
          theme === 'dark' ? 'border-slate-900' : 'border-slate-200'
        }`}>
          <p>© {new Date().getFullYear()} HireReady. All rights reserved.</p>
          <div className="flex items-center space-x-1 mt-3 sm:mt-0 text-slate-500">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 animate-pulse" />
            <span>for placement preparation.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
