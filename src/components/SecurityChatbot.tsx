import { useState, useRef, useEffect } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Bot, Send, X, MessageCircle, Shield, Sparkles, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Knowledge base for the security chatbot
const SECURITY_KB: Record<string, { keywords: string[]; response: string }[]> = {
  attacks: [
    {
      keywords: ['sql injection', 'sqli', 'sql'],
      response: `**SQL Injection (SQLi)** is one of the most dangerous web vulnerabilities.\n\n🔍 **How it works:** Attackers inject malicious SQL code into input fields to manipulate database queries.\n\n🛡️ **Prevention:**\n- Use **parameterized queries** (prepared statements)\n- Implement input validation & sanitization\n- Use ORM frameworks\n- Apply least privilege to DB accounts\n- Deploy a WAF (Web Application Firewall)\n\n📊 **OWASP:** A03:2021 - Injection | **CWE:** CWE-89`,
    },
    {
      keywords: ['xss', 'cross site scripting', 'script injection'],
      response: `**Cross-Site Scripting (XSS)** allows attackers to inject malicious scripts into web pages.\n\n🔍 **Types:**\n- **Reflected XSS** - payload in URL/request\n- **Stored XSS** - payload saved in database\n- **DOM-based XSS** - client-side manipulation\n\n🛡️ **Prevention:**\n- Implement **Content Security Policy (CSP)**\n- Use output encoding/escaping\n- Sanitize HTML input with DOMPurify\n- Use HttpOnly cookies\n- Validate input on server side\n\n📊 **OWASP:** A03:2021 | **CWE:** CWE-79`,
    },
    {
      keywords: ['command injection', 'os injection', 'rce', 'remote code'],
      response: `**Command Injection** allows execution of arbitrary OS commands on the server.\n\n🔍 **How it works:** User input is passed directly to system shell commands without sanitization.\n\n🛡️ **Prevention:**\n- **Never** use shell commands with user input\n- Use language-specific safe APIs\n- Implement strict allowlists\n- Run applications in sandboxed containers\n- Use AppArmor/SELinux for defense in depth\n\n📊 **CWE:** CWE-78 | **Severity:** CRITICAL`,
    },
    {
      keywords: ['ssrf', 'server side request forgery'],
      response: `**SSRF (Server-Side Request Forgery)** tricks the server into making requests to internal resources.\n\n🔍 **Targets:** Cloud metadata endpoints (169.254.169.254), internal services, databases.\n\n🛡️ **Prevention:**\n- Whitelist allowed URLs/domains\n- Block private IP ranges (10.x, 172.16-31.x, 192.168.x)\n- Use network segmentation\n- Disable unnecessary URL schemas\n- Validate and sanitize all URL inputs\n\n📊 **OWASP:** A10:2021 | **CWE:** CWE-918`,
    },
    {
      keywords: ['directory traversal', 'path traversal', 'lfi', 'file inclusion'],
      response: `**Directory Traversal / File Inclusion** allows reading files outside the intended directory.\n\n🔍 **Common payloads:** \`../../etc/passwd\`, \`php://filter\`, null bytes (%00)\n\n🛡️ **Prevention:**\n- Use chroot jails / sandboxing\n- Validate file paths with allowlists\n- Remove \`../\` sequences recursively\n- Use canonical path comparisons\n- Disable dynamic file inclusion\n\n📊 **CWE:** CWE-22, CWE-98`,
    },
    {
      keywords: ['open redirect', 'redirect'],
      response: `**Open Redirect** forwards users to malicious external sites through unvalidated URL parameters.\n\n🛡️ **Prevention:**\n- Whitelist allowed redirect domains\n- Use relative URLs only\n- Validate redirect parameters server-side\n- Don't pass URLs as query parameters\n\n📊 **CWE:** CWE-601`,
    },
  ],
  general: [
    {
      keywords: ['what is sentinel', 'about sentinel', 'what do you do'],
      response: `**Sentinel** is a hybrid AI-powered security framework that:\n\n🔒 **Detects** URL-based attacks in real-time using pattern matching + ML feature extraction\n📊 **Monitors** traffic with live dashboards and threat analytics\n🛡️ **Blocks** malicious requests before they reach your application\n📝 **Logs** all security events for forensic analysis\n🧪 **Tests** your defenses with a built-in vulnerable test site\n\nI'm your security assistant — ask me anything about threats, prevention, or your current security posture!`,
    },
    {
      keywords: ['help', 'what can you do', 'commands'],
      response: `I can help you with:\n\n🔍 **Threat Analysis** - Ask about any attack type (SQL injection, XSS, SSRF, etc.)\n📊 **Security Status** - Current threat level, attack stats, top attackers\n🛡️ **Prevention Tips** - How to defend against specific attacks\n🧪 **Test Guidance** - How to use the vulnerable test site\n💡 **Best Practices** - Security hardening recommendations\n\nTry asking:\n- "What is SQL injection?"\n- "How's my security status?"\n- "How to prevent XSS?"\n- "Show threat summary"`,
    },
    {
      keywords: ['best practice', 'harden', 'secure', 'security tips'],
      response: `**Top Security Best Practices:**\n\n1. 🔐 **Input Validation** - Validate ALL user input on the server\n2. 🛡️ **WAF Deployment** - Use a Web Application Firewall\n3. 📜 **CSP Headers** - Implement strict Content Security Policy\n4. 🔑 **Authentication** - Use MFA, strong password policies\n5. 🔒 **HTTPS Everywhere** - Enforce TLS on all endpoints\n6. 📊 **Logging & Monitoring** - Log all security events\n7. 🔄 **Patch Management** - Keep all software updated\n8. 🏗️ **Least Privilege** - Minimize permissions everywhere\n9. 🧪 **Regular Testing** - Run penetration tests frequently\n10. 📋 **Incident Response** - Have a documented IR plan`,
    },
    {
      keywords: ['owasp', 'top 10'],
      response: `**OWASP Top 10 (2021):**\n\n1. **A01** - Broken Access Control\n2. **A02** - Cryptographic Failures\n3. **A03** - Injection (SQLi, XSS, etc.)\n4. **A04** - Insecure Design\n5. **A05** - Security Misconfiguration\n6. **A06** - Vulnerable Components\n7. **A07** - Auth & ID Failures\n8. **A08** - Software/Data Integrity Failures\n9. **A09** - Security Logging Failures\n10. **A10** - Server-Side Request Forgery\n\nSentinel primarily focuses on **A01, A03, A05, and A10**.`,
    },
  ],
};

function getContextualResponse(input: string, stats: any, attackLogs: any[]): string {
  const lower = input.toLowerCase().trim();

  // Check status/stats queries
  if (lower.match(/status|stats|summary|threat|dashboard|how.*security|overview/)) {
    const recentAttacks = attackLogs.slice(0, 5);
    const topTypes = Object.entries(stats.attacksByType || {})
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 3)
      .map(([type, count]) => `- **${type}**: ${count} attacks`)
      .join('\n');

    return `**📊 Current Security Status**\n\n` +
      `🎯 **Threat Level:** ${stats.threatLevel}\n` +
      `📈 **Total Attacks:** ${stats.totalAttacks}\n` +
      `🛡️ **Blocked:** ${stats.blockedAttacks} (${stats.totalAttacks > 0 ? Math.round((stats.blockedAttacks / stats.totalAttacks) * 100) : 0}%)\n\n` +
      `**Top Attack Types:**\n${topTypes || 'No attacks detected yet'}\n\n` +
      `**Top Attackers:**\n${stats.topSourceIPs?.slice(0, 3).map((ip: any) => `- \`${ip.ip}\` — ${ip.count} attacks`).join('\n') || 'None'}\n\n` +
      (stats.threatLevel === 'CRITICAL' || stats.threatLevel === 'HIGH'
        ? `⚠️ **Recommendation:** Your threat level is ${stats.threatLevel}. Consider blocking the top attacking IPs and reviewing your WAF rules immediately.`
        : `✅ Security posture looks manageable. Keep monitoring.`);
  }

  // Check recent attacks
  if (lower.match(/recent|latest|last|new.*attack/)) {
    const recent = attackLogs.slice(0, 5);
    if (recent.length === 0) return 'No attacks detected yet. The monitoring system is active and watching for threats.';
    const list = recent.map((a: any) =>
      `- **${a.attackType}** [${a.severity}] from \`${a.sourceIP}\` — ${a.blocked ? '✅ Blocked' : '❌ Not blocked'}`
    ).join('\n');
    return `**🔍 Last ${recent.length} Attacks:**\n\n${list}\n\nUse the Attack Logs page for full details.`;
  }

  // Check knowledge base
  for (const category of Object.values(SECURITY_KB)) {
    for (const entry of category) {
      if (entry.keywords.some(kw => lower.includes(kw))) {
        return entry.response;
      }
    }
  }

  // Check for prevention queries
  if (lower.match(/prevent|fix|stop|block|mitigat|protect|defend/)) {
    return `**🛡️ General Attack Prevention:**\n\n1. **Validate all inputs** — Never trust user data\n2. **Use parameterized queries** — Prevents injection attacks\n3. **Implement CSP** — Blocks XSS attacks\n4. **Sanitize outputs** — Encode before rendering\n5. **Rate limiting** — Slow down brute force attempts\n6. **WAF rules** — Deploy Web Application Firewall\n\nAsk about a specific attack type for targeted prevention advice!`;
  }

  // Fallback
  return `I'm Sentinel's security assistant. I can help with:\n\n- **Attack types** — "What is SQL injection?"\n- **Security status** — "Show my threat summary"\n- **Prevention** — "How to prevent XSS?"\n- **Best practices** — "Security tips"\n- **OWASP** — "OWASP Top 10"\n\nWhat would you like to know?`;
}

export function SecurityChatbot() {
  const { stats, attackLogs } = useSecurityContext();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "👋 I'm **Sentinel AI**, your security assistant. Ask me about threats, prevention strategies, or your current security status!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  // Real-time alert when new critical attacks come in
  const lastAlertCount = useRef(attackLogs.length);
  useEffect(() => {
    if (attackLogs.length > lastAlertCount.current && isOpen) {
      const newAttack = attackLogs[0];
      if (newAttack && (newAttack.severity === 'CRITICAL' || newAttack.severity === 'HIGH')) {
        const alertMsg: ChatMessage = {
          id: `alert-${Date.now()}`,
          role: 'assistant',
          content: `🚨 **Real-time Alert!** New ${newAttack.severity} attack detected!\n\n- **Type:** ${newAttack.attackType}\n- **Source:** \`${newAttack.sourceIP}\`\n- **Status:** ${newAttack.blocked ? '✅ Blocked' : '⚠️ Not blocked'}\n\nRecommendation: Review the attack logs and consider adding \`${newAttack.sourceIP}\` to your block list.`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, alertMsg]);
      }
    }
    lastAlertCount.current = attackLogs.length;
  }, [attackLogs.length, isOpen]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate typing delay for realism
    setTimeout(() => {
      const response = getContextualResponse(input, stats, attackLogs);
      const assistantMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 600 + Math.random() * 800);
  };

  const quickQuestions = [
    'Show threat summary',
    'What is SQL injection?',
    'Security best practices',
    'Recent attacks',
  ];

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg hover:scale-105 transition-transform cyber-glow group"
        >
          <MessageCircle className="w-6 h-6 text-primary-foreground" />
          {stats.threatLevel === 'CRITICAL' || stats.threatLevel === 'HIGH' ? (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive animate-pulse" />
          ) : null}
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[400px] h-[560px] rounded-2xl border border-border bg-card shadow-2xl flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  Sentinel AI
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                </h3>
                <p className="text-[10px] font-mono text-muted-foreground">Security Assistant • Always online</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
              <div key={msg.id} className={cn('flex gap-2.5', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Shield className="w-3.5 h-3.5 text-primary" />
                  </div>
                )}
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-secondary text-foreground rounded-bl-md'
                  )}
                >
                  {msg.content.split('\n').map((line, i) => {
                    // Bold
                    let processed: React.ReactNode = line;
                    const parts = line.split(/(\*\*[^*]+\*\*)/g);
                    if (parts.length > 1) {
                      processed = parts.map((part, j) =>
                        part.startsWith('**') && part.endsWith('**') ? (
                          <strong key={j} className="font-bold">{part.slice(2, -2)}</strong>
                        ) : (
                          <span key={j}>{part}</span>
                        )
                      );
                    }
                    // Inline code
                    if (typeof processed === 'string') {
                      const codeParts = processed.split(/(`[^`]+`)/g);
                      if (codeParts.length > 1) {
                        processed = codeParts.map((part, j) =>
                          part.startsWith('`') && part.endsWith('`') ? (
                            <code key={j} className="bg-muted px-1 py-0.5 rounded text-[10px] font-mono text-primary">
                              {part.slice(1, -1)}
                            </code>
                          ) : (
                            <span key={j}>{part}</span>
                          )
                        );
                      }
                    }
                    return (
                      <span key={i}>
                        {processed}
                        {i < msg.content.split('\n').length - 1 && <br />}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="bg-secondary rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {quickQuestions.map(q => (
                <button
                  key={q}
                  onClick={() => { setInput(q); }}
                  className="text-[10px] font-mono px-2.5 py-1.5 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-border">
            <div className="flex items-center gap-2 bg-secondary/50 rounded-xl px-3 py-2 border border-border focus-within:border-primary/50 transition-colors">
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about security threats..."
                className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 disabled:opacity-30 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
