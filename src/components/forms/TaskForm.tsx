import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Modal from '../shared/Modal';
import Button from '../shared/Button';
import { useTaskStore } from '../../store/useTaskStore';
import { useTimetableStore } from '../../store/useTimetableStore';
import type { Task } from '../../types';
import { useEffect } from 'react';
import React from 'react';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  dueDate: z.string().min(1, 'Due date is required'),
  priority: z.enum(['low', 'medium', 'high']),
  linkedBlockId: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  editTask?: Task | null;
}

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

export default function TaskForm({ isOpen, onClose, editTask }: TaskFormProps) {
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const blocks = useTimetableStore((s) => s.blocks);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      dueDate: new Date().toISOString().split('T')[0],
      priority: 'medium',
      linkedBlockId: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (editTask) {
        reset({
          title: editTask.title,
          dueDate: editTask.dueDate,
          priority: editTask.priority,
          linkedBlockId: editTask.linkedBlockId || '',
        });
      } else {
        reset({
          title: '',
          dueDate: new Date().toISOString().split('T')[0],
          priority: 'medium',
          linkedBlockId: '',
        });
      }
    } else {
      // Clear completely when modal is closed
      reset({
        title: '',
        dueDate: new Date().toISOString().split('T')[0],
        priority: 'medium',
        linkedBlockId: '',
      });
    }
  }, [isOpen, editTask, reset]);

  const onSubmit = (data: TaskFormData) => {
    if (editTask) {
      updateTask(editTask.id, {
        ...data,
        linkedBlockId: data.linkedBlockId || undefined,
      });
      toast.success('Task updated!');
    } else {
      addTask({
        ...data,
        completed: false,
        linkedBlockId: data.linkedBlockId || undefined,
      });
      toast.success('Task added!');
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editTask ? 'Edit Task' : 'New Task'}>
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

        {/* Title */}
        <div style={fieldStyle}>
          <label style={labelStyle}>Title</label>
          <input
            {...register('title')}
            placeholder="e.g. Submit assignment, Review PR"
            style={inputStyle}
            className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
          />
          {errors.title && <p style={errorStyle}>{errors.title.message}</p>}
        </div>

        {/* Due Date + Priority */}
        <div style={rowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Due Date</label>
            <input
              type="date"
              {...register('dueDate')}
              style={inputStyle}
              className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100"
            />
            {errors.dueDate && <p style={errorStyle}>{errors.dueDate.message}</p>}
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Priority</label>
            <select
              {...register('priority')}
              style={inputStyle}
              className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 cursor-pointer"
            >
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>
        </div>

        {/* Link to block */}
        <div style={fieldStyle}>
          <label style={labelStyle}>Link to Schedule Block <span style={{ opacity: 0.5, fontWeight: 400, textTransform: 'none' }}>(optional)</span></label>
          <select
            {...register('linkedBlockId')}
            style={inputStyle}
            className="dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 cursor-pointer"
          >
            <option value="">— None —</option>
            {blocks.map((block) => (
              <option key={block.id} value={block.id}>
                {block.title} ({block.startTime}–{block.endTime})
              </option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '4px' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">{editTask ? 'Update Task' : 'Add Task'}</Button>
        </div>
      </form>
    </Modal>
  );
}
