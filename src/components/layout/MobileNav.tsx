import { Calendar, CheckSquare, BarChart3 } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function MobileNav() {
  const location = useLocation();

  const items = [
    { to: '/', icon: Calendar, label: 'Schedule' },
    { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30
                    bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
                    border-t border-slate-200/50 dark:border-slate-800/50
                    safe-area-pb shadow-xl shadow-slate-900/10">
      <div className="flex items-center justify-around h-16 px-2">
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="relative flex flex-col items-center gap-1 px-5 py-2 rounded-2xl transition-all duration-200"
            >
              {active && (
                <motion.span
                  layoutId="mobile-pill"
                  className="absolute inset-0 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}

              <motion.span
                animate={active ? { scale: [1, 1.25, 1], y: [0, -3, 0] } : {}}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className={`relative transition-colors ${
                  active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <item.icon size={20} />
              </motion.span>

              <span
                className={`relative text-[10px] font-semibold transition-colors ${
                  active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
