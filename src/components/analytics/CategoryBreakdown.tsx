import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { useTimetableStore } from '../../store/useTimetableStore';
import { getDurationMinutes } from '../../utils/dateHelpers';
import { CHART_COLORS } from '../../utils/colorPalette';
import { useSettingsStore } from '../../store/useSettingsStore';

export default function CategoryBreakdown() {
  const blocks = useTimetableStore((s) => s.blocks);
  const theme = useSettingsStore((s) => s.theme);
  const isDark = theme === 'dark';

  const data = useMemo(() => {
    const map = new Map<string, number>();
    blocks.forEach((block) => {
      const mins = getDurationMinutes(block.startTime, block.endTime);
      const current = map.get(block.category) || 0;
      map.set(block.category, current + mins);
    });

    return Array.from(map.entries()).map(([name, minutes]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: Math.round((minutes / 60) * 10) / 10,
      minutes,
    }));
  }, [blocks]);

  if (data.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-6 md:p-7 shadow-sm ">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-5 flex justify-center items-center">
        Category Breakdown
      </h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#1e293b' : '#fff',
                border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
                borderRadius: 12,
                fontSize: 12,
              }}
              formatter={(value): [string, string] => [
                `${Number(value ?? 0)} hrs`,
                'Time',
              ]}
            />
            <Legend
              verticalAlign="bottom"
              formatter={(value) => (
                <span className="text-xs text-slate-600 dark:text-slate-400">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
