import { useState } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Play, RotateCcw, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const ATTACK_SIMULATIONS = [
  {
    name: 'SQL Injection Barrage',
    description: 'Simulate 5 different SQL injection techniques rapidly',
    payloads: [
      "/api/users?id=1' OR '1'='1'--",
      "/api/login?user=admin' UNION SELECT * FROM users--",
      "/api/search?q='; DROP TABLE users;--",
      "/api/data?id=1; WAITFOR DELAY '0:0:5'--",
      "/api/products?cat=1' AND 1=CONVERT(int, (SELECT TOP 1 password FROM users))--",
    ],
    ips: ['45.33.32.156', '185.220.101.1', '103.235.46.39'],
  },
  {
    name: 'XSS Attack Chain',
    description: 'Simulate reflected and stored XSS attempts',
    payloads: [
      '/search?q=<script>alert("XSS")</script>',
      '/profile?name=<img src=x onerror=alert(1)>',
      '/comment?body=<svg onload=alert(document.cookie)>',
      '/page?redirect=javascript:alert(1)',
      '/api/render?html=<iframe src="http://evil.com">',
    ],
    ips: ['91.108.56.1', '77.88.55.80', '178.128.0.1'],
  },
  {
    name: 'Mixed Attack Storm',
    description: 'Simulate various attack types simultaneously',
    payloads: [
      "/api/users?id=1' OR 1=1--",
      '/search?q=<script>document.cookie</script>',
      '/files?path=../../../../etc/passwd',
      '/ping?host=localhost;cat /etc/shadow',
      '/fetch?url=http://169.254.169.254/latest/meta-data/',
      '/page?file=php://filter/convert.base64-encode/resource=config.php',
      "/api/dir?search=*)(|(cn=admin*))",
      '/api/xml?data=<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>',
    ],
    ips: ['45.33.32.156', '103.235.46.39', '185.220.101.1', '91.108.56.1', '77.88.55.80'],
  },
  {
    name: 'Reconnaissance Scan',
    description: 'Simulate an attacker scanning for vulnerabilities',
    payloads: [
      '/admin',
      '/.env',
      '/.git/config',
      '/wp-config.php',
      '/api/users?id=1',
      "/../../../etc/passwd",
      '/server-status',
      '/phpinfo.php',
      '/api/v1/debug',
      '/backup.sql',
    ],
    ips: ['212.47.228.1', '178.128.0.1'],
  },
];

export function AttackReplay() {
  const { analyzeUrl } = useSecurityContext();
  const [running, setRunning] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const runSimulation = async (sim: typeof ATTACK_SIMULATIONS[0]) => {
    setRunning(sim.name);
    setProgress(0);

    for (let i = 0; i < sim.payloads.length; i++) {
      const ip = sim.ips[i % sim.ips.length];
      analyzeUrl(sim.payloads[i], ip, 'GET');
      setProgress(((i + 1) / sim.payloads.length) * 100);
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
    }

    setRunning(null);
    setProgress(0);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Run pre-built attack simulations to test your monitoring setup and see how the dashboard responds to different threat scenarios.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ATTACK_SIMULATIONS.map(sim => (
          <div key={sim.name} className={cn(
            "stat-card transition-all",
            running === sim.name && "border-primary/50 ring-1 ring-primary/20"
          )}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-primary" />
                  {sim.name}
                </h4>
                <p className="text-[10px] text-muted-foreground mt-0.5">{sim.description}</p>
              </div>
              <span className="text-[9px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                {sim.payloads.length} payloads
              </span>
            </div>

            <div className="flex flex-wrap gap-1 mb-3">
              {sim.ips.map(ip => (
                <span key={ip} className="text-[8px] font-mono bg-muted/50 text-muted-foreground px-1.5 py-0.5 rounded">{ip}</span>
              ))}
            </div>

            {running === sim.name && (
              <div className="mb-3">
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-[9px] font-mono text-primary mt-1">{Math.round(progress)}% complete</p>
              </div>
            )}

            <button
              onClick={() => runSimulation(sim)}
              disabled={running !== null}
              className={cn(
                "w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-mono transition-all",
                running === sim.name
                  ? "bg-primary/20 text-primary"
                  : "bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-30"
              )}
            >
              {running === sim.name ? (
                <><RotateCcw className="w-3 h-3 animate-spin" /> Running...</>
              ) : (
                <><Play className="w-3 h-3" /> Launch Simulation</>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
