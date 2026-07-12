import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { TimeBlock } from '../types';

interface TimetableState {
  blocks: TimeBlock[];
  addBlock: (block: Omit<TimeBlock, 'id'>) => void;
  updateBlock: (id: string, updates: Partial<TimeBlock>) => void;
  deleteBlock: (id: string) => void;
  getBlockById: (id: string) => TimeBlock | undefined;
}

export const useTimetableStore = create<TimetableState>()(
  persist(
    (set, get) => ({
      blocks: [],

      addBlock: (block) =>
        set((state) => ({
          blocks: [...state.blocks, { ...block, id: uuidv4() }],
        })),

      updateBlock: (id, updates) =>
        set((state) => ({
          blocks: state.blocks.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),

      deleteBlock: (id) =>
        set((state) => ({
          blocks: state.blocks.filter((b) => b.id !== id),
        })),

      getBlockById: (id) => get().blocks.find((b) => b.id === id),
    }),
    {
      name: 'timetable-blocks',
    }
  )
);
