import { Sidebar } from '@/components/Sidebar';
import { StatsCards } from '@/components/StatsCards';
import { AttackDistributionChart, SeverityChart, TimelineChart, AttackLegend } from '@/components/Charts';
import { AttackLogTable } from '@/components/AttackLogTable';
import { LiveFeed } from '@/components/LiveFeed';
import { TopAttackers } from '@/components/TopAttackers';
import { RiskGauge } from '@/components/RiskGauge';
import { useNotifications } from '@/hooks/useNotifications';
import { Link } from 'react-router-dom';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { ShieldCheck, ShieldOff, Zap, ArrowRight, BarChart3, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

const Index = () => {
  const { isMonitoring, toggleMonitoring, stats } = useSecurityContext();
  // Initialize notification system
  useNotifications();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">
              Security Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Real-time threat monitoring & analysis
            </p>
          </div>
          <button
            onClick={toggleMonitoring}
            className={cn(
              "flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all",
              isMonitoring
                ? "bg-cyber-green/10 text-cyber-green border border-cyber-green/30 hover:bg-cyber-green/15"
                : "bg-primary text-primary-foreground hover:opacity-90 shadow-lg"
            )}
          >
            <div className={cn(
              "w-2 h-2 rounded-full",
              isMonitoring ? "bg-cyber-green animate-pulse" : "bg-primary-foreground"
            )} />
            {isMonitoring ? (
              <><ShieldCheck className="w-4 h-4" /> Active</>
            ) : (
              <><Zap className="w-4 h-4" /> Start Monitoring</>
            )}
          </button>
        </div>

        {/* Inactive Banner */}
        {!isMonitoring && (
          <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-6 text-center">
            <ShieldOff className="w-10 h-10 text-primary/40 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-foreground">Sentinel is inactive</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
              Start monitoring to detect attacks from the test website in real-time. 
              Navigate to <Link to="/shop" className="text-primary hover:underline font-medium">TechShop</Link> and perform attacks to see them here.
            </p>
            <button
              onClick={toggleMonitoring}
              className="mt-4 px-5 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              Enable Monitoring
            </button>
          </div>
        )}

        {/* Stats */}
        <StatsCards />

        {/* Timeline */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Attack Timeline</h3>
            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-1 rounded-md">Last 24h</span>
          </div>
          <TimelineChart />
        </div>

        {/* Charts + Risk Gauge + Live Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-4">Attack Distribution</h3>
            <AttackDistributionChart />
            <div className="mt-4 pt-4 border-t border-border">
              <AttackLegend />
            </div>
          </div>
          <div className="stat-card">
            <h3 className="text-sm font-semibold text-foreground mb-4">Severity Breakdown</h3>
            <SeverityChart />
          </div>
          <div className="stat-card flex flex-col items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground mb-2 self-start">Risk Score</h3>
            <RiskGauge />
            <div className="flex gap-2 mt-3 w-full">
              <Link to="/analytics" className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-mono rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors">
                <BarChart3 className="w-3 h-3" /> Analytics
              </Link>
              <Link to="/threat-intel" className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-mono rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors">
                <Brain className="w-3 h-3" /> Threat Intel
              </Link>
            </div>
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
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Recent Attacks</h3>
            <Link to="/attacks" className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <AttackLogTable limit={5} />
        </div>
      </main>
    </div>
  );
};

export default Index;
