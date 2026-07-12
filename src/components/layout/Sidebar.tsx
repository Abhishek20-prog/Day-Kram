import { Calendar, CheckSquare, BarChart3, X, Settings, ChevronRight } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useSettingsStore } from '../../store/useSettingsStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/',          icon: Calendar,    label: 'Schedule',  emoji: '📅' },
  { to: '/tasks',     icon: CheckSquare, label: 'Tasks',     emoji: '✅' },
  { to: '/analytics', icon: BarChart3,   label: 'Analytics', emoji: '📊' },
];

const itemVariants: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: i * 0.07, type: 'spring' as const, stiffness: 300, damping: 24 },
  }),
};

function NavItem({ item, active, onClose }: { item: typeof navItems[0]; active: boolean; onClose: () => void }) {
  return (
    <Link
      to={item.to}
      onClick={onClose}
      style={{ padding: '10px 14px', gap: '12px', borderRadius: '14px' }}
      className={`relative flex items-center text-sm font-medium transition-all duration-200 ${
        active
          ? 'text-indigo-600 dark:text-indigo-400'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-800 dark:hover:text-slate-200'
      }`}
    >
      {/* Active background pill */}
      {active && (
        <motion.span
          layoutId="sidebar-pill"
          className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-200/50 dark:border-indigo-500/20"
          style={{ borderRadius: '14px' }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        />
      )}

      {/* Icon with bounce animation on active */}
      <motion.span
        className="relative flex-shrink-0"
        animate={active ? { y: [0, -4, 0], scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        whileHover={{ scale: 1.2, rotate: 8 }}
      >
        <item.icon size={18} />
      </motion.span>

      {/* Label */}
      <span className="relative flex-1 font-semibold">{item.label}</span>

      {/* Active chevron */}
      <AnimatePresence>
        {active && (
          <motion.span
            className="relative"
            initial={{ opacity: 0, x: -6, scale: 0.7 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -6, scale: 0.7 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          >
            <ChevronRight size={14} className="text-indigo-400" />
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { weekStartsOn, setWeekStartsOn } = useSettingsStore();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Nav items */}
      <nav style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {navItems.map((item, i) => (
          <motion.div
            key={item.to}
            custom={i}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            <NavItem item={item} active={location.pathname === item.to} onClose={onClose} />
          </motion.div>
        ))}
      </nav>

      {/* Settings card */}
      <div style={{ margin: '0 12px 16px', padding: '16px', borderRadius: '16px' }}
           className="border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
        <div className="flex items-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider"
             style={{ gap: '6px', marginBottom: '12px' }}>
          <Settings size={13} />
          Settings
        </div>

        <p className="text-xs font-medium text-slate-500 dark:text-slate-400" style={{ marginBottom: '10px' }}>
          Week starts on
        </p>
        <div className="flex" style={{ gap: '8px' }}>
          {(['Sunday', 'Monday'] as const).map((day, idx) => (
            <motion.button
              key={day}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setWeekStartsOn(idx as 0 | 1)}
              style={{ flex: 1, padding: '8px 0', borderRadius: '10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              className={weekStartsOn === idx
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/30 border-0'
                : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors'
              }
            >
              {day}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar — only visible at lg+ */}
      <aside
        style={{ width: '240px', flexShrink: 0 }}
        className="hidden lg:flex flex-col border-r border-slate-200/50 dark:border-slate-800/50
                   bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl"
      >
        {sidebarContent}
      </aside>

      {/* Mobile / tablet slide-in drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div key="drawer-root" className="contents">
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              key="drawer"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 bottom-0 left-0 z-50 lg:hidden flex flex-col
                         bg-white dark:bg-slate-900 shadow-2xl shadow-slate-900/20"
              style={{ width: '272px' }}
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800"
                   style={{ padding: '0 20px', height: '64px' }}>
                <span className="font-bold text-slate-900 dark:text-white tracking-tight">TimeTable</span>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                  onClick={onClose}
                  style={{ padding: '8px', borderRadius: '10px' }}
                  className="text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </motion.button>
              </div>
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
