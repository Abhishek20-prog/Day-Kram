import { Calendar, CheckSquare, BarChart3, Menu, Sparkles } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import React from 'react';
import logo from '../../assets/daykram.png';

interface NavbarProps {
  onToggleSidebar: () => void;
}

const PAGE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  '/': { label: 'Schedule', icon: <Calendar size={16} className="inline mr-1.5" /> },
  '/tasks': { label: 'Tasks', icon: <CheckSquare size={16} className="inline mr-1.5" /> },
  '/analytics': { label: 'Analytics', icon: <BarChart3 size={16} className="inline mr-1.5" /> },
};

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  const location = useLocation();
  const meta = PAGE_META[location.pathname] ?? PAGE_META['/'];

  return (
    <header
      style={{ height: '64px' }}
      className="sticky top-0 z-30 flex items-center justify-between
                 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl
                 border-b border-slate-200/50 dark:border-slate-800/50
                 shadow-sm shadow-slate-200/30 dark:shadow-slate-900/30"
    >
      {/* Left — hamburger + logo */}
      <div className="flex items-center" style={{ gap: '12px', paddingLeft: '16px' }}>
        {/* Hamburger: only on < lg (sidebar hidden) */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="lg:hidden cursor-pointer rounded-xl
                     text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800
                     transition-colors"
          style={{ padding: '10px' }}
        >
          <Menu size={20} />
        </motion.button>

        {/* Logo */}
        <img src={logo} alt="logo" className='h-20 w-20' />
        <span className='text-2xl font-bold text-slate-900 dark:text-white font-family-jakarta'>Day-Kram</span>

      </div>

      {/* Center — animated page title with icon */}
      <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.span
            key={location.pathname}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300"
          >
            {meta.icon}
            {meta.label}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Right — nav links (md only, hidden on lg when sidebar takes over) + theme toggle */}
      <div className="flex items-center" style={{ gap: '4px', paddingRight: '16px' }}>
        {/* Nav links: show md–lg only (hidden below md, hidden at lg+ because sidebar handles it) */}
        <nav className="hidden md:flex lg:hidden items-center" style={{ gap: '4px', marginRight: '8px' }}>
          <NavLink to="/" icon={<Calendar size={15} />} label="Schedule" active={location.pathname === '/'} />
          <NavLink to="/tasks" icon={<CheckSquare size={15} />} label="Tasks" active={location.pathname === '/tasks'} />
          <NavLink to="/analytics" icon={<BarChart3 size={15} />} label="Analytics" active={location.pathname === '/analytics'} />
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}

function NavLink({
  to, icon, label, active,
}: { to: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={`relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 ${active
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300'
        }`}
      style={{ gap: '6px', padding: '8px 14px' }}
    >
      {active && (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/10"
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        />
      )}
      <span className="relative">{icon}</span>
      <span className="relative">{label}</span>
    </Link>
  );
}
