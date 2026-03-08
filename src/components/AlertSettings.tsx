import { useNotifications, AlertRule } from '@/hooks/useNotifications';
import { Bell, BellOff, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AlertSettings() {
  const { rules, updateRule, resetRules } = useNotifications();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" /> Alert Rules
        </h3>
        <button onClick={resetRules} className="text-[10px] font-mono text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      <div className="space-y-3">
        {rules.map(rule => (
          <div key={rule.id} className={cn(
            "rounded-xl border p-4 transition-all",
            rule.enabled ? "border-border bg-card" : "border-border/30 bg-muted/20 opacity-60"
          )}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateRule(rule.id, { enabled: !rule.enabled })}
                  className={cn(
                    "w-10 h-5 rounded-full transition-all relative",
                    rule.enabled ? "bg-primary" : "bg-muted"
                  )}
                >
                  <div className={cn(
                    "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                    rule.enabled ? "left-5" : "left-0.5"
                  )} />
                </button>
                <span className="text-sm font-medium text-foreground">{rule.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-mono text-muted-foreground">
                {rule.severities.map(s => (
                  <span key={s} className={cn(
                    "px-1.5 py-0.5 rounded font-bold",
                    s === 'CRITICAL' && "bg-severity-critical text-severity-critical",
                    s === 'HIGH' && "bg-severity-high text-severity-high",
                    s === 'MEDIUM' && "bg-severity-medium text-severity-medium",
                    s === 'LOW' && "bg-severity-low text-severity-low",
                  )}>{s}</span>
                ))}
              </div>
            </div>

            {rule.enabled && (
              <div className="flex items-center gap-4 pt-2 border-t border-border/50">
                <button
                  onClick={() => updateRule(rule.id, { soundEnabled: !rule.soundEnabled })}
                  className={cn(
                    "flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded-lg border transition-all",
                    rule.soundEnabled
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-muted/30 text-muted-foreground border-border"
                  )}
                >
                  {rule.soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  Sound {rule.soundEnabled ? 'ON' : 'OFF'}
                </button>
                <button
                  onClick={() => updateRule(rule.id, { toastEnabled: !rule.toastEnabled })}
                  className={cn(
                    "flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded-lg border transition-all",
                    rule.toastEnabled
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-muted/30 text-muted-foreground border-border"
                  )}
                >
                  {rule.toastEnabled ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                  Toast {rule.toastEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
