import { useMemo } from 'react';
import type { TimeBlock } from '../types';
import { doesRecurOnDay } from '../utils/rruleHelpers';

/**
 * Given all blocks and a day index, returns the blocks that should
 * be rendered on that day — both one-off blocks assigned to that day
 * and recurring blocks whose rrule includes that day.
 */
export function useRecurrence(blocks: TimeBlock[], dayIndex: number): TimeBlock[] {
  return useMemo(() => {
    return blocks.filter((block) => {
      // One-off block: show only on its assigned day
      if (!block.recurrence) {
        return block.day === dayIndex;
      }
      // Recurring block: show if rrule includes this day
      return doesRecurOnDay(block.recurrence, dayIndex);
    });
  }, [blocks, dayIndex]);
}
