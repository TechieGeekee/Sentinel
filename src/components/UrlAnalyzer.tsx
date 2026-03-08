import { useState, useCallback } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { DetectionResult } from '@/lib/attackDetection';
import { Search, Shield, AlertTriangle, CheckCircle, Info, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function UrlAnalyzer() {
  const { analyzeUrl } = useSecurityContext();
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = useCallback(() => {
    if (!url.trim()) return;
    setIsAnalyzing(true);
    
    // Simulate analysis delay for UX
    setTimeout(() => {
      const detection = analyzeUrl(url, '127.0.0.1', 'GET');
      setResult(detection);
      setIsAnalyzing(false);
    }, 800);
  }, [url, analyzeUrl]);

  const sampleUrls = [
    { label: 'SQL Injection', url: "/api/users?id=1' OR '1'='1--" },
    { label: 'XSS Attack', url: '/search?q=<script>alert("XSS")</script>' },
    { label: 'Dir Traversal', url: '/files?path=../../../../etc/passwd' },
    { label: 'Command Injection', url: '/ping?host=localhost;cat /etc/shadow' },
    { label: 'SSRF', url: '/fetch?url=http://169.254.169.254/latest/meta-data/' },
    { label: 'File Inclusion', url: '/page?file=php://filter/convert.base64-encode/resource=config.php' },
    { label: 'Safe URL', url: '/api/products?category=electronics&page=1' },
  ];

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="stat-card">
        <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
          <Search className="w-4 h-4 text-primary" />
          URL Analysis Engine
        </h3>
        <div className="flex gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
            placeholder="Enter URL to analyze for threats..."
            className="flex-1 bg-background border border-border rounded-lg px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
          />
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !url.trim()}
            className={cn(
              "px-6 py-3 rounded-lg font-mono text-sm font-medium transition-all",
              "bg-primary text-primary-foreground hover:bg-primary/90",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              isAnalyzing && "animate-pulse"
            )}
          >
            {isAnalyzing ? (
              <Zap className="w-4 h-4 animate-spin" />
            ) : (
              'ANALYZE'
            )}
          </button>
        </div>

        {/* Sample URLs */}
        <div className="mt-4">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">Quick Test Payloads:</p>
          <div className="flex flex-wrap gap-2">
            {sampleUrls.map((sample) => (
              <button
                key={sample.label}
                onClick={() => { setUrl(sample.url); setResult(null); }}
                className="px-3 py-1 text-[10px] font-mono rounded border border-border bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className={cn(
          "stat-card animate-fade-in",
          result.isAttack ? "border-destructive/50" : "border-cyber-green/50"
        )}>
          {/* Status Header */}
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
            {result.isAttack ? (
              <div className="w-12 h-12 rounded-lg bg-destructive/20 flex items-center justify-center alert-glow">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-lg bg-cyber-green/20 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-cyber-green" />
              </div>
            )}
            <div>
              <h3 className={cn(
                "text-lg font-bold",
                result.isAttack ? "text-destructive" : "text-cyber-green"
              )}>
                {result.isAttack ? `⚠ THREAT DETECTED: ${result.attackType?.replace(/_/g, ' ')}` : '✓ URL IS SAFE'}
              </h3>
              <p className="text-xs font-mono text-muted-foreground">{result.description}</p>
            </div>
            {result.isAttack && (
              <div className="ml-auto text-right">
                <span className={cn(
                  "inline-block px-3 py-1 rounded text-xs font-mono font-bold",
                  result.severity === 'CRITICAL' && "bg-severity-critical text-primary-foreground",
                  result.severity === 'HIGH' && "bg-severity-high text-primary-foreground",
                  result.severity === 'MEDIUM' && "bg-severity-medium text-primary-foreground",
                  result.severity === 'LOW' && "bg-severity-low text-primary-foreground",
                )}>
                  {result.severity}
                </span>
                <p className="text-xs font-mono text-muted-foreground mt-1">Confidence: {result.confidence}%</p>
              </div>
            )}
          </div>

          {/* Details Grid */}
          {result.isAttack && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Decoded Payload</h4>
                <div className="bg-terminal-bg rounded-lg p-3 font-mono text-xs text-terminal-text break-all">
                  {result.decodedUrl}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Matched Patterns</h4>
                <div className="bg-terminal-bg rounded-lg p-3 font-mono text-xs text-cyber-red break-all space-y-1 max-h-32 overflow-auto">
                  {result.matchedPatterns.slice(0, 5).map((p, i) => (
                    <div key={i} className="text-cyber-orange">/{p}/</div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">References</h4>
                <div className="space-y-1 text-xs font-mono">
                  {result.cwe && <p><span className="text-muted-foreground">CWE:</span> <span className="text-primary">{result.cwe}</span></p>}
                  {result.owasp && <p><span className="text-muted-foreground">OWASP:</span> <span className="text-primary">{result.owasp}</span></p>}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Info className="w-3 h-3" /> Recommendation
                </h4>
                <p className="text-xs text-foreground leading-relaxed">{result.recommendation}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
