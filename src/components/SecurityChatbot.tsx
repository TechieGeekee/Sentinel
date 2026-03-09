import { useState, useRef, useEffect, useCallback } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Bot, Send, X, MessageCircle, Shield, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

const ACTION_REGEX = /\[ACTION:([A-Z_]+)\]/g;

const NAV_MAP: Record<string, string> = {
  NAV_DASHBOARD: '/',
  NAV_ANALYTICS: '/analytics',
  NAV_ATTACKS: '/attacks',
  NAV_ANALYZE: '/analyze',
  NAV_THREAT_INTEL: '/threat-intel',
  NAV_VULNERABLE: '/vulnerable',
};

async function streamChat({
  messages,
  onDelta,
  onDone,
  onError,
}: {
  messages: { role: string; content: string }[];
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (error: string) => void;
}) {
  const resp = await fetch(CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages }),
  });

  if (!resp.ok) {
    const data = await resp.json().catch(() => ({ error: 'Request failed' }));
    onError(data.error || `Error ${resp.status}`);
    return;
  }

  if (!resp.body) {
    onError('No response body');
    return;
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let newlineIndex: number;
    while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
      let line = buffer.slice(0, newlineIndex);
      buffer = buffer.slice(newlineIndex + 1);

      if (line.endsWith('\r')) line = line.slice(0, -1);
      if (line.startsWith(':') || line.trim() === '') continue;
      if (!line.startsWith('data: ')) continue;

      const jsonStr = line.slice(6).trim();
      if (jsonStr === '[DONE]') {
        onDone();
        return;
      }

      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch {
        buffer = line + '\n' + buffer;
        break;
      }
    }
  }

  if (buffer.trim()) {
    for (let raw of buffer.split('\n')) {
      if (!raw) continue;
      if (raw.endsWith('\r')) raw = raw.slice(0, -1);
      if (!raw.startsWith('data: ')) continue;
      const jsonStr = raw.slice(6).trim();
      if (jsonStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) onDelta(content);
      } catch { /* ignore */ }
    }
  }

  onDone();
}

function stripActions(text: string): string {
  return text.replace(ACTION_REGEX, '').replace(/\n{3,}/g, '\n\n').trim();
}

function extractActions(text: string): string[] {
  const actions: string[] = [];
  let match;
  while ((match = ACTION_REGEX.exec(text)) !== null) {
    actions.push(match[1]);
  }
  return actions;
}

export function SecurityChatbot() {
  const { stats, attackLogs, isMonitoring, toggleMonitoring, clearLogs, exportLogs } = useSecurityContext();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "👋 I'm **Sentinel AI** — your all-purpose assistant. Ask me anything! I can also control the dashboard — try \"switch to dark mode\" or \"start monitoring\".",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingActionsRef = useRef<string[]>([]);

  const executeActions = useCallback((actions: string[]) => {
    for (const action of actions) {
      switch (action) {
        case 'SET_THEME_DARK':
          if (theme === 'light') toggleTheme();
          break;
        case 'SET_THEME_LIGHT':
          if (theme === 'dark') toggleTheme();
          break;
        case 'TOGGLE_THEME':
          toggleTheme();
          break;
        case 'START_MONITORING':
          if (!isMonitoring) toggleMonitoring();
          break;
        case 'STOP_MONITORING':
          if (isMonitoring) toggleMonitoring();
          break;
        case 'TOGGLE_MONITORING':
          toggleMonitoring();
          break;
        case 'CLEAR_LOGS':
          clearLogs();
          break;
        case 'EXPORT_JSON':
          exportLogs('json');
          break;
        case 'EXPORT_CSV':
          exportLogs('csv');
          break;
        default:
          if (action in NAV_MAP) {
            const path = NAV_MAP[action];
            window.history.pushState({}, '', path);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
          break;
      }
    }
  }, [theme, toggleTheme, isMonitoring, toggleMonitoring, clearLogs, exportLogs]);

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
          content: `🚨 **Real-time Alert!** New ${newAttack.severity} attack detected!\n\n- **Type:** ${newAttack.attackType}\n- **Source:** \`${newAttack.sourceIP}\`\n\n🛡️ **How to Prevent:**\n${newAttack.recommendation}`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, alertMsg]);
      }
    }
    lastAlertCount.current = attackLogs.length;
  }, [attackLogs.length, isOpen]);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Build context for AI including current app state
    const contextMsg = {
      role: 'user' as const,
      content: `[CONTEXT — current app state, do NOT repeat verbatim:
Theme: ${theme}, Monitoring: ${isMonitoring ? 'ON' : 'OFF'}, Threat Level: ${stats.threatLevel}, Total Attacks: ${stats.totalAttacks}, Top types: ${JSON.stringify(stats.attacksByType)}, Top IPs: ${stats.topSourceIPs?.slice(0, 3).map((ip: any) => ip.ip).join(', ') || 'none'}]

${input.trim()}`,
    };

    const history = messages
      .filter(m => m.id !== 'welcome' && !m.id.startsWith('alert-'))
      .map(m => ({ role: m.role, content: m.content }));

    let rawContent = '';
    pendingActionsRef.current = [];

    const updateAssistant = (chunk: string) => {
      rawContent += chunk;
      const displayContent = stripActions(rawContent);
      
      // Collect actions as they stream in
      const actions = extractActions(rawContent);
      pendingActionsRef.current = actions;

      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.id.startsWith('stream-')) {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: displayContent } : m
          );
        }
        return [
          ...prev,
          { id: `stream-${Date.now()}`, role: 'assistant' as const, content: displayContent, timestamp: new Date() },
        ];
      });
    };

    try {
      await streamChat({
        messages: [...history, contextMsg],
        onDelta: updateAssistant,
        onDone: () => {
          setIsTyping(false);
          // Execute all collected actions after stream completes
          if (pendingActionsRef.current.length > 0) {
            setTimeout(() => executeActions(pendingActionsRef.current), 300);
          }
        },
        onError: (error) => {
          setMessages(prev => [
            ...prev,
            {
              id: `error-${Date.now()}`,
              role: 'assistant',
              content: `⚠️ ${error}`,
              timestamp: new Date(),
            },
          ]);
          setIsTyping(false);
        },
      });
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: '⚠️ Failed to connect to AI. Please try again.',
          timestamp: new Date(),
        },
      ]);
      setIsTyping(false);
    }
  }, [input, isTyping, messages, stats, attackLogs, theme, isMonitoring, executeActions]);

  const quickQuestions = [
    'Start monitoring',
    'Switch to dark mode',
    'Show threat summary',
    'Go to analytics',
  ];

  return (
    <>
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
                <p className="text-[10px] font-mono text-muted-foreground">Agentic AI • Controls your dashboard</p>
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
            {isTyping && messages[messages.length - 1]?.role !== 'assistant' && (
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
                  onClick={() => setInput(q)}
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
                placeholder="Ask anything or give a command..."
                className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 disabled:opacity-30 transition-all"
              >
                {isTyping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
