import { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';

export default function GlassCard({ children, className = '', hoverable = true, glow = false }) {
  const { theme } = useContext(AppContext);

  const baseStyles = theme === 'dark' ? 'glass-panel' : 'glass-panel-light';
  const hoverStyles = hoverable 
    ? theme === 'dark' 
      ? 'glass-panel-hover' 
      : 'glass-panel-hover-light'
    : '';
  const glowStyles = glow && theme === 'dark' 
    ? 'shadow-[0_0_20px_rgba(139,92,246,0.1)] border-brand-500/20' 
    : '';

  return (
    <div className={`rounded-2xl p-6 transition-all duration-300 ${baseStyles} ${hoverStyles} ${glowStyles} ${className}`}>
      {children}
    </div>
  );
}
