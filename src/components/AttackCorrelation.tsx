import { useSecurityContext } from '@/contexts/SecurityContext';
import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ScatterChart, Scatter, ZAxis } from 'recharts';
import { useTheme } from '@/contexts/ThemeContext';

const SEVERITY_COLORS: Record<string, string> = {
  LOW: '#22c55e',
  MEDIUM: '#eab308',
  HIGH: '#f97316',
  CRITICAL: '#ef4444',
};

function useChartTheme() {
  const { theme } = useTheme();
  return {
    gridColor: theme === 'dark' ? 'hsl(225, 18%, 18%)' : 'hsl(220, 15%, 90%)',
    tickColor: theme === 'dark' ? 'hsl(220, 10%, 55%)' : 'hsl(220, 10%, 50%)',
    tooltipBg: theme === 'dark' ? 'hsl(225, 22%, 11%)' : 'hsl(0, 0%, 100%)',
    tooltipBorder: theme === 'dark' ? 'hsl(225, 18%, 22%)' : 'hsl(220, 15%, 88%)',
    tooltipColor: theme === 'dark' ? 'hsl(210, 20%, 95%)' : 'hsl(220, 25%, 10%)',
  };
}

export function AttackVelocityChart() {
  const { attackLogs } = useSecurityContext();
  const ct = useChartTheme();

  const data = useMemo(() => {
    const buckets: Record<string, number> = {};
    const now = Date.now();
    
    for (const log of attackLogs) {
      const minsAgo = Math.floor((now - log.timestamp.getTime()) / (1000 * 60));
      if (minsAgo < 60) {
        const bucket = `${minsAgo}m`;
        buckets[bucket] = (buckets[bucket] || 0) + 1;
      }
    }

    return Array.from({ length: 12 }, (_, i) => {
      const min = i * 5;
      let count = 0;
      for (let m = min; m < min + 5; m++) {
        count += buckets[`${m}m`] || 0;
      }
      return { time: `${min}-${min + 5}m`, attacks: count };
    }).reverse();
  }, [attackLogs]);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barSize={20}>
        <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} />
        <XAxis dataKey="time" tick={{ fill: ct.tickColor, fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: ct.gridColor }} />
        <YAxis tick={{ fill: ct.tickColor, fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: ct.gridColor }} />
        <Tooltip contentStyle={{ backgroundColor: ct.tooltipBg, border: `1px solid ${ct.tooltipBorder}`, borderRadius: 10, color: ct.tooltipColor, fontSize: 12 }} />
        <Bar dataKey="attacks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AttackHeatmap() {
  const { attackLogs } = useSecurityContext();
  const ct = useChartTheme();

  const data = useMemo(() => {
    const grid: Record<string, number> = {};
    for (const log of attackLogs) {
      const hour = log.timestamp.getHours();
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][log.timestamp.getDay()];
      const key = `${day}-${hour}`;
      grid[key] = (grid[key] || 0) + 1;
    }

    const points: Array<{ day: string; hour: number; count: number }> = [];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (const day of days) {
      for (let h = 0; h < 24; h++) {
        points.push({ day, hour: h, count: grid[`${day}-${h}`] || 0 });
      }
    }
    return points;
  }, [attackLogs]);

  if (attackLogs.length === 0) {
    return <p className="text-xs text-muted-foreground text-center py-8">No data for heatmap</p>;
  }

  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="overflow-x-auto">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: 'auto repeat(24, 1fr)', minWidth: 500 }}>
        <div />
        {Array.from({ length: 24 }, (_, h) => (
          <div key={h} className="text-[7px] font-mono text-muted-foreground text-center">{h}</div>
        ))}
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
          <>
            <div key={day} className="text-[8px] font-mono text-muted-foreground pr-1 flex items-center">{day}</div>
            {Array.from({ length: 24 }, (_, h) => {
              const point = data.find(d => d.day === day && d.hour === h);
              const count = point?.count || 0;
              const intensity = count / maxCount;
              return (
                <div
                  key={`${day}-${h}`}
                  className="aspect-square rounded-sm cursor-default"
                  style={{
                    backgroundColor: count === 0
                      ? 'hsl(var(--muted) / 0.3)'
                      : `rgba(239, 68, 68, ${0.15 + intensity * 0.85})`,
                  }}
                  title={`${day} ${h}:00 — ${count} attacks`}
                />
              );
            })}
          </>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 justify-end">
        <span className="text-[8px] font-mono text-muted-foreground">Less</span>
        {[0.1, 0.3, 0.5, 0.7, 1].map(i => (
          <div key={i} className="w-3 h-3 rounded-sm" style={{ backgroundColor: `rgba(239, 68, 68, ${i})` }} />
        ))}
        <span className="text-[8px] font-mono text-muted-foreground">More</span>
      </div>
    </div>
  );
}

export function SeverityTrendChart() {
  const { attackLogs } = useSecurityContext();
  const ct = useChartTheme();

  const data = useMemo(() => {
    // Group by 5-minute windows
    const buckets = new Map<number, Record<string, number>>();
    const now = Date.now();

    for (const log of attackLogs) {
      const bucket = Math.floor((now - log.timestamp.getTime()) / (5 * 60 * 1000));
      if (bucket < 12) {
        if (!buckets.has(bucket)) buckets.set(bucket, {});
        const b = buckets.get(bucket)!;
        b[log.severity] = (b[log.severity] || 0) + 1;
      }
    }

    return Array.from({ length: 12 }, (_, i) => ({
      time: `${(11 - i) * 5}m`,
      CRITICAL: buckets.get(11 - i)?.CRITICAL || 0,
      HIGH: buckets.get(11 - i)?.HIGH || 0,
      MEDIUM: buckets.get(11 - i)?.MEDIUM || 0,
      LOW: buckets.get(11 - i)?.LOW || 0,
    }));
  }, [attackLogs]);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barSize={12}>
        <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} />
        <XAxis dataKey="time" tick={{ fill: ct.tickColor, fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: ct.gridColor }} />
        <YAxis tick={{ fill: ct.tickColor, fontSize: 9, fontFamily: 'JetBrains Mono' }} axisLine={{ stroke: ct.gridColor }} />
        <Tooltip contentStyle={{ backgroundColor: ct.tooltipBg, border: `1px solid ${ct.tooltipBorder}`, borderRadius: 10, color: ct.tooltipColor, fontSize: 12 }} />
        <Bar dataKey="CRITICAL" stackId="a" fill={SEVERITY_COLORS.CRITICAL} />
        <Bar dataKey="HIGH" stackId="a" fill={SEVERITY_COLORS.HIGH} />
        <Bar dataKey="MEDIUM" stackId="a" fill={SEVERITY_COLORS.MEDIUM} />
        <Bar dataKey="LOW" stackId="a" fill={SEVERITY_COLORS.LOW} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
