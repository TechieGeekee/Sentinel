import { useSecurityContext } from '@/contexts/SecurityContext';
import { MITRE_MAPPING, MITRE_TACTICS } from '@/lib/mitreMapping';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ExternalLink } from 'lucide-react';

export function MitreMapping() {
  const { stats } = useSecurityContext();

  const activeTechniques = useMemo(() => {
    const techniques: Array<{ technique: typeof MITRE_MAPPING[keyof typeof MITRE_MAPPING]; count: number; attackType: string }> = [];
    for (const [type, count] of Object.entries(stats.attacksByType)) {
      const technique = MITRE_MAPPING[type as keyof typeof MITRE_MAPPING];
      if (technique && count > 0) {
        techniques.push({ technique, count, attackType: type });
      }
    }
    return techniques;
  }, [stats.attacksByType]);

  const tacticCoverage = useMemo(() => {
    const covered = new Set(activeTechniques.map(t => t.technique.tactic));
    return MITRE_TACTICS.map(t => ({ name: t, active: covered.has(t) }));
  }, [activeTechniques]);

  return (
    <div className="space-y-6">
      {/* Tactic Coverage Bar */}
      <div>
        <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">MITRE ATT&CK Tactic Coverage</h4>
        <div className="flex gap-1">
          {tacticCoverage.map(t => (
            <div
              key={t.name}
              className={cn(
                "flex-1 h-8 rounded flex items-center justify-center text-[7px] font-mono font-bold transition-all cursor-default",
                t.active
                  ? "bg-cyber-red/30 text-cyber-red border border-cyber-red/50"
                  : "bg-muted/30 text-muted-foreground/40 border border-border/30"
              )}
              title={t.name}
            >
              {t.name.split(' ')[0]}
            </div>
          ))}
        </div>
      </div>

      {/* Technique Cards */}
      {activeTechniques.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-6">No techniques mapped — perform attacks to see MITRE mappings</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeTechniques.map(({ technique, count, attackType }) => (
            <div key={technique.id} className="bg-muted/30 rounded-xl border border-border/50 p-4 hover:border-primary/30 transition-all">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="text-[10px] font-mono text-primary font-bold">{technique.id}</span>
                  <h5 className="text-sm font-semibold text-foreground">{technique.name}</h5>
                </div>
                <span className="text-xs font-mono font-bold text-cyber-red bg-cyber-red/15 px-2 py-0.5 rounded">{count}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mb-2">{technique.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded">{technique.tactic}</span>
                <a
                  href={technique.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] font-mono text-primary hover:underline flex items-center gap-1"
                >
                  MITRE <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
