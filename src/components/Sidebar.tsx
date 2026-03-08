import { Shield, Activity, AlertTriangle, Eye, EyeOff, Download, Trash2, Search, Bug, Globe } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Shield, label: 'Dashboard' },
  { path: '/attacks', icon: AlertTriangle, label: 'Attack Logs' },
  { path: '/analyze', icon: Search, label: 'URL Analyzer' },
  { path: '/vulnerable', icon: Bug, label: 'Vuln Endpoints' },
  { path: '/test-site', icon: Globe, label: 'Test Website' },
];

export function Sidebar() {
  const location = useLocation();
  const { isMonitoring, toggleMonitoring, stats, exportLogs, clearLogs } = useSecurityContext();

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center cyber-glow">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text-cyber">SENTINEL</h1>
            <p className="text-[10px] font-mono text-muted-foreground tracking-widest">HYBRID SECURITY</p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-muted-foreground">STATUS</span>
          <button onClick={toggleMonitoring} className="p-1 rounded hover:bg-muted transition-colors">
            {isMonitoring ? (
              <Eye className="w-4 h-4 text-cyber-green" />
            ) : (
              <EyeOff className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-2 h-2 rounded-full",
            isMonitoring ? "bg-cyber-green animate-pulse" : "bg-muted-foreground"
          )} />
          <span className={cn(
            "text-sm font-medium",
            isMonitoring ? "text-cyber-green" : "text-muted-foreground"
          )}>
            {isMonitoring ? 'Monitoring Active' : 'Monitoring Paused'}
          </span>
        </div>
        <div className="mt-2 text-xs font-mono text-muted-foreground">
          Threat Level: <span className={cn(
            "font-bold",
            stats.threatLevel === 'CRITICAL' && "text-severity-critical",
            stats.threatLevel === 'HIGH' && "text-severity-high",
            stats.threatLevel === 'MODERATE' && "text-severity-medium",
            stats.threatLevel === 'LOW' && "text-severity-low",
            stats.threatLevel === 'SAFE' && "text-cyber-green",
          )}>{stats.threatLevel}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
              location.pathname === item.path
                ? "bg-primary/10 text-primary cyber-glow"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Quick Stats */}
      <div className="p-4 border-t border-border space-y-2">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-muted-foreground">Total Attacks</span>
          <span className="text-foreground">{stats.totalAttacks}</span>
        </div>
        <div className="flex justify-between text-xs font-mono">
          <span className="text-muted-foreground">Blocked</span>
          <span className="text-cyber-green">{stats.blockedAttacks}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-border flex gap-2">
        <button
          onClick={() => exportLogs('json')}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-mono rounded bg-secondary hover:bg-muted transition-colors text-foreground"
        >
          <Download className="w-3 h-3" /> Export
        </button>
        <button
          onClick={clearLogs}
          className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-mono rounded bg-destructive/10 hover:bg-destructive/20 transition-colors text-destructive"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </aside>
  );
}
