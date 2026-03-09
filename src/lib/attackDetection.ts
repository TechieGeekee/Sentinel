// Attack Detection Engine - Core ML and Rule-Based Detection Logic

export type AttackType = 
  | 'SQL_INJECTION'
  | 'XSS'
  | 'COMMAND_INJECTION'
  | 'DIRECTORY_TRAVERSAL'
  | 'SSRF'
  | 'FILE_INCLUSION'
  | 'LDAP_INJECTION'
  | 'XML_INJECTION'
  | 'CRLF_INJECTION'
  | 'OPEN_REDIRECT';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AttackPattern {
  type: AttackType;
  patterns: RegExp[];
  description: string;
  severity: SeverityLevel;
  cwe: string;
  owasp: string;
}

export interface DetectionResult {
  isAttack: boolean;
  attackType: AttackType | null;
  severity: SeverityLevel;
  confidence: number;
  matchedPatterns: string[];
  payload: string;
  description: string;
  recommendation: string;
  timestamp: Date;
  sourceIP?: string;
  requestMethod?: string;
  url: string;
  decodedUrl: string;
  cwe?: string;
  owasp?: string;
}

export interface AttackLog {
  id: string;
  timestamp: Date;
  attackType: AttackType;
  severity: SeverityLevel;
  sourceIP: string;
  targetURL: string;
  payload: string;
  blocked: boolean;
  confidence: number;
  userAgent?: string;
  requestMethod: string;
  recommendation: string;
}

// Comprehensive attack patterns database - XSS MUST come before SQL to properly classify script tags
export const ATTACK_PATTERNS: AttackPattern[] = [
  // XSS patterns FIRST - must be checked before SQL injection to avoid false positives
  {
    type: 'XSS',
    patterns: [
      // Script tags (highest priority for XSS detection)
      /<script[\s>]/i,
      /<\/script>/i,
      /<script\b[^>]*>[^<]*<\/script>/i,
      // JavaScript protocol
      /javascript\s*:/i,
      /vbscript\s*:/i,
      // Event handlers (onX="...")
      /\bon\w+\s*=/i,
      // Dangerous tags with event handlers
      /<img[^>]+onerror/i,
      /<img[^>]+onload/i,
      /<svg[^>]+onload/i,
      /<body[^>]+onload/i,
      /<iframe[^>]*>/i,
      /<object[^>]*>/i,
      /<embed[^>]*>/i,
      /<link[^>]+href/i,
      // CSS expressions
      /expression\s*\(/i,
      // DOM manipulation
      /document\.(cookie|domain|write)/i,
      /window\.(location|open)/i,
      // JS functions often used in XSS
      /\balert\s*\(/i,
      /\bprompt\s*\(/i,
      /\bconfirm\s*\(/i,
      /\beval\s*\(/i,
      /String\.fromCharCode/i,
      // Encoded script tags
      /%3c\s*script/i,
      /%3c\s*\/script/i,
      /&lt;\s*script/i,
      // HTML entities for XSS
      /\&#x?[0-9a-f]+;.*(<|script|alert)/i,
      // Style tag for CSS-based XSS
      /<style[^>]*>/i,
      // Data URI XSS
      /data\s*:\s*text\/html/i,
      // SVG-based XSS
      /<svg[^>]*>/i,
    ],
    description: 'Cross-Site Scripting (XSS) attempt - malicious script injection',
    severity: 'HIGH',
    cwe: 'CWE-79',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'SQL_INJECTION',
    patterns: [
      // Union-based SQL Injection (very specific)
      /union\s+(all\s+)?select/i,
      /union\s+select/i,
      // SQL keywords with context
      /'\s*(or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i,
      /"\s*(or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i,
      /'\s*or\s*'[^']*'\s*=\s*'[^']*/i,
      /"\s*or\s*"[^"]*"\s*=\s*"[^"]*/i,
      // SQL comment injection
      /'\s*--/i,
      /"\s*--/i,
      /;\s*--/i,
      // SQL commands (need SELECT/FROM context)
      /select\s+[\w\*,\s]+\s+from\s+\w+/i,
      /insert\s+into\s+\w+/i,
      /delete\s+from\s+\w+/i,
      /update\s+\w+\s+set/i,
      /drop\s+(table|database)\s+\w+/i,
      // Stored procedures
      /exec\s*\(|exec\s+\w+/i,
      /execute\s*\(/i,
      /xp_cmdshell/i,
      /sp_executesql/i,
      // Time-based blind SQLi
      /benchmark\s*\(/i,
      /sleep\s*\(\s*\d+\s*\)/i,
      /waitfor\s+delay/i,
      // Boolean-based blind SQLi
      /having\s+\d+\s*[=<>]/i,
      /group\s+by\s+\d+/i,
      /order\s+by\s+\d+--/i,
      // Common SQLi payloads
      /1\s*=\s*1\s*--/i,
      /1\s*=\s*1\s*#/i,
      // File operations in SQL
      /load_file\s*\(/i,
      /into\s+(outfile|dumpfile)/i,
      // Information schema
      /information_schema/i,
      /sys\.tables/i,
    ],
    description: 'SQL Injection attempt detected - malicious SQL code in user input',
    severity: 'CRITICAL',
    cwe: 'CWE-89',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'XSS',
    patterns: [
      // Reflected XSS
      /<script[^>]*>/i,
      /<\/script>/i,
      /javascript\s*:/i,
      /vbscript\s*:/i,
      /on\w+\s*=/i, // Event handlers
      /<img[^>]+onerror/i,
      /<img[^>]+onload/i,
      /<svg[^>]+onload/i,
      /<body[^>]+onload/i,
      /<iframe[^>]*>/i,
      /<object[^>]*>/i,
      /<embed[^>]*>/i,
      /<link[^>]+href/i,
      /expression\s*\(/i,
      /url\s*\(/i,
      /document\.(cookie|domain|write)/i,
      /window\.(location|open)/i,
      /eval\s*\(/i,
      /alert\s*\(/i,
      /prompt\s*\(/i,
      /confirm\s*\(/i,
      /String\.fromCharCode/i,
      /\&\#x?[0-9a-f]+;/i,
      /%3c\s*script/i,
      /%3c\s*\/script/i,
      /<style[^>]*>/i,
      /data\s*:\s*text\/html/i,
    ],
    description: 'Cross-Site Scripting (XSS) attempt - malicious script injection',
    severity: 'HIGH',
    cwe: 'CWE-79',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'COMMAND_INJECTION',
    patterns: [
      /;\s*(ls|dir|cat|type|more|less|head|tail|grep|find|pwd|whoami|id|uname|ifconfig|ipconfig|netstat|ps|kill|rm|del|copy|move|chmod|chown)/i,
      /\|\s*(ls|dir|cat|type|more|less|head|tail|grep|find|pwd|whoami|id|uname)/i,
      /`[^`]+`/,
      /\$\([^)]+\)/,
      /\$\{[^}]+\}/,
      /&&\s*(ls|cat|rm|wget|curl|nc|bash|sh|python|perl|ruby|php)/i,
      /\|\|\s*(ls|cat|rm|wget|curl|nc|bash|sh)/i,
      /\n\s*(ls|cat|rm|wget|curl|nc|bash|sh)/i,
      /;\s*\/bin\/(sh|bash|csh|tcsh|zsh)/i,
      /ping\s+-c\s+\d+/i,
      /nslookup\s+/i,
      /traceroute\s+/i,
      /wget\s+(http|ftp)/i,
      /curl\s+(http|ftp)/i,
      /nc\s+-[lp]/i,
      /bash\s+-[ci]/i,
      /python\s+-c/i,
      /perl\s+-e/i,
      /php\s+-r/i,
      /ruby\s+-e/i,
      /powershell/i,
      /cmd\.exe/i,
      /\/etc\/passwd/,
      /\/etc\/shadow/,
    ],
    description: 'Command Injection attempt - OS command execution through user input',
    severity: 'CRITICAL',
    cwe: 'CWE-78',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'DIRECTORY_TRAVERSAL',
    patterns: [
      /\.\.\//,
      /\.\.\\/, 
      /\.\.%2f/i,
      /\.\.%5c/i,
      /%2e%2e%2f/i,
      /%2e%2e\//i,
      /%252e%252e%252f/i,
      /\.\.%252f/i,
      /\.\.%c0%af/i,
      /\.\.%c1%9c/i,
      /\.\.%255c/i,
      /\.\./,
      /\/etc\/passwd/,
      /\/etc\/shadow/,
      /\/proc\/self/,
      /\/var\/log/,
      /c:\\windows/i,
      /c:\\winnt/i,
      /c:\\boot\.ini/i,
      /web\.config/i,
      /\.htaccess/,
      /\.htpasswd/,
      /wp-config\.php/i,
      /config\.php/i,
      /database\.yml/i,
      /\.env/,
      /\.git\//,
      /\.svn\//,
    ],
    description: 'Directory Traversal attempt - accessing files outside web root',
    severity: 'HIGH',
    cwe: 'CWE-22',
    owasp: 'A01:2021 - Broken Access Control'
  },
  {
    type: 'SSRF',
    patterns: [
      /localhost/i,
      /127\.0\.0\./,
      /0\.0\.0\.0/,
      /10\.\d{1,3}\.\d{1,3}\.\d{1,3}/,
      /172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}/,
      /192\.168\.\d{1,3}\.\d{1,3}/,
      /169\.254\.\d{1,3}\.\d{1,3}/,
      /\[::1\]/,
      /\[0:0:0:0:0:0:0:1\]/,
      /file:\/\//i,
      /dict:\/\//i,
      /gopher:\/\//i,
      /ftp:\/\//i,
      /ldap:\/\//i,
      /sftp:\/\//i,
      /tftp:\/\//i,
      /metadata\.google/i,
      /169\.254\.169\.254/,
      /metadata\.aws/i,
      /instance-data/i,
      /cloud-metadata/i,
    ],
    description: 'Server-Side Request Forgery (SSRF) - internal resource access attempt',
    severity: 'HIGH',
    cwe: 'CWE-918',
    owasp: 'A10:2021 - SSRF'
  },
  {
    type: 'FILE_INCLUSION',
    patterns: [
      /\?(file|page|path|document|include|require|load|read)=/i,
      /php:\/\/filter/i,
      /php:\/\/input/i,
      /php:\/\/data/i,
      /data:\/\//i,
      /expect:\/\//i,
      /zip:\/\//i,
      /phar:\/\//i,
      /glob:\/\//i,
      /zlib:\/\//i,
      /compress\.zlib:\/\//i,
      /\.php$/i,
      /\.asp$/i,
      /\.aspx$/i,
      /\.jsp$/i,
      /\.cgi$/i,
      /\.pl$/i,
      /allow_url_include/i,
      /allow_url_fopen/i,
      /%00/,
      /\x00/,
    ],
    description: 'File Inclusion attempt - remote/local file inclusion attack',
    severity: 'CRITICAL',
    cwe: 'CWE-98',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'LDAP_INJECTION',
    patterns: [
      /\)\(\|/,
      /\(\|/,
      /\)\(/,
      /\*\)\(/,
      /\)\(\&/,
      /\(\&/,
      /\|\(/,
      /\)\|/,
      /\*\|/,
      /admin\*/i,
      /\*\)\%00/,
    ],
    description: 'LDAP Injection attempt - directory service manipulation',
    severity: 'HIGH',
    cwe: 'CWE-90',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'XML_INJECTION',
    patterns: [
      /<!ENTITY/i,
      /<!DOCTYPE/i,
      /SYSTEM\s+[\"']/i,
      /PUBLIC\s+[\"']/i,
      /%xxe;/i,
      /file:\/\/\//,
      /expect:\/\//i,
      /php:\/\//i,
      /<!\[CDATA\[/i,
      /<!ATTLIST/i,
      /<!ELEMENT/i,
      /<!NOTATION/i,
      /xmlns:/,
      /<\?xml/i,
    ],
    description: 'XML External Entity (XXE) Injection attempt',
    severity: 'HIGH',
    cwe: 'CWE-611',
    owasp: 'A05:2017 - XXE'
  },
  {
    type: 'CRLF_INJECTION',
    patterns: [
      /%0d%0a/i,
      /%0d/i,
      /%0a/i,
      /\r\n/,
      /\r/,
      /\n/,
      /%0d%0aSet-Cookie:/i,
      /%0d%0aLocation:/i,
      /%0d%0aContent-Type:/i,
      /%0d%0aContent-Length:/i,
      /%0d%0aHTTP\/1\./i,
    ],
    description: 'CRLF Injection attempt - HTTP response splitting',
    severity: 'MEDIUM',
    cwe: 'CWE-93',
    owasp: 'A03:2021 - Injection'
  },
  {
    type: 'OPEN_REDIRECT',
    patterns: [
      /[?&](url|redirect|next|continue|return|goto|dest|destination|redir|return_url|redirect_url|redirect_uri|return_to|returnTo|rurl|target)=/i,
      /\/\/[a-zA-Z0-9][a-zA-Z0-9\-]*\.[a-zA-Z]{2,}/,
      /@[a-zA-Z0-9][a-zA-Z0-9\-]*\.[a-zA-Z]{2,}/,
      /\\\\[a-zA-Z0-9]/,
      /%2f%2f/i,
      /\/\\\//,
      /\/%09\//,
      /\/%2f/i,
    ],
    description: 'Open Redirect vulnerability - unvalidated redirect attempt',
    severity: 'MEDIUM',
    cwe: 'CWE-601',
    owasp: 'A01:2021 - Broken Access Control'
  }
];

// URL decode function (handles multiple encoding layers)
export function decodeUrl(url: string, maxIterations = 3): string {
  let decoded = url;
  let prevDecoded = '';
  let iterations = 0;
  
  while (decoded !== prevDecoded && iterations < maxIterations) {
    prevDecoded = decoded;
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      break;
    }
    iterations++;
  }
  
  return decoded;
}

// Extract features for ML-based detection
export function extractFeatures(url: string): Record<string, number> {
  const decoded = decodeUrl(url);
  
  return {
    urlLength: url.length,
    decodedLength: decoded.length,
    numSpecialChars: (url.match(/[^a-zA-Z0-9]/g) || []).length,
    numDots: (url.match(/\./g) || []).length,
    numSlashes: (url.match(/\//g) || []).length,
    numQuestionMarks: (url.match(/\?/g) || []).length,
    numEquals: (url.match(/=/g) || []).length,
    numAmpersands: (url.match(/&/g) || []).length,
    numPercent: (url.match(/%/g) || []).length,
    numSingleQuotes: (url.match(/'/g) || []).length,
    numDoubleQuotes: (url.match(/\"/g) || []).length,
    numParentheses: (url.match(/[()]/g) || []).length,
    numAngleBrackets: (url.match(/[<>]/g) || []).length,
    numSemicolons: (url.match(/;/g) || []).length,
    numPipes: (url.match(/\|/g) || []).length,
    numBackslashes: (url.match(/\\/g) || []).length,
    hasScript: decoded.toLowerCase().includes('script') ? 1 : 0,
    hasUnion: decoded.toLowerCase().includes('union') ? 1 : 0,
    hasSelect: decoded.toLowerCase().includes('select') ? 1 : 0,
    hasDotDot: decoded.includes('..') ? 1 : 0,
    hasLocalhost: decoded.toLowerCase().includes('localhost') ? 1 : 0,
    entropy: calculateEntropy(url),
    paramCount: (url.match(/[?&][^&]+=/g) || []).length,
  };
}

// Calculate Shannon entropy
function calculateEntropy(str: string): number {
  const freq: Record<string, number> = {};
  for (const char of str) {
    freq[char] = (freq[char] || 0) + 1;
  }
  
  let entropy = 0;
  const len = str.length;
  for (const char in freq) {
    const p = freq[char] / len;
    entropy -= p * Math.log2(p);
  }
  
  return Math.round(entropy * 100) / 100;
}

// Calculate confidence based on features and pattern matches
function calculateConfidence(
  features: Record<string, number>,
  patternMatches: number,
  attackType: AttackType
): number {
  let confidence = 0;
  
  // Base confidence from pattern matches
  confidence += Math.min(patternMatches * 15, 50);
  
  // Feature-based confidence adjustments
  if (features.entropy > 4) confidence += 10;
  if (features.numSpecialChars > 10) confidence += 10;
  if (features.numPercent > 5) confidence += 10;
  
  // Attack-specific adjustments
  switch (attackType) {
    case 'SQL_INJECTION':
      if (features.hasUnion || features.hasSelect) confidence += 15;
      if (features.numSingleQuotes > 0) confidence += 10;
      break;
    case 'XSS':
      if (features.hasScript) confidence += 20;
      if (features.numAngleBrackets > 0) confidence += 15;
      break;
    case 'DIRECTORY_TRAVERSAL':
      if (features.hasDotDot) confidence += 20;
      if (features.numSlashes > 5) confidence += 10;
      break;
    case 'SSRF':
      if (features.hasLocalhost) confidence += 25;
      break;
  }
  
  return Math.min(Math.max(confidence, 0), 100);
}

// Get recommendation based on attack type
function getRecommendation(attackType: AttackType): string {
  const recommendations: Record<AttackType, string> = {
    SQL_INJECTION: 'Use parameterized queries, input validation, and Web Application Firewall (WAF) rules.',
    XSS: 'Implement Content Security Policy (CSP), sanitize user inputs, and use output encoding.',
    COMMAND_INJECTION: 'Avoid shell commands with user input, use safe APIs, implement strict input validation.',
    DIRECTORY_TRAVERSAL: 'Validate file paths, use chroot jails, implement proper access controls.',
    SSRF: 'Whitelist allowed URLs, block internal IP ranges, use network segmentation.',
    FILE_INCLUSION: 'Disable dynamic file inclusion, use whitelists for allowed files, sanitize paths.',
    LDAP_INJECTION: 'Use parameterized LDAP queries, escape special characters, validate input format.',
    XML_INJECTION: 'Disable external entity processing, use safe XML parsers, validate XML input.',
    CRLF_INJECTION: 'Strip CR/LF characters from input, encode output properly, validate headers.',
    OPEN_REDIRECT: 'Whitelist redirect destinations, use relative URLs, validate redirect parameters.',
  };
  
  return recommendations[attackType] || 'Implement input validation and security best practices.';
}

// Main detection function - prioritizes by confidence and match count
export function detectAttack(
  url: string,
  sourceIP?: string,
  requestMethod: string = 'GET',
  headers?: Record<string, string>
): DetectionResult {
  const decodedUrl = decodeUrl(url);
  const features = extractFeatures(url);
  
  let bestResult: DetectionResult | null = null;
  let bestScore = -1;
  const severityScore: Record<SeverityLevel, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
  
  for (const pattern of ATTACK_PATTERNS) {
    const matchedPatterns: string[] = [];
    
    for (const regex of pattern.patterns) {
      // Check both original and decoded URL
      if (regex.test(url) || regex.test(decodedUrl)) {
        matchedPatterns.push(regex.source);
      }
    }
    
    if (matchedPatterns.length > 0) {
      const confidence = calculateConfidence(features, matchedPatterns.length, pattern.type);
      
      // Score = confidence * 0.4 + match count * 10 + severity * 5
      // This prioritizes attacks with more specific matches
      const score = confidence * 0.4 + matchedPatterns.length * 10 + severityScore[pattern.severity] * 5;
      
      const result: DetectionResult = {
        isAttack: true,
        attackType: pattern.type,
        severity: pattern.severity,
        confidence,
        matchedPatterns,
        payload: decodedUrl,
        description: pattern.description,
        recommendation: getRecommendation(pattern.type),
        timestamp: new Date(),
        sourceIP,
        requestMethod,
        url,
        decodedUrl,
        cwe: pattern.cwe,
        owasp: pattern.owasp,
      };
      
      // Keep the result with highest score (more specific matches win)
      if (score > bestScore) {
        bestScore = score;
        bestResult = result;
      }
    }
  }
  
  if (bestResult) {
    return bestResult;
  }
  
  // No attack detected
  return {
    isAttack: false,
    attackType: null,
    severity: 'LOW',
    confidence: 0,
    matchedPatterns: [],
    payload: '',
    description: 'No malicious patterns detected',
    recommendation: 'Request appears safe',
    timestamp: new Date(),
    sourceIP,
    requestMethod,
    url,
    decodedUrl,
  };
}

// Generate unique ID for attack logs
export function generateAttackId(): string {
  return `ATK-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

// Format attack log entry
export function createAttackLog(
  detection: DetectionResult,
  userAgent?: string
): AttackLog | null {
  if (!detection.isAttack || !detection.attackType) {
    return null;
  }
  
  return {
    id: generateAttackId(),
    timestamp: detection.timestamp,
    attackType: detection.attackType,
    severity: detection.severity,
    sourceIP: detection.sourceIP || 'Unknown',
    targetURL: detection.url,
    payload: detection.payload,
    blocked: true,
    confidence: detection.confidence,
    userAgent,
    requestMethod: detection.requestMethod || 'GET',
    recommendation: detection.recommendation,
  };
}

// Export attack statistics
export function calculateAttackStats(logs: AttackLog[]): {
  total: number;
  blocked: number;
  byType: Record<AttackType, number>;
  bySeverity: Record<SeverityLevel, number>;
  recentAttacks: AttackLog[];
} {
  const byType: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  
  for (const log of logs) {
    byType[log.attackType] = (byType[log.attackType] || 0) + 1;
    bySeverity[log.severity] = (bySeverity[log.severity] || 0) + 1;
  }
  
  return {
    total: logs.length,
    blocked: logs.filter(l => l.blocked).length,
    byType: byType as Record<AttackType, number>,
    bySeverity: bySeverity as Record<SeverityLevel, number>,
    recentAttacks: logs.slice(-10).reverse(),
  };
}
