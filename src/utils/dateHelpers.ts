import { format, startOfWeek, addDays, parse, differenceInMinutes } from 'date-fns';

/**
 * Get the dates for the current week based on the weekStartsOn setting.
 */
export function getWeekDates(baseDate: Date, weekStartsOn: 0 | 1): Date[] {
  const start = startOfWeek(baseDate, { weekStartsOn });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/**
 * Format a time string "HH:mm" for display.
 */
export function formatTime(time: string): string {
  const date = parse(time, 'HH:mm', new Date());
  return format(date, 'h:mm a');
}

/**
 * Convert "HH:mm" to total minutes from midnight.
 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Convert total minutes to "HH:mm".
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/**
 * Get the duration in minutes between two time strings.
 */
export function getDurationMinutes(startTime: string, endTime: string): number {
  const start = parse(startTime, 'HH:mm', new Date());
  const end = parse(endTime, 'HH:mm', new Date());
  return differenceInMinutes(end, start);
}

/**
 * Get the top offset (px) and height (px) for a block on the grid.
 */
export function getBlockPosition(startTime: string, endTime: string, slotHeight: number) {
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  const top = (startMin / 60) * slotHeight;
  const height = ((endMin - startMin) / 60) * slotHeight;
  return { top, height: Math.max(height, slotHeight / 4) };
}

/**
 * Format a date for display as a short weekday label.
 */
export function formatDayHeader(date: Date): { dayName: string; dayNum: string; isToday: boolean } {
  const today = new Date();
  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
  return {
    dayName: format(date, 'EEE'),
    dayNum: format(date, 'd'),
    isToday,
  };
}

/**
 * Generate time label for an hour row.
 */
export function formatHourLabel(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

/**
 * Snap minutes to nearest 15-minute increment.
 */
export function snapToGrid(minutes: number, gridSize: number = 15): number {
  return Math.round(minutes / gridSize) * gridSize;
}
