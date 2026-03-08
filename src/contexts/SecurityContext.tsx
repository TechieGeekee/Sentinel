import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { 
  AttackLog, 
  DetectionResult, 
  detectAttack, 
  createAttackLog,
  AttackType,
  SeverityLevel 
} from '@/lib/attackDetection';

const STORAGE_KEY = 'sentinel-attack-sync';

interface SecurityContextType {
  attackLogs: AttackLog[];
  isMonitoring: boolean;
  stats: SecurityStats;
  addAttack: (detection: DetectionResult, userAgent?: string) => void;
  analyzeUrl: (url: string, sourceIP?: string, method?: string) => DetectionResult;
  clearLogs: () => void;
  toggleMonitoring: () => void;
  exportLogs: (format: 'json' | 'csv') => void;
}

interface SecurityStats {
  totalAttacks: number;
  blockedAttacks: number;
  attacksByType: Record<AttackType, number>;
  attacksBySeverity: Record<SeverityLevel, number>;
  attacksPerHour: number[];
  topSourceIPs: { ip: string; count: number }[];
  threatLevel: 'SAFE' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export function useSecurityContext() {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurityContext must be used within a SecurityProvider');
  }
  return context;
}

function calculateThreatLevel(stats: Partial<SecurityStats>): 'SAFE' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' {
  const critical = stats.attacksBySeverity?.CRITICAL || 0;
  const high = stats.attacksBySeverity?.HIGH || 0;
  const total = stats.totalAttacks || 0;
  
  if (critical > 5 || total > 50) return 'CRITICAL';
  if (critical > 2 || high > 10 || total > 30) return 'HIGH';
  if (critical > 0 || high > 5 || total > 15) return 'MODERATE';
  if (total > 5) return 'LOW';
  return 'SAFE';
}

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const [attackLogs, setAttackLogs] = useState<AttackLog[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Cross-tab sync via localStorage storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const log = JSON.parse(e.newValue) as AttackLog & { timestamp: string };
          const parsed: AttackLog = {
            ...log,
            timestamp: new Date(log.timestamp),
          };
          setAttackLogs(prev => {
            if (prev.some(l => l.id === parsed.id)) return prev;
            return [parsed, ...prev];
          });
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const stats: SecurityStats = React.useMemo(() => {
    const attacksByType: Record<string, number> = {};
    const attacksBySeverity: Record<string, number> = {};
    const ipCounts: Record<string, number> = {};
    
    for (const log of attackLogs) {
      attacksByType[log.attackType] = (attacksByType[log.attackType] || 0) + 1;
      attacksBySeverity[log.severity] = (attacksBySeverity[log.severity] || 0) + 1;
      ipCounts[log.sourceIP] = (ipCounts[log.sourceIP] || 0) + 1;
    }
    
    const now = Date.now();
    const attacksPerHour: number[] = Array(24).fill(0);
    for (const log of attackLogs) {
      const hoursAgo = Math.floor((now - log.timestamp.getTime()) / (1000 * 60 * 60));
      if (hoursAgo < 24) {
        attacksPerHour[23 - hoursAgo]++;
      }
    }
    
    const topSourceIPs = Object.entries(ipCounts)
      .map(([ip, count]) => ({ ip, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    const partial = {
      totalAttacks: attackLogs.length,
      blockedAttacks: attackLogs.filter(l => l.blocked).length,
      attacksByType: attacksByType as Record<AttackType, number>,
      attacksBySeverity: attacksBySeverity as Record<SeverityLevel, number>,
      attacksPerHour,
      topSourceIPs,
    };
    
    return {
      ...partial,
      threatLevel: calculateThreatLevel(partial),
    };
  }, [attackLogs]);
  
  const addAttack = useCallback((detection: DetectionResult, userAgent?: string) => {
    const log = createAttackLog(detection, userAgent);
    if (log) {
      setAttackLogs(prev => [log, ...prev]);
      // Broadcast to other tabs via localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
        // Remove immediately so future writes trigger storage event even with same data
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }, []);
  
  const analyzeUrl = useCallback((url: string, sourceIP?: string, method?: string) => {
    const detection = detectAttack(url, sourceIP, method);
    if (detection.isAttack) {
      addAttack(detection);
    }
    return detection;
  }, [addAttack]);
  
  const clearLogs = useCallback(() => {
    setAttackLogs([]);
  }, []);
  
  const toggleMonitoring = useCallback(() => {
    setIsMonitoring(prev => !prev);
  }, []);
  
  const exportLogs = useCallback((format: 'json' | 'csv') => {
    let content: string;
    let filename: string;
    let mimeType: string;
    
    if (format === 'json') {
      content = JSON.stringify(attackLogs, null, 2);
      filename = `sentinel-logs-${new Date().toISOString().slice(0, 10)}.json`;
      mimeType = 'application/json';
    } else {
      const headers = ['ID', 'Timestamp', 'Attack Type', 'Severity', 'Source IP', 'Target URL', 'Payload', 'Blocked', 'Confidence', 'Method'];
      const rows = attackLogs.map(log => [
        log.id,
        log.timestamp.toISOString(),
        log.attackType,
        log.severity,
        log.sourceIP,
        `"${log.targetURL.replace(/"/g, '""')}"`,
        `"${log.payload.replace(/"/g, '""')}"`,
        log.blocked,
        log.confidence,
        log.requestMethod,
      ].join(','));
      content = [headers.join(','), ...rows].join('\n');
      filename = `sentinel-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      mimeType = 'text/csv';
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, [attackLogs]);
  
  return (
    <SecurityContext.Provider value={{
      attackLogs,
      isMonitoring,
      stats,
      addAttack,
      analyzeUrl,
      clearLogs,
      toggleMonitoring,
      exportLogs,
    }}>
      {children}
    </SecurityContext.Provider>
  );
}
