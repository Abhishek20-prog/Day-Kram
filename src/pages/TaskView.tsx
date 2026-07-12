import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Edit3,
  Calendar,
  AlertTriangle,
  ArrowUpDown,
} from 'lucide-react';
import { format, isPast, isToday, parseISO } from 'date-fns';
import { useTaskStore } from '../store/useTaskStore';
import { useTimetableStore } from '../store/useTimetableStore';
import TaskForm from '../components/forms/TaskForm';
import EmptyState from '../components/shared/EmptyState';
import Button from '../components/shared/Button';
import { PRIORITY_COLORS } from '../utils/colorPalette';
import type { Task } from '../types';
import toast from 'react-hot-toast';

type SortBy = 'dueDate' | 'priority' | 'title';

export default function TaskView() {
  const { tasks, toggleComplete, deleteTask } = useTaskStore();
  const blocks = useTimetableStore((s) => s.blocks);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>('dueDate');
  const [showCompleted, setShowCompleted] = useState(true);

  const priorityOrder = { high: 0, medium: 1, low: 2 };

  const sortedTasks = [...tasks]
    .filter((t) => showCompleted || !t.completed)
    .sort((a, b) => {
      if (sortBy === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority];
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return a.dueDate.localeCompare(b.dueDate);
    });

  const incompleteTasks = sortedTasks.filter((t) => !t.completed);
  const completedTasks = sortedTasks.filter((t) => t.completed);

  const handleDelete = (id: string) => {
    deleteTask(id);
    toast.success('Task deleted');
  };

  const handleEdit = (task: Task) => {
    setEditTask(task);
    setModalOpen(true);
  };

  const renderTask = (task: Task) => {
    const dueDate = parseISO(task.dueDate);
    const overdue = isPast(dueDate) && !isToday(dueDate) && !task.completed;
    const linkedBlock = task.linkedBlockId
      ? blocks.find((b) => b.id === task.linkedBlockId)
      : null;

    return (
      <motion.div
        key={task.id}
        layout
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, x: -40, scale: 0.95 }}
        whileHover={task.completed ? {} : { y: -2, scale: 1.005 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        style={{ minHeight: '84px' }}
        className={`
          flex items-center gap-4 py-6 px-7 rounded-2xl border transition-all group cursor-default
          ${task.completed
            ? 'bg-slate-50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800/40 opacity-55'
            : 'bg-white dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800/70 shadow-sm hover:shadow-lg hover:shadow-slate-200/60 dark:hover:shadow-slate-900/60'
          }
        `}
      >
        {/* Checkbox */}
        <button
          onClick={() => toggleComplete(task.id)}
          style={{
            padding: '6px',
            marginLeft: '6px',
            marginRight: '-6px',
            marginTop: '-6px',
            marginBottom: '-6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          className="flex-shrink-0"
        >
          {task.completed ? (
            <CheckCircle2 size={20} className="text-emerald-500" />
          ) : (
            <Circle size={20} className="text-slate-300 dark:text-slate-600 hover:text-indigo-500 transition-colors" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-medium ${task.completed
              ? 'text-slate-400 dark:text-slate-500 line-through'
              : 'text-slate-800 dark:text-slate-200'
              }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-2.5 mt-2 flex-wrap">
            {/* Priority badge */}
            <motion.span
              whileHover={{ scale: 1.06, y: -0.5 }}
              whileTap={{ scale: 0.95 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5.5px',
                padding: '3px 9px',
                borderRadius: '9999px',
                fontSize: '10px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                lineHeight: 1,
                cursor: 'default',
              }}
              className={{
                low: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40',
                medium: 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40',
                high: 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400 border border-red-200/60 dark:border-red-800/40',
              }[task.priority]}
            >
              <motion.span
                animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  backgroundColor: 'currentColor',
                }}
              />
              {task.priority}
            </motion.span>

            {/* Due date */}
            <span
              className={`flex items-center gap-1 text-xs ${overdue
                ? 'text-red-500 font-medium'
                : 'text-slate-400 dark:text-slate-500'
                }`}
            >
              {overdue && <AlertTriangle size={11} />}
              <Calendar size={11} />
              {format(dueDate, 'MMM d, yyyy')}
            </span>

            {/* Linked block */}
            {linkedBlock && (
              <span className="text-xs text-indigo-500 dark:text-indigo-400">
                🔗 {linkedBlock.title}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => handleEdit(task)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Edit3 size={14} className="text-slate-400 dark:text-slate-500" />
          </button>
          <button
            onClick={() => handleDelete(task.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
          >
            <Trash2 size={14} className="text-red-400" />
          </button>
        </div>
      </motion.div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header toolbar */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px 24px 16px',
          flexShrink: 0,
        }}
      >
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.03em' }}
            className="text-slate-900 dark:text-white">Tasks</h2>
          <p style={{ fontSize: '13px', marginTop: '4px' }} className="text-slate-500 dark:text-slate-400">
            <span style={{ fontWeight: 700 }} className="text-indigo-500">{incompleteTasks.length}</span> remaining
            {' · '}
            <span style={{ fontWeight: 700 }} className="text-emerald-500">{completedTasks.length}</span> completed
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Sort cycle button */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              const cycle: SortBy[] = ['dueDate', 'priority', 'title'];
              const next = cycle[(cycle.indexOf(sortBy) + 1) % cycle.length];
              setSortBy(next);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              border: '1.5px solid rgba(226,232,240,0.8)',
            }}
            className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowUpDown size={13} />
            {sortBy === 'dueDate' ? 'By Date' : sortBy === 'priority' ? 'By Priority' : 'By Title'}
          </motion.button>
          <Button variant="add" size="sm" onClick={() => { setEditTask(null); setModalOpen(true); }}>
            <Plus size={15} /> Add Task
          </Button>
        </div>
      </motion.div>

      {/* Task list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column' }}>
        {tasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No tasks yet"
            description="Add tasks to track your to-do items, set priorities, and link them to your schedule blocks."
            action={
              <Button onClick={() => { setEditTask(null); setModalOpen(true); }}>
                <Plus size={16} /> Add Your First Task
              </Button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
            {/* Incomplete Tasks list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <AnimatePresence>
                {incompleteTasks.map(renderTask)}
              </AnimatePresence>
            </div>

            {/* Completed Tasks list with divider space */}
            {completedTasks.length > 0 && (
              <div style={{ marginTop: '28px', paddingTop: '24px', borderTop: '1.5px solid rgba(226,232,240,0.6)' }}
                   className="dark:border-slate-800/60">
                <button
                  onClick={() => setShowCompleted(!showCompleted)}
                  className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-4 cursor-pointer
                           hover:text-slate-600 dark:hover:text-slate-400 transition-colors"
                >
                  {showCompleted ? 'Hide' : 'Show'} completed ({completedTasks.length})
                </button>
                {showCompleted && (
                  <AnimatePresence>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {completedTasks.map(renderTask)}
                    </div>
                  </AnimatePresence>
                )}
              </div>
            )}
          </div>
        )}
      </div>{/* end task list wrapper */}

      {/* Modal */}
      <TaskForm
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTask(null); }}
        editTask={editTask}
      />
    </div>
  );
}
