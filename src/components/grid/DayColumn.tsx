import type { TimeBlock } from '../../types';
import { HOURS } from '../../types';
import { useRecurrence } from '../../hooks/useRecurrence';
import TimeSlot from './TimeSlot';
import DraggableBlock from './DraggableBlock';
import { formatDayHeader } from '../../utils/dateHelpers';

interface DayColumnProps {
  date: Date;
  dayIndex: number;
  blocks: TimeBlock[];
  onSlotDoubleClick: (day: number, hour: number) => void;
  onEditBlock: (block: TimeBlock) => void;
  onDeleteBlock: (id: string) => void;
}

export default function DayColumn({
  date,
  dayIndex,
  blocks,
  onSlotDoubleClick,
  onEditBlock,
  onDeleteBlock,
}: DayColumnProps) {
  const dayBlocks = useRecurrence(blocks, dayIndex);
  const { dayName, dayNum, isToday } = formatDayHeader(date);

  return (
    <div className="flex flex-col flex-1 min-w-[120px]">
      {/* Day header */}
      <div
        className={`
          sticky top-0 z-20 flex flex-col items-center py-2.5 border-b
          bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm
          ${isToday
            ? 'border-b-2 border-indigo-500'
            : 'border-slate-200/50 dark:border-slate-800/50'}
        `}
      >
        <span className={`text-xs font-medium ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}>
          {dayName}
        </span>
        <span
          className={`
            text-sm font-bold mt-0.5
            ${isToday
              ? 'w-7 h-7 rounded-full bg-indigo-500 text-white flex items-center justify-center'
              : 'text-slate-800 dark:text-slate-200'}
          `}
        >
          {dayNum}
        </span>
      </div>

      {/* Time slots grid */}
      <div className="relative flex-1">
        {/* Slot backgrounds */}
        {HOURS.map((hour) => (
          <TimeSlot
            key={hour}
            dayIndex={dayIndex}
            hour={hour}
            onDoubleClick={onSlotDoubleClick}
          />
        ))}

        {/* Blocks overlay */}
        {dayBlocks.map((block) => (
          <DraggableBlock
            key={block.id}
            block={block}
            onEdit={onEditBlock}
            onDelete={onDeleteBlock}
          />
        ))}
      </div>
    </div>
  );
}
