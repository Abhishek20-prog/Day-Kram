/* ── Core Data Models ── */

export interface TimeBlock {
  id: string;
  title: string;
  day: number;               // 0–6, Sunday–Saturday
  startTime: string;         // "HH:mm"
  endTime: string;           // "HH:mm"
  category: 'class' | 'work' | 'task' | 'break';
  color: string;
  recurrence?: string | null; // rrule string; null/undefined = one-off block
  notes?: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  linkedBlockId?: string;
}

export interface UserSettings {
  weekStartsOn: 0 | 1;       // 0 = Sunday, 1 = Monday
  theme: 'light' | 'dark';
  defaultView: 'week' | 'day' | 'analytics';
}

/* ── Category metadata ── */
export const CATEGORIES: { value: TimeBlock['category']; label: string; icon: string }[] = [
  { value: 'class', label: 'Class', icon: 'GraduationCap' },
  { value: 'work', label: 'Work', icon: 'Briefcase' },
  { value: 'task', label: 'Task', icon: 'CheckSquare' },
  { value: 'break', label: 'Break', icon: 'Coffee' },
];

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/* ── Time helpers ── */
export const HOURS = Array.from({ length: 24 }, (_, i) => i);
export const TIME_SLOT_HEIGHT = 60; // px per hour
