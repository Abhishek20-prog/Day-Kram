import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useTimetableStore } from '../../store/useTimetableStore';
import { getDurationMinutes } from '../../utils/dateHelpers';
import { CHART_COLORS } from '../../utils/colorPalette';
import { useSettingsStore } from '../../store/useSettingsStore';

export default function TimeSpentChart() {
  const blocks = useTimetableStore((s) => s.blocks);
  const theme = useSettingsStore((s) => s.theme);
  const isDark = theme === 'dark';

  const data = useMemo(() => {
    // Group by title, sum up durations
    const map = new Map<string, number>();
    blocks.forEach((block) => {
      const mins = getDurationMinutes(block.startTime, block.endTime);
      // If recurring, multiply by assumed occurrences (we'll count once per block definition)
      const current = map.get(block.title) || 0;
      map.set(block.title, current + mins);
    });

    return Array.from(map.entries())
      .map(([name, minutes]) => ({
        name,
        hours: Math.round((minutes / 60) * 10) / 10,
        minutes,
      }))
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 10);
  }, [blocks]);

  if (data.length === 0) return null;

  return (

    <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 p-6 md:p-7 shadow-sm h-100 ">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-5 flex justify-center items-center ">
        Time Spent by Activity


      </h3>


      <div className="h-80 flex ">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? '#1e293b' : '#f1f5f9'}
            />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' }}
              axisLine={false}
              tickLine={false}
              unit="h"
            />
            <YAxis
              type="category"
              dataKey="name"
              width={100}
              tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' }}
              axisLine={false}
              tickLine={false}
            />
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
            <Legend />
            <Bar
              dataKey="hours"
              name="Hours"
              fill={CHART_COLORS[0]}
              radius={[0, 6, 6, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
