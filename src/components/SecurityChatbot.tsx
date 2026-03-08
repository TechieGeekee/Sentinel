import { useState, useRef, useEffect, useCallback } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Bot, Send, X, MessageCircle, Shield, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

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

  // Flush remaining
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

export function SecurityChatbot() {
  const { stats, attackLogs } = useSecurityContext();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "👋 I'm **Sentinel AI** — your all-purpose assistant. Ask me anything! Security, coding, math, science, or just chat. I'm powered by real AI, not canned responses.",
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

    // Build context for AI including security stats
    const contextMsg = {
      role: 'user' as const,
      content: `[CONTEXT — current Sentinel dashboard stats, do not repeat this verbatim, use it to inform your answers if relevant:
Threat Level: ${stats.threatLevel}, Total Attacks: ${stats.totalAttacks}, Blocked: ${stats.blockedAttacks}, Top attack types: ${JSON.stringify(stats.attacksByType)}, Top IPs: ${stats.topSourceIPs?.slice(0, 3).map((ip: any) => ip.ip).join(', ') || 'none'}]

${input.trim()}`,
    };

    // Collect conversation history (skip welcome, alerts, and context)
    const history = messages
      .filter(m => m.id !== 'welcome' && !m.id.startsWith('alert-'))
      .map(m => ({ role: m.role, content: m.content }));

    let assistantContent = '';

    const updateAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.id.startsWith('stream-')) {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: assistantContent } : m
          );
        }
        return [
          ...prev,
          { id: `stream-${Date.now()}`, role: 'assistant' as const, content: assistantContent, timestamp: new Date() },
        ];
      });
    };

    try {
      await streamChat({
        messages: [...history, contextMsg],
        onDelta: updateAssistant,
        onDone: () => setIsTyping(false),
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
  }, [input, isTyping, messages, stats, attackLogs]);

  const quickQuestions = [
    'Show threat summary',
    'What is SQL injection?',
    'Explain quantum computing',
    'Write a Python script',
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
                <p className="text-[10px] font-mono text-muted-foreground">Powered by Gemini • Ask anything</p>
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
                    // Bold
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
                placeholder="Ask anything..."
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
