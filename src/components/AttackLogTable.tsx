import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Shield, ExternalLink } from 'lucide-react';
import { AttackType, SeverityLevel } from '@/lib/attackDetection';

const attackTypeColors: Record<AttackType, string> = {
  SQL_INJECTION: 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple/40',
  XSS: 'bg-cyber-orange/20 text-cyber-orange border-cyber-orange/40',
  COMMAND_INJECTION: 'bg-cyber-red/20 text-cyber-red border-cyber-red/40',
  DIRECTORY_TRAVERSAL: 'bg-cyber-yellow/20 text-cyber-yellow border-cyber-yellow/40',
  SSRF: 'bg-cyber-blue/20 text-cyber-blue border-cyber-blue/40',
  FILE_INCLUSION: 'bg-pink-500/20 text-pink-400 border-pink-500/40',
  LDAP_INJECTION: 'bg-teal-500/20 text-teal-400 border-teal-500/40',
  XML_INJECTION: 'bg-violet-500/20 text-violet-400 border-violet-500/40',
  CRLF_INJECTION: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40',
  OPEN_REDIRECT: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
};

const severityBadgeColors: Record<SeverityLevel, string> = {
  LOW: 'bg-severity-low text-primary-foreground',
  MEDIUM: 'bg-severity-medium text-primary-foreground',
  HIGH: 'bg-severity-high text-primary-foreground',
  CRITICAL: 'bg-severity-critical text-primary-foreground',
};

export function AttackLogTable({ limit }: { limit?: number }) {
  const { attackLogs } = useSecurityContext();
  const logs = limit ? attackLogs.slice(0, limit) : attackLogs;

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Shield className="w-12 h-12 mb-3 opacity-30" />
        <p className="font-mono text-sm">No attacks detected</p>
        <p className="text-xs mt-1">System is secure</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Time</th>
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Type</th>
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Severity</th>
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Source IP</th>
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Target</th>
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Confidence</th>
            <th className="text-left py-3 px-4 text-xs font-mono text-muted-foreground uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="data-row animate-fade-in">
              <td className="py-3 px-4 text-xs font-mono text-muted-foreground">
                {format(log.timestamp, 'HH:mm:ss')}
              </td>
              <td className="py-3 px-4">
                <span className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono border",
                  attackTypeColors[log.attackType]
                )}>
                  {log.attackType.replace(/_/g, ' ')}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className={cn(
                  "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold",
                  severityBadgeColors[log.severity]
                )}>
                  {log.severity}
                </span>
              </td>
              <td className="py-3 px-4 text-xs font-mono text-foreground">
                {log.sourceIP}
              </td>
              <td className="py-3 px-4 text-xs font-mono text-muted-foreground max-w-[200px] truncate" title={log.targetURL}>
                {log.targetURL}
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        log.confidence >= 90 ? "bg-cyber-red" :
                        log.confidence >= 70 ? "bg-cyber-orange" :
                        "bg-cyber-yellow"
                      )}
                      style={{ width: `${log.confidence}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground">{log.confidence}%</span>
                </div>
              </td>
              <td className="py-3 px-4">
                <span className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono",
                  log.blocked
                    ? "bg-cyber-green/20 text-cyber-green"
                    : "bg-cyber-red/20 text-cyber-red"
                )}>
                  {log.blocked ? '✓ BLOCKED' : '✗ PASSED'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
