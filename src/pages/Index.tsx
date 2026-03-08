import { Sidebar } from '@/components/Sidebar';
import { StatsCards } from '@/components/StatsCards';
import { AttackDistributionChart, SeverityChart, TimelineChart, AttackLegend } from '@/components/Charts';
import { AttackLogTable } from '@/components/AttackLogTable';
import { LiveFeed } from '@/components/LiveFeed';
import { TopAttackers } from '@/components/TopAttackers';
import { Link } from 'react-router-dom';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Power, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const Index = () => {
  const { isMonitoring, toggleMonitoring, clearLogs, stats } = useSecurityContext();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Security Dashboard</h1>
            <p className="text-xs font-mono text-muted-foreground mt-1">Real-time threat monitoring & analysis</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Clear logs */}
            <button
              onClick={clearLogs}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono border border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
            {/* Monitoring toggle */}
            <button
              onClick={toggleMonitoring}
              className={cn(
                "flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-bold font-mono transition-all",
                isMonitoring
                  ? "bg-cyber-green/15 text-cyber-green border border-cyber-green/40 shadow-[0_0_20px_rgba(34,197,94,0.15)]"
                  : "bg-cyber-red/10 text-cyber-red border border-cyber-red/30 hover:bg-cyber-red/20"
              )}
            >
              <div className={cn(
                "w-2.5 h-2.5 rounded-full",
                isMonitoring ? "bg-cyber-green animate-pulse" : "bg-cyber-red"
              )} />
              {isMonitoring ? (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  SENTINEL ACTIVE
                </>
              ) : (
                <>
                  <ShieldOff className="w-4 h-4" />
                  SENTINEL OFF
                </>
              )}
            </button>
          </div>
        </div>

        {/* Monitoring status banner */}
        {!isMonitoring && (
          <div className="rounded-xl border border-cyber-red/30 bg-cyber-red/5 p-4 flex items-center gap-3">
            <ShieldOff className="w-5 h-5 text-cyber-red flex-shrink-0" />
            <div>
              <p className="text-sm font-mono font-bold text-cyber-red">Monitoring Disabled</p>
              <p className="text-xs font-mono text-muted-foreground mt-0.5">
                Sentinel is not capturing attacks. Turn it on to start monitoring the test website in real-time.
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <StatsCards />

        {/* Timeline */}
        <div className="stat-card">
          <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Attack Timeline (24h)</h3>
          <TimelineChart />
        </div>

        {/* Charts + Live Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="stat-card">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Attack Distribution</h3>
            <AttackDistributionChart />
            <AttackLegend />
          </div>
          <div className="stat-card">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Severity Breakdown</h3>
            <SeverityChart />
          </div>
          <div className="stat-card">
            <LiveFeed />
            <div className="mt-4 pt-4 border-t border-border">
              <TopAttackers />
            </div>
          </div>
        </div>

        {/* Recent Attacks Table */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Recent Attacks</h3>
            <Link to="/attacks" className="text-xs font-mono text-primary hover:underline">View All →</Link>
          </div>
          <AttackLogTable limit={5} />
        </div>
      </main>
    </div>
  );
};

export default Index;
