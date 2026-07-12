import { useMemo } from 'react';
import { BarChart3, Clock, Layers, TrendingUp, Star, CheckCircle2, ListTodo } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useTimetableStore } from '../store/useTimetableStore';
import { useTaskStore } from '../store/useTaskStore';
import { getDurationMinutes } from '../utils/dateHelpers';
import TimeSpentChart from '../components/analytics/TimeSpentChart';
import CategoryBreakdown from '../components/analytics/CategoryBreakdown';
import EmptyState from '../components/shared/EmptyState';

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.08, type: 'spring' as const, stiffness: 260, damping: 22 },
  }),
};

const CARD_GRADIENTS = [
  'from-indigo-500 to-purple-600',
  'from-blue-500 to-cyan-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-500',
  'from-pink-500 to-rose-500',
  'from-violet-500 to-indigo-500',
];

export default function AnalyticsView() {
  const blocks = useTimetableStore((s) => s.blocks);
  const tasks = useTaskStore((s) => s.tasks);

  const stats = useMemo(() => {
    let totalMinutes = 0;
    const categoryMinutes: Record<string, number> = {};

    blocks.forEach((block) => {
      const mins = getDurationMinutes(block.startTime, block.endTime);
      totalMinutes += mins;
      categoryMinutes[block.category] = (categoryMinutes[block.category] || 0) + mins;
    });

    const avgPerBlock = blocks.length > 0 ? Math.round(totalMinutes / blocks.length) : 0;
    const topCategory = Object.entries(categoryMinutes).sort((a, b) => b[1] - a[1])[0];

    const completedTasks = tasks.filter((t) => t.completed).length;
    const pendingTasks = tasks.filter((t) => !t.completed).length;

    return {
      totalHours: Math.round((totalMinutes / 60) * 10) / 10,
      totalBlocks: blocks.length,
      avgMinutes: avgPerBlock,
      topCategory: topCategory ? topCategory[0] : '—',
      completedTasks,
      pendingTasks,
      totalTasks: tasks.length,
      categoryMinutes,
    };
  }, [blocks, tasks]);

  if (blocks.length === 0 && tasks.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <EmptyState
          icon={BarChart3}
          title="No data yet"
          description="Add schedule blocks and tasks to see your time analytics and progress here."
        />
      </div>
    );
  }

  const summaryCards = [
    { label: 'Total Hours', value: `${stats.totalHours}h`, icon: Clock, gradient: CARD_GRADIENTS[0] },
    { label: 'Schedule Blocks', value: `${stats.totalBlocks}`, icon: Layers, gradient: CARD_GRADIENTS[1] },
    { label: 'Avg Per Block', value: `${stats.avgMinutes}m`, icon: TrendingUp, gradient: CARD_GRADIENTS[2] },
    { label: 'Top Category', value: stats.topCategory.charAt(0).toUpperCase() + stats.topCategory.slice(1), icon: Star, gradient: CARD_GRADIENTS[3] },
    { label: 'Tasks Done', value: `${stats.completedTasks}`, icon: CheckCircle2, gradient: CARD_GRADIENTS[4] },
    { label: 'Tasks Pending', value: `${stats.pendingTasks}`, icon: ListTodo, gradient: CARD_GRADIENTS[5] },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '32px 24px 48px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        >
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            A snapshot of your schedule and task progress
          </p>
        </motion.div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-5">
          {summaryCards.map((card, i) => (
            <motion.div
              key={card.label}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -5, scale: 1.02 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              style={{
                padding: '24px 22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '144px',
              }}
              className="bg-white dark:bg-slate-900/60 rounded-3xl border border-slate-200/50 dark:border-slate-800/50
                         shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-normal">
                  {card.label}
                </span>
                <motion.div
                  whileHover={{ scale: 1.15, rotate: 15 }}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{
                    scale: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                    rotate: { type: 'spring', stiffness: 200, damping: 10 },
                  }}
                  className={`w-8 h-8 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-md flex-shrink-0 cursor-pointer`}
                >
                  <card.icon size={14} className="text-white" />
                </motion.div>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none">{card.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Task progress bar */}
        {stats.totalTasks > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 24 }}
            style={{
              padding: '32px 36px',
            }}
            className="bg-white dark:bg-slate-900/60 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-indigo-500 dark:text-indigo-450" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Task Completion</h3>
              </div>
              <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                {Math.round((stats.completedTasks / stats.totalTasks) * 100)}%
              </span>
            </div>
            <div style={{ height: '14px' }} className="bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stats.completedTasks / stats.totalTasks) * 100}%` }}
                transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-550 to-purple-650 dark:from-indigo-500 dark:to-purple-600 shadow-inner"
              />
            </div>
            <div className="flex justify-between mt-4 flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-550 dark:bg-emerald-400" />
                {stats.completedTasks} completed
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-605 dark:bg-indigo-950/20 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/30">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 dark:bg-indigo-400" />
                {stats.pendingTasks} remaining
              </span>
            </div>
          </motion.div>
        )}

        {/* Charts — only if blocks exist */}
        {blocks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 240, damping: 24 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <TimeSpentChart />
            <CategoryBreakdown />
          </motion.div>
        )}
      </div>
    </div>
  );
}
