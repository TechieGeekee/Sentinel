import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import sentinelLogo from '@/assets/sentinel-logo.png';
import { Shield, Lock, User, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate authentication delay
    await new Promise(r => setTimeout(r, 800));

    const success = login(username, password);
    if (!success) {
      setError('Access Denied — Invalid credentials');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[hsl(225,25%,5%)] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(hsl(200 100% 50% / 0.03) 1px, transparent 1px), linear-gradient(90deg, hsl(200 100% 50% / 0.03) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-[hsl(200,100%,50%,0.05)] to-transparent" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-[hsl(200,100%,50%,0.05)] to-transparent" />
        {/* Scanning line */}
        <div
          className="absolute left-0 right-0 h-[1px]"
          style={{
            background: 'linear-gradient(90deg, transparent, hsl(200 100% 50% / 0.2), transparent)',
            animation: 'loginScan 4s linear infinite',
          }}
        />
      </div>

      {/* Login Card */}
      <div
        className={`relative w-full max-w-md transition-transform ${shake ? 'animate-shake' : ''}`}
      >
        {/* Glow border */}
        <div
          className="absolute -inset-[1px] rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, hsl(200 100% 50% / 0.3), transparent 40%, transparent 60%, hsl(200 100% 50% / 0.3))',
          }}
        />

        <div className="relative bg-[hsl(225,22%,9%)] rounded-2xl p-8 border border-[hsl(225,18%,15%)]">
          {/* Header */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative mb-4">
              <div
                className="absolute -inset-3 rounded-xl"
                style={{
                  background: 'radial-gradient(circle, hsl(200 100% 50% / 0.15) 0%, transparent 70%)',
                }}
              />
              <img src={sentinelLogo} alt="Sentinel" className="w-16 h-16 rounded-xl relative z-10" style={{ filter: 'drop-shadow(0 0 15px hsl(200 100% 50% / 0.4))' }} />
            </div>
            <h1
              className="text-2xl font-bold tracking-[0.2em] font-display"
              style={{
                background: 'linear-gradient(135deg, hsl(200 100% 60%), hsl(210 100% 70%))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              SENTINEL
            </h1>
            <p className="text-[10px] font-mono text-[hsl(220,10%,45%)] tracking-[0.15em] mt-1 uppercase">
              Secure Access Required
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-[hsl(220,10%,50%)] uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3 h-3" /> Username
              </label>
              <div className="relative">
                <input
                  ref={usernameRef}
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-[hsl(225,25%,7%)] border border-[hsl(225,18%,18%)] rounded-xl px-4 py-3 text-sm font-mono text-[hsl(210,20%,90%)] placeholder:text-[hsl(220,10%,30%)] focus:outline-none focus:border-[hsl(200,100%,50%,0.5)] focus:ring-1 focus:ring-[hsl(200,100%,50%,0.2)] transition-all"
                  placeholder="Enter username"
                  autoComplete="off"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-[hsl(220,10%,50%)] uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[hsl(225,25%,7%)] border border-[hsl(225,18%,18%)] rounded-xl px-4 py-3 pr-10 text-sm font-mono text-[hsl(210,20%,90%)] placeholder:text-[hsl(220,10%,30%)] focus:outline-none focus:border-[hsl(200,100%,50%,0.5)] focus:ring-1 focus:ring-[hsl(200,100%,50%,0.2)] transition-all"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(220,10%,40%)] hover:text-[hsl(200,100%,60%)] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 text-xs font-mono text-[hsl(0,85%,55%)] bg-[hsl(0,85%,55%,0.1)] border border-[hsl(0,85%,55%,0.2)] rounded-lg px-3 py-2.5 animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || !username || !password}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-mono text-sm font-semibold transition-all disabled:opacity-40"
              style={{
                background: 'linear-gradient(135deg, hsl(200 100% 45%), hsl(210 100% 50%))',
                color: 'hsl(225, 25%, 5%)',
                boxShadow: '0 0 20px hsl(200 100% 50% / 0.2)',
              }}
            >
              {isLoading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Authenticating...</>
              ) : (
                <><Shield className="w-4 h-4" /> Access Dashboard</>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-[hsl(225,18%,13%)] text-center">
            <p className="text-[9px] font-mono text-[hsl(220,10%,30%)] tracking-wider">
              ENCRYPTED CONNECTION • AES-256 • TLS 1.3
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes loginScan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 50%, 90% { transform: translateX(-4px); }
          30%, 70% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
