import { DAY_NAMES_SHORT } from '../../types';

interface RecurrenceInputProps {
  selectedDays: number[];
  onChange: (days: number[]) => void;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export default function RecurrenceInput({ selectedDays, onChange, enabled, onToggle }: RecurrenceInputProps) {
  const toggleDay = (day: number) => {
    if (selectedDays.includes(day)) {
      onChange(selectedDays.filter((d) => d !== day));
    } else {
      onChange([...selectedDays, day].sort());
    }
  };

  const selectPreset = (preset: 'weekdays' | 'weekends' | 'daily') => {
    if (preset === 'weekdays') onChange([1, 2, 3, 4, 5]);
    else if (preset === 'weekends') onChange([0, 6]);
    else onChange([0, 1, 2, 3, 4, 5, 6]);
  };

  return (
    <div className="space-y-3">
      {/* Enable toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 dark:border-slate-600
                     text-indigo-500 focus:ring-indigo-500 dark:bg-slate-800"
        />
        <span className="text-sm text-slate-700 dark:text-slate-300">Repeat weekly</span>
      </label>

      {enabled && (
        <>
          {/* Day selector */}
          <div className="flex gap-1.5">
            {DAY_NAMES_SHORT.map((name, i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggleDay(i)}
                className={`
                  w-9 h-9 rounded-lg text-xs font-medium transition-all cursor-pointer
                  ${selectedDays.includes(i)
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}
                `}
              >
                {name.charAt(0)}
              </button>
            ))}
          </div>

          {/* Presets */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => selectPreset('weekdays')}
              className="px-2.5 py-1 text-[10px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 
                         text-slate-500 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                         hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              Weekdays
            </button>
            <button
              type="button"
              onClick={() => selectPreset('weekends')}
              className="px-2.5 py-1 text-[10px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 
                         text-slate-500 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                         hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              Weekends
            </button>
            <button
              type="button"
              onClick={() => selectPreset('daily')}
              className="px-2.5 py-1 text-[10px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 
                         text-slate-500 dark:text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                         hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              Every day
            </button>
          </div>
        </>
      )}
    </div>
  );
}
