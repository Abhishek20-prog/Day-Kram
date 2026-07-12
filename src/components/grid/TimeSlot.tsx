import { useDroppable } from '@dnd-kit/core';
import { TIME_SLOT_HEIGHT } from '../../types';

interface TimeSlotProps {
  dayIndex: number;
  hour: number;
  onDoubleClick: (day: number, hour: number) => void;
}

export default function TimeSlot({ dayIndex, hour, onDoubleClick }: TimeSlotProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot-${dayIndex}-${hour}`,
    data: { dayIndex, hour },
  });

  return (
    <div
      ref={setNodeRef}
      onDoubleClick={() => onDoubleClick(dayIndex, hour)}
      style={{ height: TIME_SLOT_HEIGHT }}
      className={`
        border-b border-slate-100 dark:border-slate-800/60 time-slot-hover cursor-pointer
        ${isOver ? 'bg-indigo-50/60 dark:bg-indigo-500/10' : ''}
      `}
    />
  );
}
