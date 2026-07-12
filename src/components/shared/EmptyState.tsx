import React from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

const floatVariants: Variants = {
  initial: { y: 0 },
  float: {
    y: [-6, 6, -6],
    transition: {
      duration: 3.5,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    },
  },
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const childVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 22 } },
};

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        height: '100%',
        minHeight: '360px',
        padding: '32px 16px',
        textAlign: 'center',
      }}
    >
      <motion.div variants={childVariants}>
        <motion.div
          variants={floatVariants}
          initial="initial"
          animate="float"
          className="w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-100 to-purple-100
                     dark:from-indigo-500/15 dark:to-purple-500/15
                     flex items-center justify-center mb-6 shadow-xl shadow-indigo-200/50 dark:shadow-indigo-900/30
                     border border-indigo-200/40 dark:border-indigo-500/20"
        >
          <Icon size={40} className="text-indigo-500 dark:text-indigo-400" />
        </motion.div>
      </motion.div>

      <motion.h3
        variants={childVariants}
        className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2.5 tracking-tight"
      >
        {title}
      </motion.h3>

      <motion.p
        variants={childVariants}
        className="text-slate-500 dark:text-slate-400 max-w-xs mb-8 text-sm leading-relaxed"
      >
        {description}
      </motion.p>

      {action && <motion.div variants={childVariants}>{action}</motion.div>}
    </motion.div>
  );
}
