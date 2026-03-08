import { useState, useEffect } from 'react';
import sentinelLogo from '@/assets/sentinel-logo.png';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState(0);
  // 0=logo fade in, 1=text reveal, 2=progress bar, 3=fade out

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 600),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2800),
      setTimeout(onComplete, 3400),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-[hsl(225,25%,5%)] flex flex-col items-center justify-center transition-opacity duration-500 ${
        phase >= 3 ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Animated grid background */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(hsl(200 100% 50% / 0.03) 1px, transparent 1px), linear-gradient(90deg, hsl(200 100% 50% / 0.03) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />
        {/* Scanning line */}
        <div
          className="absolute left-0 right-0 h-[2px]"
          style={{
            background: 'linear-gradient(90deg, transparent, hsl(200 100% 50% / 0.4), transparent)',
            animation: 'splashScan 2s linear infinite',
          }}
        />
      </div>

      {/* Radial glow */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full"
        style={{
          background: 'radial-gradient(circle, hsl(200 100% 50% / 0.08) 0%, transparent 70%)',
        }}
      />

      {/* Logo */}
      <div
        className={`relative transition-all duration-700 ease-out ${
          phase >= 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        <div className="relative">
          {/* Glow ring */}
          <div
            className={`absolute -inset-4 rounded-2xl transition-all duration-1000 ${
              phase >= 1 ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: 'linear-gradient(135deg, hsl(200 100% 50% / 0.2), transparent, hsl(200 100% 50% / 0.2))',
              filter: 'blur(12px)',
            }}
          />
          <img
            src={sentinelLogo}
            alt="Sentinel"
            className="w-20 h-20 rounded-2xl relative z-10"
            style={{
              filter: phase >= 1 ? 'drop-shadow(0 0 20px hsl(200 100% 50% / 0.5))' : 'none',
              transition: 'filter 0.5s',
            }}
          />
        </div>
      </div>

      {/* Title */}
      <div
        className={`mt-6 text-center transition-all duration-700 ${
          phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <h1
          className="text-3xl font-bold tracking-[0.3em] font-display"
          style={{
            background: 'linear-gradient(135deg, hsl(200 100% 60%), hsl(210 100% 70%))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          SENTINEL
        </h1>
        <p className="text-xs font-mono text-[hsl(200,50%,50%)] tracking-[0.25em] mt-1 uppercase">
          Security Framework v2.0
        </p>
      </div>

      {/* Progress bar */}
      <div
        className={`mt-8 w-48 transition-all duration-500 ${
          phase >= 2 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="h-[2px] bg-[hsl(200,100%,50%,0.1)] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, hsl(200 100% 50%), hsl(200 100% 70%))',
              width: phase >= 2 ? '100%' : '0%',
              transition: 'width 1.5s ease-in-out',
            }}
          />
        </div>
        <p className="text-[9px] font-mono text-[hsl(200,30%,40%)] text-center mt-2 tracking-wider">
          {phase >= 2 ? 'INITIALIZING SYSTEMS...' : ''}
        </p>
      </div>

      {/* Terminal-style boot text */}
      <div
        className={`mt-6 text-[8px] font-mono text-[hsl(200,30%,35%)] space-y-0.5 transition-all duration-500 ${
          phase >= 2 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <p>{'>'} Loading attack detection engine...</p>
        <p className={phase >= 2 ? 'animate-pulse' : ''}>{'>'} Initializing threat monitoring...</p>
        <p className={phase >= 2 ? 'animate-pulse delay-300' : ''}>{'>'} Connecting AI gateway...</p>
      </div>

      <style>{`
        @keyframes splashScan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
}
