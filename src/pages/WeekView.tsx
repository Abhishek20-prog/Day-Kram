import { useState, useMemo } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { addWeeks, format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { useIsDesktop, useIsTablet, useIsMobile } from '../hooks/useMediaQuery';
import TimetableGrid from '../components/grid/TimetableGrid';
import AddBlockModal from '../components/forms/AddBlockModal';
import EmptyState from '../components/shared/EmptyState';
import Button from '../components/shared/Button';
import { useTimetableStore } from '../store/useTimetableStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { getWeekDates } from '../utils/dateHelpers';
import { Calendar } from 'lucide-react';
import type { TimeBlock } from '../types';
import { DAY_NAMES_SHORT } from '../types';

export default function WeekView() {
  const isDesktop = useIsDesktop();
  const isTablet = useIsTablet();
  const isMobile = useIsMobile();
  const blocks = useTimetableStore((s) => s.blocks);
  const weekStartsOn = useSettingsStore((s) => s.weekStartsOn);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [mobileDayIndex, setMobileDayIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editBlock, setEditBlock] = useState<TimeBlock | null>(null);
  const [defaultDay, setDefaultDay] = useState(1);
  const [defaultHour, setDefaultHour] = useState(9);

  const weekDates = useMemo(
    () => getWeekDates(currentDate, weekStartsOn),
    [currentDate, weekStartsOn]
  );

  const visibleDays = isDesktop ? 7 : isTablet ? 4 : 1;

  const navigateWeek = (direction: number) => {
    setCurrentDate((prev) => addWeeks(prev, direction));
  };

  const handleSlotDoubleClick = (day: number, hour: number) => {
    setDefaultDay(day);
    setDefaultHour(hour);
    setEditBlock(null);
    setModalOpen(true);
  };

  const handleEditBlock = (block: TimeBlock) => {
    setEditBlock(block);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditBlock(null);
    setDefaultDay(1);
    setDefaultHour(9);
    setModalOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px 12px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <motion.button
            whileHover={{ scale: 1.12, color: '#6366f1' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigateWeek(-1)}
            style={{ padding: '8px', borderRadius: '10px', cursor: 'pointer' }}
            className="text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
          >
            <ChevronLeft size={18} />
          </motion.button>

          <motion.h2
            layout
            style={{ fontSize: '14px', fontWeight: 700, minWidth: '168px', textAlign: 'center', letterSpacing: '-0.02em' }}
            className="text-slate-700 dark:text-slate-200"
          >
            {format(weekDates[0], 'MMM d')} – {format(weekDates[6], 'MMM d, yyyy')}
          </motion.h2>

          <motion.button
            whileHover={{ scale: 1.12, color: '#6366f1' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigateWeek(1)}
            style={{ padding: '8px', borderRadius: '10px', cursor: 'pointer' }}
            className="text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors"
          >
            <ChevronRight size={18} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentDate(new Date())}
            style={{
              padding: '6px 14px',
              borderRadius: '10px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              marginLeft: '4px',
              border: '1.5px solid rgba(99,102,241,0.25)',
            }}
            className="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
          >
            Today
          </motion.button>
        </div>

        <Button variant="add" size="sm" onClick={handleAddNew}>
          <Plus size={15} />
          <span className="hidden sm:inline">Add Block</span>
        </Button>
      </motion.div>

      {/* Mobile day tabs */}
      {isMobile && (
        <div className="flex items-center gap-1 px-3 pb-2 overflow-x-auto flex-shrink-0">
          {weekDates.map((date, i) => {
            const dayIdx = (weekStartsOn + i) % 7;
            const isActive = mobileDayIndex === i;
            const isToday =
              date.getDate() === new Date().getDate() &&
              date.getMonth() === new Date().getMonth() &&
              date.getFullYear() === new Date().getFullYear();
            return (
              <button
                key={i}
                onClick={() => setMobileDayIndex(i)}
                className={`
                  flex flex-col items-center px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer min-w-[48px]
                  ${isActive
                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                    : isToday
                      ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}
                `}
              >
                <span className="text-[10px]">{DAY_NAMES_SHORT[dayIdx]}</span>
                <span className="text-sm font-bold">{format(date, 'd')}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 flex flex-col overflow-hidden px-2 sm:px-4 pb-2 md:pb-4">
        {blocks.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No blocks yet"
            description="Double-click on any time slot to create your first schedule block, or click the Add Block button above."
            action={
              <Button onClick={handleAddNew}>
                <Plus size={16} />
                Add Your First Block
              </Button>
            }
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={isMobile ? mobileDayIndex : 'grid'}
              initial={{ opacity: 0, x: isMobile ? 20 : 0 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isMobile ? -20 : 0 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <TimetableGrid
                currentDate={currentDate}
                visibleDays={visibleDays}
                startDayOffset={isMobile ? mobileDayIndex : 0}
                onSlotDoubleClick={handleSlotDoubleClick}
                onEditBlock={handleEditBlock}
              />
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Modal */}
      <AddBlockModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditBlock(null);
        }}
        editBlock={editBlock}
        defaultDay={defaultDay}
        defaultHour={defaultHour}
      />
    </div>
  );
}
