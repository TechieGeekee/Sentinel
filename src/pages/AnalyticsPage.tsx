import { Sidebar } from '@/components/Sidebar';
import { ThreatMap } from '@/components/ThreatMap';
import { RiskGauge } from '@/components/RiskGauge';
import { MitreMapping } from '@/components/MitreMapping';
import { AttackVelocityChart, AttackHeatmap, SeverityTrendChart } from '@/components/AttackCorrelation';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { BarChart3, Globe, Gauge, Shield, Clock, Flame } from 'lucide-react';

const AnalyticsPage = () => {
  const { stats } = useSecurityContext();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" /> Advanced Analytics
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Deep-dive threat analysis, geo-mapping, heatmaps & MITRE ATT&CK coverage</p>
        </div>

        {/* Top Row: Risk Gauge + Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="stat-card flex flex-col items-center justify-center">
            <RiskGauge />
          </div>
          <div className="stat-card">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-cyber-orange" /> Attack Velocity
            </h3>
            <p className="text-[10px] text-muted-foreground mb-2">Attacks per 5-min window (last hour)</p>
            <AttackVelocityChart />
          </div>
          <div className="lg:col-span-2 stat-card">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary" /> Severity Trend
            </h3>
            <p className="text-[10px] text-muted-foreground mb-2">Severity distribution over time</p>
            <SeverityTrendChart />
          </div>
        </div>

        {/* Threat Map */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" /> Threat Origin Map
          </h3>
          <ThreatMap />
        </div>

        {/* Heatmap */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Flame className="w-4 h-4 text-cyber-orange" /> Attack Heatmap
          </h3>
          <p className="text-[10px] text-muted-foreground mb-3">Attack frequency by day of week and hour</p>
          <AttackHeatmap />
        </div>

        {/* MITRE ATT&CK */}
        <div className="stat-card">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyber-red" /> MITRE ATT&CK Mapping
          </h3>
          <MitreMapping />
        </div>
      </main>
    </div>
  );
};

export default AnalyticsPage;
