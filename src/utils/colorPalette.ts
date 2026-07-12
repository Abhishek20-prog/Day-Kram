/* ── Category color palettes ── */
// Each category has a light-mode and dark-mode palette

export const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string; darkBg: string; darkBorder: string; darkText: string }> = {
  class: {
    bg: '#ede9fe',
    border: '#8b5cf6',
    text: '#5b21b6',
    darkBg: 'rgba(139,92,246,0.18)',
    darkBorder: '#a78bfa',
    darkText: '#c4b5fd',
  },
  work: {
    bg: '#dbeafe',
    border: '#3b82f6',
    text: '#1e40af',
    darkBg: 'rgba(59,130,246,0.18)',
    darkBorder: '#60a5fa',
    darkText: '#93c5fd',
  },
  task: {
    bg: '#d1fae5',
    border: '#10b981',
    text: '#065f46',
    darkBg: 'rgba(16,185,129,0.18)',
    darkBorder: '#34d399',
    darkText: '#6ee7b7',
  },
  break: {
    bg: '#fef3c7',
    border: '#f59e0b',
    text: '#92400e',
    darkBg: 'rgba(245,158,11,0.18)',
    darkBorder: '#fbbf24',
    darkText: '#fcd34d',
  },
};

/* ── User-selectable block colors ── */
export const BLOCK_COLORS = [
  '#8b5cf6', // Violet
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#84cc16', // Lime
  '#f59e0b', // Amber
  '#f97316', // Orange
  '#ef4444', // Red
  '#ec4899', // Pink
  '#6366f1', // Indigo
  '#14b8a6', // Teal
  '#a855f7', // Purple
];

/* ── Priority colors ── */
export const PRIORITY_COLORS = {
  low: { bg: '#d1fae5', text: '#065f46', dot: '#10b981' },
  medium: { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  high: { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
};

/* ── Chart colors ── */
export const CHART_COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#84cc16'];
