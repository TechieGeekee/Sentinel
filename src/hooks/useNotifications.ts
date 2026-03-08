import { useEffect, useRef, useState, useCallback } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { toast } from 'sonner';
import { AttackLog, SeverityLevel } from '@/lib/attackDetection';

export interface AlertRule {
  id: string;
  name: string;
  enabled: boolean;
  severities: SeverityLevel[];
  soundEnabled: boolean;
  toastEnabled: boolean;
}

const DEFAULT_RULES: AlertRule[] = [
  { id: 'critical', name: 'Critical Attacks', enabled: true, severities: ['CRITICAL'], soundEnabled: true, toastEnabled: true },
  { id: 'high', name: 'High Severity', enabled: true, severities: ['HIGH'], soundEnabled: true, toastEnabled: true },
  { id: 'medium', name: 'Medium Severity', enabled: true, severities: ['MEDIUM'], soundEnabled: false, toastEnabled: true },
  { id: 'low', name: 'Low Severity', enabled: false, severities: ['LOW'], soundEnabled: false, toastEnabled: false },
];

// Create alert sound using Web Audio API
function playAlertSound(severity: SeverityLevel) {
  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    
    // Different tones for different severities
    const freq = severity === 'CRITICAL' ? 880 : severity === 'HIGH' ? 660 : severity === 'MEDIUM' ? 440 : 330;
    oscillator.frequency.setValueAtTime(freq, ctx.currentTime);
    oscillator.type = 'sine';
    
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.5);
    
    // Play second beep for critical
    if (severity === 'CRITICAL') {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.setValueAtTime(1100, ctx.currentTime + 0.3);
      osc2.type = 'sine';
      gain2.gain.setValueAtTime(0.3, ctx.currentTime + 0.3);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
      osc2.start(ctx.currentTime + 0.3);
      osc2.stop(ctx.currentTime + 0.8);
    }
  } catch {
    // Audio not available
  }
}

export function useNotifications() {
  const { attackLogs, isMonitoring } = useSecurityContext();
  const [rules, setRules] = useState<AlertRule[]>(() => {
    try {
      const saved = localStorage.getItem('sentinel-alert-rules');
      return saved ? JSON.parse(saved) : DEFAULT_RULES;
    } catch {
      return DEFAULT_RULES;
    }
  });
  
  const lastLogCount = useRef(attackLogs.length);

  useEffect(() => {
    localStorage.setItem('sentinel-alert-rules', JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    if (!isMonitoring) return;
    if (attackLogs.length <= lastLogCount.current) {
      lastLogCount.current = attackLogs.length;
      return;
    }

    const newAttacks = attackLogs.slice(0, attackLogs.length - lastLogCount.current);
    lastLogCount.current = attackLogs.length;

    for (const attack of newAttacks) {
      for (const rule of rules) {
        if (!rule.enabled) continue;
        if (!rule.severities.includes(attack.severity)) continue;

        if (rule.soundEnabled) {
          playAlertSound(attack.severity);
        }

        if (rule.toastEnabled) {
          const icon = attack.severity === 'CRITICAL' ? '🚨' : attack.severity === 'HIGH' ? '⚠️' : 'ℹ️';
          toast(`${icon} ${attack.attackType.replace(/_/g, ' ')}`, {
            description: `${attack.severity} severity from ${attack.sourceIP}`,
            duration: attack.severity === 'CRITICAL' ? 10000 : 5000,
          });
        }
        break; // Only first matching rule
      }
    }
  }, [attackLogs.length, isMonitoring, rules]);

  const updateRule = useCallback((ruleId: string, updates: Partial<AlertRule>) => {
    setRules(prev => prev.map(r => r.id === ruleId ? { ...r, ...updates } : r));
  }, []);

  const resetRules = useCallback(() => {
    setRules(DEFAULT_RULES);
  }, []);

  return { rules, updateRule, resetRules };
}
