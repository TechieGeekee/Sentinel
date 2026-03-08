import { Sidebar } from '@/components/Sidebar';
import { StatsCards } from '@/components/StatsCards';
import { AttackDistributionChart, SeverityChart, TimelineChart, AttackLegend } from '@/components/Charts';
import { AttackLogTable } from '@/components/AttackLogTable';
import { LiveFeed } from '@/components/LiveFeed';
import { TopAttackers } from '@/components/TopAttackers';
import { Link } from 'react-router-dom';

const Index = () => {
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
          <div className="text-xs font-mono text-muted-foreground">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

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
