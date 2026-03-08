import { useSecurityContext } from '@/contexts/SecurityContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { AttackType } from '@/lib/attackDetection';

const ATTACK_COLORS: Record<string, string> = {
  SQL_INJECTION: '#c084fc',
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

export function AttackDistributionChart() {
  const { stats } = useSecurityContext();

  const data = Object.entries(stats.attacksByType).map(([type, count]) => ({
    name: type.replace(/_/g, ' '),
    value: count,
    fill: ATTACK_COLORS[type] || '#00bcd4',
  }));

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground font-mono text-sm">
        No attack data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          stroke="hsl(220, 20%, 6%)"
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(220, 18%, 10%)',
            border: '1px solid hsl(220, 20%, 18%)',
            borderRadius: '8px',
            color: 'hsl(210, 20%, 95%)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function SeverityChart() {
  const { stats } = useSecurityContext();

  const data = Object.entries(stats.attacksBySeverity).map(([severity, count]) => ({
    name: severity,
    count,
    fill: SEVERITY_COLORS[severity] || '#00bcd4',
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barSize={40}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 15%)" />
        <XAxis
          dataKey="name"
          tick={{ fill: 'hsl(220, 10%, 55%)', fontFamily: 'JetBrains Mono', fontSize: 11 }}
          axisLine={{ stroke: 'hsl(220, 20%, 15%)' }}
        />
        <YAxis
          tick={{ fill: 'hsl(220, 10%, 55%)', fontFamily: 'JetBrains Mono', fontSize: 11 }}
          axisLine={{ stroke: 'hsl(220, 20%, 15%)' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(220, 18%, 10%)',
            border: '1px solid hsl(220, 20%, 18%)',
            borderRadius: '8px',
            color: 'hsl(210, 20%, 95%)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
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

  const data = stats.attacksPerHour.map((count, index) => ({
    hour: `${23 - index}h ago`,
    attacks: count,
  })).reverse();

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="attackGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00bcd4" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#00bcd4" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 12%)" />
        <XAxis
          dataKey="hour"
          tick={{ fill: 'hsl(220, 10%, 55%)', fontFamily: 'JetBrains Mono', fontSize: 9 }}
          axisLine={{ stroke: 'hsl(220, 20%, 12%)' }}
          interval={5}
        />
        <YAxis
          tick={{ fill: 'hsl(220, 10%, 55%)', fontFamily: 'JetBrains Mono', fontSize: 9 }}
          axisLine={{ stroke: 'hsl(220, 20%, 12%)' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(220, 18%, 10%)',
            border: '1px solid hsl(220, 20%, 18%)',
            borderRadius: '8px',
            color: 'hsl(210, 20%, 95%)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
          }}
        />
        <Area
          type="monotone"
          dataKey="attacks"
          stroke="#00bcd4"
          strokeWidth={2}
          fill="url(#attackGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AttackLegend() {
  const { stats } = useSecurityContext();

  return (
    <div className="grid grid-cols-2 gap-2">
      {Object.entries(stats.attacksByType).map(([type, count]) => (
        <div key={type} className="flex items-center gap-2 text-xs font-mono">
          <div
            className="w-3 h-3 rounded-sm flex-shrink-0"
            style={{ backgroundColor: ATTACK_COLORS[type] || '#00bcd4' }}
          />
          <span className="text-muted-foreground truncate">{type.replace(/_/g, ' ')}</span>
          <span className="text-foreground ml-auto">{count}</span>
        </div>
      ))}
    </div>
  );
}
