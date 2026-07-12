import { useMemo, useState } from 'react';
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragStartEvent } from '@dnd-kit/core';
import { useTimetableStore } from '../../store/useTimetableStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { getWeekDates, formatHourLabel } from '../../utils/dateHelpers';
import { HOURS, TIME_SLOT_HEIGHT } from '../../types';
import type { TimeBlock } from '../../types';
import DayColumn from './DayColumn';

interface TimetableGridProps {
  currentDate: Date;
  visibleDays: number; // 1, 3-4, or 7
  startDayOffset?: number; // For mobile day navigation
  onSlotDoubleClick: (day: number, hour: number) => void;
  onEditBlock: (block: TimeBlock) => void;
}

export default function TimetableGrid({
  currentDate,
  visibleDays,
  startDayOffset = 0,
  onSlotDoubleClick,
  onEditBlock,
}: TimetableGridProps) {
  const blocks = useTimetableStore((s) => s.blocks);
  const deleteBlock = useTimetableStore((s) => s.deleteBlock);
  const weekStartsOn = useSettingsStore((s) => s.weekStartsOn);
  const { onDragEnd } = useDragAndDrop();
  const [_activeBlock, setActiveBlock] = useState<TimeBlock | null>(null);

  const weekDates = useMemo(
    () => getWeekDates(currentDate, weekStartsOn),
    [currentDate, weekStartsOn]
  );

  // Get the visible subset of days
  const visibleDates = useMemo(() => {
    return weekDates.slice(startDayOffset, startDayOffset + visibleDays);
  }, [weekDates, startDayOffset, visibleDays]);

  // Sensors with activation constraints
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 200, tolerance: 5 },
  });
  const sensors = useSensors(pointerSensor, touchSensor);

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.block) {
      setActiveBlock(data.block);
    }
  };

  const handleDragEnd = (event: Parameters<typeof onDragEnd>[0]) => {
    setActiveBlock(null);
    onDragEnd(event);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-1 overflow-auto rounded-xl border border-slate-200/60 dark:border-slate-800/60
                      bg-white dark:bg-slate-900/50">
        {/* Time labels column */}
        <div className="flex-shrink-0 w-16 border-r border-slate-200/50 dark:border-slate-800/50">
          {/* Header spacer */}
          <div className="h-[52px] border-b border-slate-200/50 dark:border-slate-800/50" />
          {/* Hour labels */}
          {HOURS.map((hour) => (
            <div
              key={hour}
              style={{ height: TIME_SLOT_HEIGHT }}
              className="flex items-start justify-end pr-2 pt-0"
            >
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 -mt-1.5">
                {formatHourLabel(hour)}
              </span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        <div className="flex flex-1">
          {visibleDates.map((date, i) => {
            const dayIndex = (weekStartsOn + startDayOffset + i) % 7;
            return (
              <div
                key={dayIndex}
                className={`flex-1 ${i < visibleDates.length - 1 ? 'border-r border-slate-100 dark:border-slate-800/40' : ''}`}
              >
                <DayColumn
                  date={date}
                  dayIndex={dayIndex}
                  blocks={blocks}
                  onSlotDoubleClick={onSlotDoubleClick}
                  onEditBlock={onEditBlock}
                  onDeleteBlock={deleteBlock}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Drag overlay for visual feedback */}
      <DragOverlay dropAnimation={null}>
        {/* Rendered as a ghost; actual visual is via DraggableBlock */}
      </DragOverlay>
    </DndContext>
  );
}
