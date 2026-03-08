import { useState } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Shield, ShieldAlert } from 'lucide-react';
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
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <div className={cn(
          "w-2 h-2 rounded-full",
          isMonitoring ? "bg-cyber-green animate-pulse" : "bg-muted-foreground"
        )} />
        <span className="text-sm font-semibold text-foreground">
          Live Threat Feed
        </span>
      </div>

      {recentLogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Shield className="w-8 h-8 opacity-20 mb-2" />
          <p className="text-xs">No threats detected</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[380px] overflow-y-auto">
          {recentLogs.map((log, i) => (
            <div
              key={log.id}
              className={cn(
                "rounded-xl bg-muted/30 border border-border/50",
                "transition-all hover:bg-muted/50",
                i === 0 && "animate-fade-in border-primary/20"
              )}
            >
              <button
                onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                className="w-full flex items-start gap-3 p-3 text-left"
              >
                <span className="text-base flex-shrink-0 mt-0.5">{attackTypeIcons[log.attackType] || '⚠️'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      {log.attackType.replace(/_/g, ' ')}
                    </span>
                    <span className={cn(
                      "text-[9px] font-bold px-1.5 py-0.5 rounded-md",
                      log.severity === 'CRITICAL' && "bg-severity-critical text-severity-critical",
                      log.severity === 'HIGH' && "bg-severity-high text-severity-high",
                      log.severity === 'MEDIUM' && "bg-severity-medium text-severity-medium",
                      log.severity === 'LOW' && "bg-severity-low text-severity-low",
                    )}>
                      {log.severity}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-muted-foreground mt-0.5 truncate">
                    {log.sourceIP} → {log.targetURL}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                    {format(log.timestamp, 'HH:mm:ss')} • ⚠ Detected
                  </p>
                </div>
              </button>

              {expandedId === log.id && (
                <div className="px-3 pb-3 animate-fade-in">
                  <div className="p-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10">
                    <div className="flex items-center gap-1.5 mb-1">
                      <ShieldAlert className="w-3 h-3 text-amber-400" />
                      <span className="text-[9px] font-mono font-bold text-amber-400 uppercase tracking-wider">Prevention</span>
                    </div>
                    <p className="text-[11px] text-amber-200/80 leading-relaxed">{log.recommendation}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
