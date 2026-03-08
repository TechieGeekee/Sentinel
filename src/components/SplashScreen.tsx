import { useState, useEffect } from 'react';
import sentinelLogo from '@/assets/sentinel-logo.png';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 2200),
      setTimeout(onComplete, 2800),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-background flex flex-col items-center justify-center transition-opacity duration-500 ${
        phase >= 3 ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
      style={{ transition: 'opacity 0.5s, transform 0.5s' }}
    >
      {/* Soft ambient blobs */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full opacity-30 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, hsl(var(--primary) / 0.4), transparent 70%)',
          animation: 'blobFloat 4s ease-in-out infinite alternate',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full opacity-20 blur-[100px] translate-x-32 -translate-y-20"
        style={{
          background: 'radial-gradient(circle, hsl(var(--cyber-cyan) / 0.3), transparent 70%)',
          animation: 'blobFloat 3s ease-in-out 0.5s infinite alternate-reverse',
        }}
      />

      {/* Logo */}
      <div
        className={`relative transition-all duration-700 ease-out ${
          phase >= 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
      >
        <img
          src={sentinelLogo}
          alt="Sentinel"
          className="w-20 h-20 rounded-2xl shadow-lg"
          style={{
            boxShadow: phase >= 1 ? '0 0 40px hsl(var(--primary) / 0.3)' : 'none',
            transition: 'box-shadow 0.8s',
          }}
        />
      </div>

      {/* Title */}
      <h1
        className={`mt-6 text-3xl font-bold tracking-[0.2em] text-primary transition-all duration-700 ${
          phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        SENTINEL
      </h1>

      {/* Minimal loading dots */}
      <div
        className={`mt-8 flex gap-2 transition-opacity duration-500 ${
          phase >= 2 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-primary"
            style={{
              animation: 'dotPulse 1s ease-in-out infinite',
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes blobFloat {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(20px, -20px) scale(1.1); }
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
