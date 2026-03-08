import { Shield, AlertTriangle, ShieldCheck, Activity, Target, TrendingUp } from 'lucide-react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';

const severityConfig = {
  LOW: { color: 'text-severity-low', bg: 'bg-severity-low' },
  MEDIUM: { color: 'text-severity-medium', bg: 'bg-severity-medium' },
  HIGH: { color: 'text-severity-high', bg: 'bg-severity-high' },
  CRITICAL: { color: 'text-severity-critical', bg: 'bg-severity-critical' },
};

export function StatsCards() {
  const { stats } = useSecurityContext();

  const cards = [
    {
      label: 'Total Threats',
      value: stats.totalAttacks,
      icon: AlertTriangle,
      color: 'text-cyber-red',
      bgColor: 'bg-cyber-red/10',
      borderColor: 'border-cyber-red/30',
    },
    {
      label: 'Blocked',
      value: stats.blockedAttacks,
      icon: ShieldCheck,
      color: 'text-cyber-green',
      bgColor: 'bg-cyber-green/10',
      borderColor: 'border-cyber-green/30',
    },
    {
      label: 'Critical',
      value: stats.attacksBySeverity.CRITICAL || 0,
      icon: Target,
      color: 'text-severity-critical',
      bgColor: 'bg-severity-critical',
      borderColor: 'border-cyber-red/30',
    },
    {
      label: 'High Severity',
      value: stats.attacksBySeverity.HIGH || 0,
      icon: Activity,
      color: 'text-severity-high',
      bgColor: 'bg-severity-high',
      borderColor: 'border-cyber-orange/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={cn(
            "stat-card relative overflow-hidden",
            card.borderColor
          )}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{card.label}</p>
              <p className={cn("text-3xl font-bold mt-1 font-mono", card.color)}>{card.value}</p>
            </div>
            <div className={cn("p-2 rounded-lg", card.bgColor)}>
              <card.icon className={cn("w-5 h-5", card.color)} />
            </div>
          </div>
          {/* Decorative line */}
          <div className={cn("absolute bottom-0 left-0 h-0.5 w-full opacity-50", card.bgColor)} />
        </div>
      ))}
    </div>
  );
}
