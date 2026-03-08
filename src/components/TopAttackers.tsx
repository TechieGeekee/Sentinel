import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';

export function TopAttackers() {
  const { stats } = useSecurityContext();

  return (
    <div className="space-y-3">
      <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Top Source IPs</h4>
      {stats.topSourceIPs.length === 0 ? (
        <p className="text-xs text-muted-foreground font-mono">No data</p>
      ) : (
        <div className="space-y-2">
          {stats.topSourceIPs.map((item, index) => {
            const maxCount = stats.topSourceIPs[0]?.count || 1;
            const pct = (item.count / maxCount) * 100;
            return (
              <div key={item.ip} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-foreground">{item.ip}</span>
                  <span className="text-muted-foreground">{item.count} attacks</span>
                </div>
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      index === 0 ? "bg-cyber-red" :
                      index === 1 ? "bg-cyber-orange" :
                      "bg-cyber-yellow"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
