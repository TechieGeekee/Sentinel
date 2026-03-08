import { useState } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { detectAttack } from '@/lib/attackDetection';
import { Bug, AlertTriangle, Shield, ExternalLink, ChevronDown, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VulnEndpoint {
  path: string;
  label: string;
  description: string;
  attackType: string;
  vulnerability: string;
  payloadExample: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

const vulnerableEndpoints: VulnEndpoint[] = [
  {
    path: '/search?q=',
    label: 'Search (XSS Vulnerable)',
    description: 'Search endpoint that reflects user input without sanitization, enabling reflected XSS attacks.',
    attackType: 'XSS',
    vulnerability: 'Reflected XSS - Input reflected without encoding',
    payloadExample: '<script>alert(document.cookie)</script>',
    severity: 'HIGH',
  },
  {
    path: '/api/users?id=',
    label: 'User Lookup (SQL Injection)',
    description: 'User API that concatenates user input directly into SQL queries without parameterization.',
    attackType: 'SQL_INJECTION',
    vulnerability: 'SQL Injection - Unsanitized query parameter',
    payloadExample: "1' OR '1'='1' UNION SELECT * FROM users--",
    severity: 'CRITICAL',
  },
  {
    path: '/files?path=',
    label: 'File Access (Directory Traversal)',
    description: 'File server endpoint that allows path traversal to access files outside the web root.',
    attackType: 'DIRECTORY_TRAVERSAL',
    vulnerability: 'Path Traversal - No path sanitization',
    payloadExample: '../../../../etc/passwd',
    severity: 'HIGH',
  },
  {
    path: '/exec?cmd=',
    label: 'System Tool (Command Injection)',
    description: 'System utility that passes user input directly to OS shell without validation.',
    attackType: 'COMMAND_INJECTION',
    vulnerability: 'OS Command Injection - Direct shell execution',
    payloadExample: 'localhost; cat /etc/shadow',
    severity: 'CRITICAL',
  },
  {
    path: '/fetch?url=',
    label: 'URL Fetcher (SSRF)',
    description: 'Proxy endpoint that fetches arbitrary URLs including internal services and cloud metadata.',
    attackType: 'SSRF',
    vulnerability: 'SSRF - No URL whitelist/validation',
    payloadExample: 'http://169.254.169.254/latest/meta-data/',
    severity: 'HIGH',
  },
  {
    path: '/page?file=',
    label: 'Template Loader (File Inclusion)',
    description: 'Dynamic page loader that includes files based on user input using PHP wrappers.',
    attackType: 'FILE_INCLUSION',
    vulnerability: 'LFI/RFI - Dynamic file inclusion',
    payloadExample: 'php://filter/convert.base64-encode/resource=config.php',
    severity: 'CRITICAL',
  },
  {
    path: '/redirect?url=',
    label: 'Redirect Handler (Open Redirect)',
    description: 'Redirect endpoint that forwards to any URL without validation.',
    attackType: 'OPEN_REDIRECT',
    vulnerability: 'Open Redirect - Unvalidated redirect target',
    payloadExample: '//evil.com',
    severity: 'MEDIUM',
  },
  {
    path: '/login?user=',
    label: 'Login (LDAP Injection)',
    description: 'Authentication endpoint vulnerable to LDAP filter injection.',
    attackType: 'LDAP_INJECTION',
    vulnerability: 'LDAP Injection - Unescaped LDAP query',
    payloadExample: 'admin)(|(password=*)',
    severity: 'HIGH',
  },
];

export function VulnerableTestSite() {
  const { analyzeUrl } = useSecurityContext();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [attackResults, setAttackResults] = useState<Record<number, { detected: boolean; recommendation: string; attackType: string } | null>>({});

  const launchAttack = (endpoint: VulnEndpoint, index: number) => {
    const fullUrl = endpoint.path + endpoint.payloadExample;
    const result = analyzeUrl(fullUrl, '192.168.1.100', 'GET');
    setAttackResults(prev => ({
      ...prev,
      [index]: { detected: result.isAttack, recommendation: result.recommendation, attackType: result.attackType || '' },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Warning Banner */}
      <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-bold text-destructive">Intentionally Vulnerable Test Environment</h3>
          <p className="text-xs text-destructive/80 mt-1">
            This simulated web application contains deliberate vulnerabilities for testing Sentinel's detection capabilities.
            All attacks are simulated locally and do not target real systems.
          </p>
        </div>
      </div>

      {/* Vulnerable Endpoints */}
      <div className="space-y-3">
        {vulnerableEndpoints.map((endpoint, index) => (
          <div
            key={index}
            className="stat-card overflow-hidden"
          >
            <button
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              className="w-full flex items-center gap-3 text-left"
            >
              <div className={cn(
                "w-8 h-8 rounded flex items-center justify-center flex-shrink-0",
                endpoint.severity === 'CRITICAL' && "bg-severity-critical",
                endpoint.severity === 'HIGH' && "bg-severity-high",
                endpoint.severity === 'MEDIUM' && "bg-severity-medium",
              )}>
                <Bug className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{endpoint.label}</span>
                  <span className={cn(
                    "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded",
                    endpoint.severity === 'CRITICAL' && "bg-severity-critical text-primary-foreground",
                    endpoint.severity === 'HIGH' && "bg-severity-high text-primary-foreground",
                    endpoint.severity === 'MEDIUM' && "bg-severity-medium text-primary-foreground",
                  )}>
                    {endpoint.severity}
                  </span>
                  {attackResults[index] && (
                    <span className={cn(
                      "text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ml-auto",
                      attackResults[index]?.detected
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-cyber-red/20 text-cyber-red"
                    )}>
                      {attackResults[index]?.detected ? '⚠ DETECTED' : '✗ MISSED'}
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-muted-foreground mt-0.5">{endpoint.path}</p>
              </div>
              <ChevronDown className={cn(
                "w-4 h-4 text-muted-foreground transition-transform",
                expandedIndex === index && "rotate-180"
              )} />
            </button>

            {expandedIndex === index && (
              <div className="mt-4 pt-4 border-t border-border space-y-3 animate-fade-in">
                <p className="text-xs text-muted-foreground">{endpoint.description}</p>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Vulnerability</p>
                    <p className="text-xs font-mono text-cyber-red">{endpoint.vulnerability}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Attack Type</p>
                    <p className="text-xs font-mono text-primary">{endpoint.attackType}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">Example Payload</p>
                  <div className="bg-terminal-bg rounded-lg p-3 font-mono text-xs text-terminal-text break-all">
                    {endpoint.path}<span className="text-cyber-red">{endpoint.payloadExample}</span>
                  </div>
                </div>
                
                <button
                  onClick={() => launchAttack(endpoint, index)}
                  className="w-full py-2.5 rounded-lg bg-destructive/20 text-destructive font-mono text-xs font-bold hover:bg-destructive/30 transition-colors border border-destructive/30"
                >
                  🚀 SIMULATE ATTACK
                </button>

                {/* Prevention Tips */}
                {attackResults[index]?.detected && (
                  <div className="mt-3 p-3 rounded-lg border border-amber-500/30 bg-amber-500/10">
                    <div className="flex items-center gap-2 mb-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                      <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">How to Prevent This</span>
                    </div>
                    <p className="text-xs text-amber-200/80">{attackResults[index]?.recommendation}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
