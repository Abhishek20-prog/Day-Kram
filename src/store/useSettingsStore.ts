import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserSettings } from '../types';

interface SettingsState extends UserSettings {
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setWeekStartsOn: (day: 0 | 1) => void;
  setDefaultView: (view: 'week' | 'day' | 'analytics') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      weekStartsOn: 1,
      defaultView: 'week',

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),
      setWeekStartsOn: (day) => set({ weekStartsOn: day }),
      setDefaultView: (view) => set({ defaultView: view }),
    }),
    {
      name: 'timetable-settings',
    }
  )
);
