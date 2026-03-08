import { useSecurityContext } from '@/contexts/SecurityContext';
import { useMemo } from 'react';

export function RiskGauge() {
  const { stats } = useSecurityContext();

  const riskScore = useMemo(() => {
    const weights = { CRITICAL: 40, HIGH: 25, MEDIUM: 10, LOW: 3 };
    let score = 0;
    for (const [sev, count] of Object.entries(stats.attacksBySeverity)) {
      score += (weights[sev as keyof typeof weights] || 0) * (count as number);
    }
    return Math.min(score, 100);
  }, [stats.attacksBySeverity]);

  const getColor = (score: number) => {
    if (score >= 75) return 'hsl(var(--cyber-red))';
    if (score >= 50) return 'hsl(var(--cyber-orange))';
    if (score >= 25) return 'hsl(var(--cyber-yellow))';
    return 'hsl(var(--cyber-green))';
  };

  const getLabel = (score: number) => {
    if (score >= 75) return 'CRITICAL';
    if (score >= 50) return 'HIGH';
    if (score >= 25) return 'MODERATE';
    return 'LOW';
  };

  const angle = (riskScore / 100) * 180;
  const color = getColor(riskScore);

  // SVG arc path
  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  };

  const polarToCartesian = (cx: number, cy: number, r: number, deg: number) => {
    const rad = ((deg - 180) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 120" className="w-full max-w-[240px]">
        {/* Background arc */}
        <path d={describeArc(100, 100, 80, 0, 180)} fill="none" stroke="hsl(var(--muted))" strokeWidth={16} strokeLinecap="round" />
        {/* Score arc */}
        {riskScore > 0 && (
          <path d={describeArc(100, 100, 80, 0, angle)} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" style={{ transition: 'all 0.8s ease-out' }} />
        )}
        {/* Score text */}
        <text x={100} y={85} textAnchor="middle" fill={color} fontSize={32} fontWeight="bold" fontFamily="'JetBrains Mono', monospace">
          {riskScore}
        </text>
        <text x={100} y={105} textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize={11} fontFamily="'JetBrains Mono', monospace">
          {getLabel(riskScore)}
        </text>
      </svg>
      <p className="text-[10px] font-mono text-muted-foreground mt-1">Composite Risk Score</p>
    </div>
  );
}
