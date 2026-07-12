import { Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSettingsStore } from '../../store/useSettingsStore';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useSettingsStore();

  return (
    <button
      onClick={toggleTheme}
      className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800
                 hover:bg-slate-200 dark:hover:bg-slate-700
                 transition-colors duration-200 cursor-pointer"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === 'dark' ? 180 : 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {theme === 'light' ? (
          <Moon size={18} className="text-slate-600" />
        ) : (
          <Sun size={18} className="text-amber-400" />
        )}
      </motion.div>
    </button>
  );
}
