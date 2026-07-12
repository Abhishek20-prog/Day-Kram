import { useCallback } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import { useTimetableStore } from '../store/useTimetableStore';
import { snapToGrid, timeToMinutes, minutesToTime } from '../utils/dateHelpers';
import { TIME_SLOT_HEIGHT } from '../types';

/**
 * Hook for drag-and-drop logic. Returns the onDragEnd handler
 * that processes block moves and resizes.
 */
export function useDragAndDrop() {
  const updateBlock = useTimetableStore((s) => s.updateBlock);

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over, delta } = event;
      if (!over && !delta) return;

      const blockId = active.id as string;
      const data = active.data.current;

      if (!data) return;

      if (data.type === 'resize') {
        // Resize: change endTime based on vertical delta
        const block = data.block;
        const deltaMinutes = Math.round((delta.y / TIME_SLOT_HEIGHT) * 60);
        const newEndMin = snapToGrid(timeToMinutes(block.endTime) + deltaMinutes);
        const startMin = timeToMinutes(block.startTime);
        if (newEndMin > startMin + 15 && newEndMin <= 24 * 60) {
          updateBlock(block.id, { endTime: minutesToTime(newEndMin) });
        }
      } else if (data.type === 'move') {
        // Move: change day and/or time based on drop target
        const block = data.block;
        const deltaMinutes = Math.round((delta.y / TIME_SLOT_HEIGHT) * 60);
        const newStartMin = snapToGrid(timeToMinutes(block.startTime) + deltaMinutes);
        const duration = timeToMinutes(block.endTime) - timeToMinutes(block.startTime);
        const newEndMin = newStartMin + duration;

        if (newStartMin >= 0 && newEndMin <= 24 * 60) {
          const updates: Partial<typeof block> = {
            startTime: minutesToTime(newStartMin),
            endTime: minutesToTime(newEndMin),
          };

          // If dropped on a different day column
          if (over?.data.current?.dayIndex !== undefined) {
            updates.day = over.data.current.dayIndex;
          }

          updateBlock(blockId, updates);
        }
      }
    },
    [updateBlock]
  );

  return { onDragEnd };
}
