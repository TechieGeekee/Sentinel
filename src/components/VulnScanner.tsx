import { useState, useCallback } from 'react';
import { detectAttack, ATTACK_PATTERNS } from '@/lib/attackDetection';
import { Shield, ShieldAlert, Loader2, CheckCircle, XCircle, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ScanResult {
  url: string;
  vulnerable: boolean;
  attackType: string;
  severity: string;
  payload: string;
  confidence: number;
}

const COMMON_PAYLOADS = [
  { type: 'SQL Injection', payloads: ["' OR '1'='1'--", "1; DROP TABLE users--", "' UNION SELECT NULL--", "admin'--"] },
  { type: 'XSS', payloads: ['<script>alert(1)</script>', '<img src=x onerror=alert(1)>', 'javascript:alert(1)', '<svg onload=alert(1)>'] },
  { type: 'Directory Traversal', payloads: ['../../../../etc/passwd', '..\\..\\..\\windows\\system32\\config\\sam', '....//....//etc/passwd'] },
  { type: 'Command Injection', payloads: ['; ls -la', '| cat /etc/passwd', '`whoami`', '$(id)'] },
  { type: 'SSRF', payloads: ['http://localhost:8080/admin', 'http://169.254.169.254/latest/meta-data/', 'http://127.0.0.1:22'] },
  { type: 'File Inclusion', payloads: ['php://filter/convert.base64-encode/resource=index.php', 'php://input', 'data://text/plain;base64,PD9waHAgcGhwaW5mbygpOyA/Pg=='] },
];

export function VulnScanner() {
  const [targetUrl, setTargetUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<ScanResult[]>([]);
  const [progress, setProgress] = useState(0);

  const runScan = useCallback(async () => {
    if (!targetUrl.trim()) return;
    setScanning(true);
    setResults([]);
    setProgress(0);

    const base = targetUrl.replace(/\/$/, '');
    const allPayloads = COMMON_PAYLOADS.flatMap(cat =>
      cat.payloads.map(p => ({ type: cat.type, payload: p }))
    );

    const scanResults: ScanResult[] = [];

    for (let i = 0; i < allPayloads.length; i++) {
      const { type, payload } = allPayloads[i];
      const testUrl = `${base}?input=${encodeURIComponent(payload)}`;
      const detection = detectAttack(testUrl);

      scanResults.push({
        url: testUrl,
        vulnerable: detection.isAttack,
        attackType: detection.attackType || type,
        severity: detection.severity,
        payload,
        confidence: detection.confidence,
      });

      setProgress(((i + 1) / allPayloads.length) * 100);
      setResults([...scanResults]);
      await new Promise(r => setTimeout(r, 100));
    }

    setScanning(false);
  }, [targetUrl]);

  const vulnCount = results.filter(r => r.vulnerable).length;
  const safeCount = results.filter(r => !r.vulnerable).length;

  return (
    <div className="space-y-4">
      {/* URL Input */}
      <div className="flex gap-3">
        <input
          type="text"
          value={targetUrl}
          onChange={e => setTargetUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && runScan()}
          placeholder="Enter target URL to scan (e.g., /api/endpoint)"
          className="flex-1 bg-background border border-border rounded-lg px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
        />
        <button
          onClick={runScan}
          disabled={scanning || !targetUrl.trim()}
          className="px-6 py-3 rounded-lg font-mono text-sm bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-2"
        >
          {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          {scanning ? 'Scanning...' : 'SCAN'}
        </button>
      </div>

      {/* Progress */}
      {scanning && (
        <div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-[10px] font-mono text-muted-foreground mt-1">Testing {COMMON_PAYLOADS.flatMap(c => c.payloads).length} payloads... {Math.round(progress)}%</p>
        </div>
      )}

      {/* Summary */}
      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-muted/30 rounded-xl border border-border p-3 text-center">
            <p className="text-2xl font-bold font-mono text-foreground">{results.length}</p>
            <p className="text-[10px] font-mono text-muted-foreground">Tests Run</p>
          </div>
          <div className="bg-cyber-red/10 rounded-xl border border-cyber-red/30 p-3 text-center">
            <p className="text-2xl font-bold font-mono text-cyber-red">{vulnCount}</p>
            <p className="text-[10px] font-mono text-muted-foreground">Vulnerabilities</p>
          </div>
          <div className="bg-cyber-green/10 rounded-xl border border-cyber-green/30 p-3 text-center">
            <p className="text-2xl font-bold font-mono text-cyber-green">{safeCount}</p>
            <p className="text-[10px] font-mono text-muted-foreground">Safe</p>
          </div>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {results.filter(r => r.vulnerable).map((r, i) => (
            <div key={i} className="flex items-start gap-3 bg-cyber-red/5 rounded-lg border border-cyber-red/20 p-3">
              <XCircle className="w-4 h-4 text-cyber-red flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-foreground">{r.attackType}</span>
                  <span className={cn(
                    "text-[8px] font-bold px-1.5 py-0.5 rounded",
                    r.severity === 'CRITICAL' && "bg-severity-critical text-severity-critical",
                    r.severity === 'HIGH' && "bg-severity-high text-severity-high",
                    r.severity === 'MEDIUM' && "bg-severity-medium text-severity-medium",
                  )}>{r.severity}</span>
                  <span className="text-[9px] font-mono text-muted-foreground">{r.confidence}%</span>
                </div>
                <p className="text-[10px] font-mono text-muted-foreground truncate mt-0.5">{r.payload}</p>
              </div>
            </div>
          ))}
          {results.filter(r => !r.vulnerable).length > 0 && (
            <div className="flex items-center gap-2 bg-cyber-green/5 rounded-lg border border-cyber-green/20 p-3">
              <CheckCircle className="w-4 h-4 text-cyber-green" />
              <span className="text-xs text-foreground">{safeCount} payloads detected and would be blocked</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
