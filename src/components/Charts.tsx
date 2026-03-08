import { useSecurityContext } from '@/contexts/SecurityContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { AttackType } from '@/lib/attackDetection';

const ATTACK_COLORS: Record<string, string> = {
  SQL_INJECTION: '#a78bfa',
  XSS: '#fb923c',
  COMMAND_INJECTION: '#ef4444',
  DIRECTORY_TRAVERSAL: '#eab308',
  SSRF: '#3b82f6',
  FILE_INCLUSION: '#ec4899',
  LDAP_INJECTION: '#14b8a6',
  XML_INJECTION: '#8b5cf6',
  CRLF_INJECTION: '#6366f1',
  OPEN_REDIRECT: '#f97316',
};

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
    pieStroke: theme === 'dark' ? 'hsl(225, 25%, 7%)' : 'hsl(0, 0%, 100%)',
    areaColor: theme === 'dark' ? '#00bcd4' : '#3b82f6',
  };
}

export function AttackDistributionChart() {
  const { stats } = useSecurityContext();
  const ct = useChartTheme();

  const data = Object.entries(stats.attacksByType).map(([type, count]) => ({
    name: type.replace(/_/g, ' '),
    value: count,
    fill: ATTACK_COLORS[type] || '#00bcd4',
  }));

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
        No attack data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={95}
          paddingAngle={3}
          dataKey="value"
          stroke={ct.pieStroke}
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: ct.tooltipBg,
            border: `1px solid ${ct.tooltipBorder}`,
            borderRadius: '10px',
            color: ct.tooltipColor,
            fontFamily: 'Inter, sans-serif',
            fontSize: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SeverityChart() {
  const { stats } = useSecurityContext();
  const ct = useChartTheme();

  const data = Object.entries(stats.attacksBySeverity).map(([severity, count]) => ({
    name: severity,
    count,
    fill: SEVERITY_COLORS[severity] || '#00bcd4',
  }));

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barSize={36}>
        <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} />
        <XAxis
          dataKey="name"
          tick={{ fill: ct.tickColor, fontFamily: 'Inter', fontSize: 11 }}
          axisLine={{ stroke: ct.gridColor }}
        />
        <YAxis
          tick={{ fill: ct.tickColor, fontFamily: 'Inter', fontSize: 11 }}
          axisLine={{ stroke: ct.gridColor }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: ct.tooltipBg,
            border: `1px solid ${ct.tooltipBorder}`,
            borderRadius: '10px',
            color: ct.tooltipColor,
            fontFamily: 'Inter, sans-serif',
            fontSize: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TimelineChart() {
  const { stats } = useSecurityContext();
  const ct = useChartTheme();

  const data = stats.attacksPerHour.map((count, index) => ({
    hour: `${23 - index}h`,
    attacks: count,
  })).reverse();

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="attackGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={ct.areaColor} stopOpacity={0.3} />
            <stop offset="95%" stopColor={ct.areaColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={ct.gridColor} />
        <XAxis
          dataKey="hour"
          tick={{ fill: ct.tickColor, fontFamily: 'Inter', fontSize: 10 }}
          axisLine={{ stroke: ct.gridColor }}
          interval={5}
        />
        <YAxis
          tick={{ fill: ct.tickColor, fontFamily: 'Inter', fontSize: 10 }}
          axisLine={{ stroke: ct.gridColor }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: ct.tooltipBg,
            border: `1px solid ${ct.tooltipBorder}`,
            borderRadius: '10px',
            color: ct.tooltipColor,
            fontFamily: 'Inter, sans-serif',
            fontSize: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
        />
        <Area
          type="monotone"
          dataKey="attacks"
          stroke={ct.areaColor}
          strokeWidth={2}
          fill="url(#attackGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AttackLegend() {
  const { stats } = useSecurityContext();

  if (Object.keys(stats.attacksByType).length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-2">
      {Object.entries(stats.attacksByType).map(([type, count]) => (
        <div key={type} className="flex items-center gap-2 text-xs">
          <div
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: ATTACK_COLORS[type] || '#00bcd4' }}
          />
          <span className="text-muted-foreground truncate text-[11px]">{type.replace(/_/g, ' ')}</span>
          <span className="text-foreground font-medium ml-auto">{count}</span>
        </div>
      ))}
    </div>
  );
}
