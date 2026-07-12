import { RRule } from 'rrule';
import { DAY_NAMES_SHORT } from '../types';

/**
 * RRule day constants mapping (Monday=0 through Sunday=6 in our UI, 
 * but RRule uses MO=0...SU=6).
 */
const RRULE_DAYS = [RRule.SU, RRule.MO, RRule.TU, RRule.WE, RRule.TH, RRule.FR, RRule.SA];

/**
 * Build an RRULE string from selected day indices (0=Sun, 1=Mon, ..., 6=Sat)
 * and an optional end date.
 */
export function buildRRule(dayIndices: number[], until?: Date): string {
  const byDay = dayIndices.map((d) => RRULE_DAYS[d]);
  const rule = new RRule({
    freq: RRule.WEEKLY,
    byweekday: byDay,
    until: until || null,
  });
  return rule.toString();
}

/**
 * Parse an RRULE string and return the selected day indices and end date.
 */
export function parseRRule(rruleStr: string): { days: number[]; until?: Date } {
  try {
    const rule = RRule.fromString(rruleStr);
    const days = (rule.options.byweekday || []).map((d) => {
      // RRule weekday numbers: MO=0, TU=1, ..., SU=6
      // Our day indices: SU=0, MO=1, ..., SA=6
      return d === 6 ? 0 : (d as number) + 1;
    });
    return { days, until: rule.options.until || undefined };
  } catch {
    return { days: [] };
  }
}

/**
 * Check if a block with the given rrule should appear on a specific day index (0–6).
 */
export function doesRecurOnDay(rruleStr: string | null | undefined, dayIndex: number): boolean {
  if (!rruleStr) return false;
  const { days } = parseRRule(rruleStr);
  return days.includes(dayIndex);
}

/**
 * Get human-readable label from rrule.
 */
export function rruleToLabel(rruleStr: string | null | undefined): string {
  if (!rruleStr) return 'One-time';
  const { days } = parseRRule(rruleStr);
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && !days.includes(0) && !days.includes(6)) return 'Weekdays';
  if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends';
  return days.map((d) => DAY_NAMES_SHORT[d]).join(', ');
}
