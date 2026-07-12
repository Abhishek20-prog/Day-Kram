import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from '../shared/Modal';
import Button from '../shared/Button';
import ColorPicker from '../shared/ColorPicker';
import RecurrenceInput from './RecurrenceInput';
import { useTimetableStore } from '../../store/useTimetableStore';
import { CATEGORIES, DAY_NAMES } from '../../types';
import { BLOCK_COLORS } from '../../utils/colorPalette';
import { buildRRule, parseRRule } from '../../utils/rruleHelpers';
import type { TimeBlock } from '../../types';

const blockSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  day: z.number().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
  category: z.enum(['class', 'work', 'task', 'break']),
  color: z.string(),
  notes: z.string().optional(),
}).refine((data) => data.startTime < data.endTime, {
  message: 'End time must be after start time',
  path: ['endTime'],
});

type BlockFormData = z.infer<typeof blockSchema>;

interface AddBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  editBlock?: TimeBlock | null;
  defaultDay?: number;
  defaultHour?: number;
}

// Inline style object so Tailwind scanner doesn't need to detect these
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '12px',
  fontSize: '14px',
  border: '1.5px solid #e2e8f0',
  background: '#f8fafc',
  color: '#0f172a',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  fontFamily: 'inherit',
  lineHeight: 1.5,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.06em',
  color: '#94a3b8',
  marginBottom: '7px',
};

const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column' as const };
const rowStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' };
const errorStyle: React.CSSProperties = { color: '#ef4444', fontSize: '11px', marginTop: '5px' };

export default function AddBlockModal({
  isOpen,
  onClose,
  editBlock,
  defaultDay = 1,
  defaultHour = 9,
}: AddBlockModalProps) {
  const addBlock = useTimetableStore((s) => s.addBlock);
  const updateBlock = useTimetableStore((s) => s.updateBlock);

  const [recurEnabled, setRecurEnabled] = useState(false);
  const [recurDays, setRecurDays] = useState<number[]>([]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<BlockFormData>({
    resolver: zodResolver(blockSchema),
    defaultValues: {
      title: '',
      day: defaultDay,
      startTime: `${defaultHour.toString().padStart(2, '0')}:00`,
      endTime: `${(defaultHour + 1).toString().padStart(2, '0')}:00`,
      category: 'class',
      color: BLOCK_COLORS[0],
      notes: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (editBlock) {
        reset({
          title: editBlock.title,
          day: editBlock.day,
          startTime: editBlock.startTime,
          endTime: editBlock.endTime,
          category: editBlock.category,
          color: editBlock.color,
          notes: editBlock.notes || '',
        });
        if (editBlock.recurrence) {
          setRecurEnabled(true);
          const { days } = parseRRule(editBlock.recurrence);
          setRecurDays(days);
        } else {
          setRecurEnabled(false);
          setRecurDays([]);
        }
      } else {
        reset({
          title: '',
          day: defaultDay,
          startTime: `${defaultHour.toString().padStart(2, '0')}:00`,
          endTime: `${(defaultHour + 1).toString().padStart(2, '0')}:00`,
          category: 'class',
          color: BLOCK_COLORS[0],
          notes: '',
        });
        setRecurEnabled(false);
        setRecurDays([]);
      }
    } else {
      // Clear completely when modal is closed
      reset({
        title: '',
        day: defaultDay,
        startTime: `${defaultHour.toString().padStart(2, '0')}:00`,
        endTime: `${(defaultHour + 1).toString().padStart(2, '0')}:00`,
        category: 'class',
        color: BLOCK_COLORS[0],
        notes: '',
      });
      setRecurEnabled(false);
      setRecurDays([]);
    }
  }, [isOpen, editBlock, defaultDay, defaultHour, reset]);

  const onSubmit = (data: BlockFormData) => {
    const recurrence = recurEnabled && recurDays.length > 0 ? buildRRule(recurDays) : null;
    if (editBlock) {
      updateBlock(editBlock.id, { ...data, recurrence });
      toast.success('Block updated!');
    } else {
      addBlock({ ...data, recurrence });
      toast.success('Block added!');
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editBlock ? 'Edit Block' : 'Add Block'}>
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

        {/* Title */}
        <div style={fieldStyle}>
          <label style={labelStyle}>Title</label>
          <input
            {...register('title')}
            placeholder="e.g. Math 101, Team Standup"
            style={inputStyle}
            className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
          />
          {errors.title && <p style={errorStyle}>{errors.title.message}</p>}
        </div>

        {/* Day + Category */}
        <div style={rowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Day</label>
            <select
              {...register('day', { valueAsNumber: true })}
              style={inputStyle}
              className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 cursor-pointer"
            >
              {DAY_NAMES.map((name, i) => (
                <option key={i} value={i}>{name}</option>
              ))}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Category</label>
            <select
              {...register('category')}
              style={inputStyle}
              className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Start + End time */}
        <div style={rowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Start Time</label>
            <input
              type="time"
              {...register('startTime')}
              style={inputStyle}
              className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
            />
            {errors.startTime && <p style={errorStyle}>{errors.startTime.message}</p>}
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>End Time</label>
            <input
              type="time"
              {...register('endTime')}
              style={inputStyle}
              className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
            />
            {errors.endTime && <p style={errorStyle}>{errors.endTime.message}</p>}
          </div>
        </div>

        {/* Color */}
        <div style={fieldStyle}>
          <label style={labelStyle}>Color</label>
          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <ColorPicker value={field.value} onChange={field.onChange} />
            )}
          />
        </div>

        {/* Recurrence */}
        <div style={fieldStyle}>
          <label style={labelStyle}>Recurrence</label>
          <RecurrenceInput
            selectedDays={recurDays}
            onChange={setRecurDays}
            enabled={recurEnabled}
            onToggle={setRecurEnabled}
          />
        </div>

        {/* Notes */}
        <div style={fieldStyle}>
          <label style={labelStyle}>Notes</label>
          <textarea
            {...register('notes')}
            rows={2}
            placeholder="Optional notes..."
            style={{ ...inputStyle, resize: 'none' }}
            className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '4px' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">{editBlock ? 'Update Block' : 'Add Block'}</Button>
        </div>
      </form>
    </Modal>
  );
}
