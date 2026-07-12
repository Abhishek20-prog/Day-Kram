import { useDraggable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { GripVertical, Trash2, Edit3 } from 'lucide-react';
import type { TimeBlock } from '../../types';
import { TIME_SLOT_HEIGHT } from '../../types';
import { getBlockPosition, formatTime } from '../../utils/dateHelpers';
import { CATEGORY_COLORS } from '../../utils/colorPalette';
import { rruleToLabel } from '../../utils/rruleHelpers';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useState } from 'react';

interface DraggableBlockProps {
  block: TimeBlock;
  onEdit: (block: TimeBlock) => void;
  onDelete: (id: string) => void;
}

export default function DraggableBlock({ block, onEdit, onDelete }: DraggableBlockProps) {
  const theme = useSettingsStore((s) => s.theme);
  const isDark = theme === 'dark';
  const [showActions, setShowActions] = useState(false);

  const { top, height } = getBlockPosition(block.startTime, block.endTime, TIME_SLOT_HEIGHT);
  const colors = CATEGORY_COLORS[block.category] || CATEGORY_COLORS.task;

  // Main drag handle
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: block.id,
    data: { type: 'move', block },
  });

  // Resize handle
  const {
    attributes: resizeAttrs,
    listeners: resizeListeners,
    setNodeRef: resizeRef,
  } = useDraggable({
    id: `resize-${block.id}`,
    data: { type: 'resize', block },
  });

  const style: React.CSSProperties = {
    position: 'absolute',
    top,
    left: 4,
    right: 4,
    height: Math.max(height, 30),
    backgroundColor: isDark ? colors.darkBg : colors.bg,
    borderLeft: `3px solid ${block.color || (isDark ? colors.darkBorder : colors.border)}`,
    zIndex: isDragging ? 50 : 10,
    opacity: isDragging ? 0.7 : 1,
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
  };

  const isCompact = height < 50;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: isDragging ? 0.7 : 1, scale: 1 }}
      className="rounded-lg overflow-hidden group select-none"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onTouchStart={() => setShowActions(true)}
    >
      {/* Drag handle area */}
      <div
        {...listeners}
        {...attributes}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
      />

      {/* Content */}
      <div className="relative px-2 py-1 h-full flex flex-col justify-between pointer-events-none">
        <div className="flex items-start gap-1">
          <GripVertical size={12} className="text-slate-400 dark:text-slate-500 flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="min-w-0 flex-1">
            <p
              className="text-xs font-semibold truncate"
              style={{ color: isDark ? colors.darkText : colors.text }}
            >
              {block.title}
            </p>
            {!isCompact && (
              <p
                className="text-[10px] mt-0.5 opacity-75"
                style={{ color: isDark ? colors.darkText : colors.text }}
              >
                {formatTime(block.startTime)} – {formatTime(block.endTime)}
              </p>
            )}
            {!isCompact && block.recurrence && (
              <p
                className="text-[9px] mt-0.5 opacity-60"
                style={{ color: isDark ? colors.darkText : colors.text }}
              >
                🔁 {rruleToLabel(block.recurrence)}
              </p>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {showActions && (
          <div className="absolute top-1 right-1 flex gap-0.5 pointer-events-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(block);
              }}
              className="p-1 rounded bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Edit3 size={10} className="text-slate-600 dark:text-slate-300" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(block.id);
              }}
              className="p-1 rounded bg-white/80 dark:bg-slate-800/80 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors cursor-pointer"
            >
              <Trash2 size={10} className="text-red-500" />
            </button>
          </div>
        )}
      </div>

      {/* Resize handle at the bottom */}
      <div
        ref={resizeRef}
        {...resizeListeners}
        {...resizeAttrs}
        className="absolute bottom-0 left-0 right-0 h-2 cursor-s-resize pointer-events-auto
                   hover:bg-indigo-500/20 transition-colors"
      />
    </motion.div>
  );
}
