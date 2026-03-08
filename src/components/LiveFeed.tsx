import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { AlertTriangle, Shield } from 'lucide-react';
import { AttackType } from '@/lib/attackDetection';

const attackTypeIcons: Record<AttackType, string> = {
  SQL_INJECTION: '💉',
  XSS: '🔗',
  COMMAND_INJECTION: '⌨️',
  DIRECTORY_TRAVERSAL: '📁',
  SSRF: '🌐',
  FILE_INCLUSION: '📄',
  LDAP_INJECTION: '🔍',
  XML_INJECTION: '📋',
  CRLF_INJECTION: '↵',
  OPEN_REDIRECT: '↪️',
};

export function LiveFeed() {
  const { attackLogs, isMonitoring } = useSecurityContext();
  const recentLogs = attackLogs.slice(0, 8);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <div className={cn(
          "w-2 h-2 rounded-full",
          isMonitoring ? "bg-cyber-green animate-pulse" : "bg-muted-foreground"
        )} />
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
          Live Threat Feed
        </span>
      </div>

      {recentLogs.length === 0 ? (
        <div className="flex items-center justify-center py-8 text-muted-foreground">
          <Shield className="w-8 h-8 opacity-30" />
        </div>
      ) : (
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {recentLogs.map((log, i) => (
            <div
              key={log.id}
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg bg-muted/20 border border-border/30",
                "transition-all hover:border-border/60",
                i === 0 && "animate-slide-in-right border-primary/30"
              )}
            >
              <span className="text-lg flex-shrink-0 mt-0.5">{attackTypeIcons[log.attackType] || '⚠️'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-foreground">
                    {log.attackType.replace(/_/g, ' ')}
                  </span>
                  <span className={cn(
                    "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded",
                    log.severity === 'CRITICAL' && "bg-severity-critical text-primary-foreground",
                    log.severity === 'HIGH' && "bg-severity-high text-primary-foreground",
                    log.severity === 'MEDIUM' && "bg-severity-medium text-primary-foreground",
                    log.severity === 'LOW' && "bg-severity-low text-primary-foreground",
                  )}>
                    {log.severity}
                  </span>
                </div>
                <p className="text-[10px] font-mono text-muted-foreground mt-0.5 truncate">
                  {log.sourceIP} → {log.targetURL}
                </p>
                <p className="text-[10px] font-mono text-muted-foreground/60 mt-0.5">
                  {format(log.timestamp, 'HH:mm:ss')} • {log.blocked ? '✓ Blocked' : '✗ Passed'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
