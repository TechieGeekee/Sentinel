import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';

interface IntelligentTrustScoreProps {
  score: number;
  tier: string;
  title?: string;
}

export function IntelligentTrustScore({ score, tier, title }: IntelligentTrustScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate score from 0 to target
    const duration = 1500;
    const steps = 60;
    const stepTime = duration / steps;
    const increment = score / steps;

    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  // Determine color and icon strictly based on tier
  const isSafe = tier === 'Safe' || tier === 'Authentic';
  const isMalicious = tier === 'Malicious' || tier === 'AI Generated';
  const isSuspicious = !isSafe && !isMalicious;
  
  const colorClass = isSafe 
    ? 'text-cyber-green' 
    : isMalicious 
      ? 'text-destructive' 
      : 'text-cyber-orange';

  const bgClass = isSafe 
    ? 'bg-cyber-green' 
    : isMalicious 
      ? 'bg-destructive' 
      : 'bg-cyber-orange';
      
  const progressBgClass = isSafe 
    ? 'bg-cyber-green/20' 
    : isMalicious 
      ? 'bg-destructive/20' 
      : 'bg-cyber-orange/20';

  const Icon = isSafe ? ShieldCheck : isSuspicious ? AlertTriangle : ShieldAlert;

  return (
    <div className="flex flex-col items-center justify-center p-6 border border-border rounded-xl bg-muted/10 relative overflow-hidden">
        {/* Glow behind */}
        <div className={cn("absolute -inset-1 blur-2xl opacity-10 rounded-full", bgClass)}></div>

        <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2">
          {title || "Intelligent Trust Score"}
        </h3>
        
        <div className="relative w-48 h-48 flex items-center justify-center">
            {/* SVG Circular Gauge */}
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    strokeWidth="8"
                    fill="transparent"
                    className="stroke-muted"
                />
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * animatedScore) / 100}
                    strokeLinecap="round"
                    className={cn("transition-all duration-300 ease-out", colorClass.replace('text-', 'stroke-'))}
                    style={{ transition: 'stroke-dashoffset 0.1s linear' }}
                />
            </svg>
            
            {/* Inner Content */}
            <div className="absolute flex flex-col items-center justify-center">
                <span className={cn("text-5xl font-black font-display tracking-tighter", colorClass)}>
                    {animatedScore}
                </span>
                <span className="text-[10px] font-mono mt-1 text-muted-foreground">OUT OF 100</span>
            </div>
        </div>

        <div className={cn("mt-4 flex items-center gap-2 px-4 py-1.5 rounded-full border border-opacity-50", progressBgClass, colorClass, `border-${colorClass.replace('text-', '')}`)}>
             <Icon className="w-4 h-4" />
             <span className="text-sm font-bold tracking-widest uppercase">{tier}</span>
        </div>
    </div>
  );
}
