import { Shield, AlertTriangle, ShieldCheck, Activity, Target, TrendingUp } from 'lucide-react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';

export function StatsCards() {
  const { stats } = useSecurityContext();

  const cards = [
    {
      label: 'Total Threats',
      value: stats.totalAttacks,
      icon: AlertTriangle,
      color: 'text-cyber-red',
      bgColor: 'bg-cyber-red/10',
      borderColor: 'border-cyber-red/20',
      accent: 'from-cyber-red/20 to-transparent',
    },
    {
      label: 'Blocked',
      value: stats.blockedAttacks,
      icon: ShieldCheck,
      color: 'text-cyber-green',
      bgColor: 'bg-cyber-green/10',
      borderColor: 'border-cyber-green/20',
      accent: 'from-cyber-green/20 to-transparent',
    },
    {
      label: 'Critical',
      value: stats.attacksBySeverity.CRITICAL || 0,
      icon: Target,
      color: 'text-severity-critical',
      bgColor: 'bg-severity-critical',
      borderColor: 'border-cyber-red/20',
      accent: 'from-cyber-red/10 to-transparent',
    },
    {
      label: 'High Severity',
      value: stats.attacksBySeverity.HIGH || 0,
      icon: Activity,
      color: 'text-severity-high',
      bgColor: 'bg-severity-high',
      borderColor: 'border-cyber-orange/20',
      accent: 'from-cyber-orange/10 to-transparent',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={cn(
            "stat-card relative overflow-hidden group",
            card.borderColor
          )}
        >
          {/* Background accent gradient */}
          <div className={cn("absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl rounded-full -mr-8 -mt-8 opacity-50 group-hover:opacity-80 transition-opacity", card.accent)} />
          
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
              <p className={cn("text-3xl font-bold mt-2 font-mono tracking-tight", card.color)}>{card.value}</p>
            </div>
            <div className={cn("p-2.5 rounded-xl", card.bgColor)}>
              <card.icon className={cn("w-5 h-5", card.color)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
