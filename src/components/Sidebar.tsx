import {
  Shield, Activity, AlertTriangle, Eye, EyeOff, Download, Trash2,
  Search, Bug, Globe, Sun, Moon, FileText, BarChart3, Brain, LogOut
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import sentinelLogo from '@/assets/sentinel-logo.png';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import AttackGuidePDF from '@/components/AttackGuide';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Shield, label: 'Dashboard' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/threat-intel', icon: Brain, label: 'Threat Intel' },
  { path: '/attacks', icon: AlertTriangle, label: 'Attack Logs' },
  { path: '/analyze', icon: Search, label: 'AI Deep Scanner' },
  { path: '/vulnerable', icon: Bug, label: 'Vuln Endpoints' },
  { path: '/shop', icon: Globe, label: 'Test Website ↗' },
];

export function Sidebar() {
  const location = useLocation();
  const { isMonitoring, toggleMonitoring, stats, exportLogs, clearLogs } = useSecurityContext();
  const { theme, toggleTheme } = useTheme();
  const { logout, username } = useAuth();
  const { generatePDF } = AttackGuidePDF();

  return (
    <aside className="w-[260px] bg-card border-r border-border flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <img src={sentinelLogo} alt="Sentinel" className="w-10 h-10 rounded-xl" />
          <div>
            <h1 className="text-base font-bold font-display gradient-text-cyber tracking-tight">SENTINEL</h1>
            <p className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase">Security Framework</p>
          </div>
        </div>
      </div>

      {/* Monitoring Status */}
      <div className="px-4 py-3 border-b border-border">
        <button
          onClick={toggleMonitoring}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
            isMonitoring
              ? "bg-cyber-green/10 text-cyber-green border border-cyber-green/30"
              : "bg-muted text-muted-foreground border border-border hover:border-muted-foreground/30"
          )}
        >
          <div className={cn(
            "w-2 h-2 rounded-full flex-shrink-0",
            isMonitoring ? "bg-cyber-green animate-pulse" : "bg-muted-foreground"
          )} />
          {isMonitoring ? (
            <><Eye className="w-3.5 h-3.5" /> Monitoring Active</>
          ) : (
            <><EyeOff className="w-3.5 h-3.5" /> Monitoring Off</>
          )}
        </button>
        {isMonitoring && (
          <div className="mt-2 px-1 text-[10px] font-mono text-muted-foreground flex items-center justify-between">
            <span>Threat Level</span>
            <span className={cn(
              "font-bold px-1.5 py-0.5 rounded text-[9px]",
              stats.threatLevel === 'CRITICAL' && "bg-severity-critical text-severity-critical",
              stats.threatLevel === 'HIGH' && "bg-severity-high text-severity-high",
              stats.threatLevel === 'MODERATE' && "bg-severity-medium text-severity-medium",
              stats.threatLevel === 'LOW' && "bg-severity-low text-severity-low",
              stats.threatLevel === 'SAFE' && "bg-cyber-green/15 text-cyber-green",
            )}>{stats.threatLevel}</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5">
        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-[0.15em] px-3 mb-2">Navigation</p>
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
              location.pathname === item.path
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Quick Stats */}
      <div className="px-4 py-3 border-t border-border">
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-muted/50 rounded-lg px-3 py-2">
            <p className="text-[9px] font-mono text-muted-foreground">Attacks</p>
            <p className="text-base font-bold font-mono text-foreground">{stats.totalAttacks}</p>
          </div>
          <div className="bg-muted/50 rounded-lg px-3 py-2">
            <p className="text-[9px] font-mono text-muted-foreground">Detected</p>
            <p className="text-base font-bold font-mono text-cyber-green">{stats.totalAttacks}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-border space-y-2">
        <button
          onClick={generatePDF}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-mono rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors text-primary"
        >
          <FileText className="w-3 h-3" /> Attack Testing Guide (PDF)
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportLogs('json')}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-mono rounded-lg bg-muted hover:bg-muted/80 transition-colors text-foreground"
          >
            <Download className="w-3 h-3" /> Export
          </button>
          <button
            onClick={clearLogs}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-mono rounded-lg bg-destructive/10 hover:bg-destructive/20 transition-colors text-destructive"
          >
            <Trash2 className="w-3 h-3" />
          </button>
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center px-3 py-2 text-xs rounded-lg bg-muted hover:bg-muted/80 transition-colors text-foreground"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
        {/* User + Logout */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <span className="text-[10px] font-mono text-muted-foreground">
            Logged in as <span className="text-primary font-semibold">{username || 'admin'}</span>
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-1 px-2 py-1 text-[10px] font-mono rounded-md text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="w-3 h-3" /> Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
