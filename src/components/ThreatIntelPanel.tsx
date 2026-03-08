import { useState, useCallback } from 'react';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Brain, Loader2, FileText, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

export function ThreatIntelPanel() {
  const { stats, attackLogs } = useSecurityContext();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'analysis' | 'report'>('analysis');

  const runAnalysis = useCallback(async () => {
    setIsLoading(true);
    setAnalysis(null);

    const prompt = mode === 'analysis'
      ? `Analyze the following attack data from our security dashboard and provide:
1. **Threat Pattern Analysis** — What patterns do you see?
2. **Risk Assessment** — Current risk level and why
3. **Predicted Next Attacks** — Based on patterns, what attacks might come next?
4. **Top Recommendations** — Prioritized actions to take

Dashboard Data:
- Total Attacks: ${stats.totalAttacks}
- Threat Level: ${stats.threatLevel}
- Attack Types: ${JSON.stringify(stats.attacksByType)}
- Severity Breakdown: ${JSON.stringify(stats.attacksBySeverity)}
- Top Source IPs: ${stats.topSourceIPs.map(ip => `${ip.ip} (${ip.count} attacks)`).join(', ') || 'None'}
- Recent attacks: ${attackLogs.slice(0, 10).map(l => `${l.attackType} from ${l.sourceIP} [${l.severity}]`).join('; ') || 'None'}`

      : `Generate a formal **Security Incident Report** based on this data:

**Report Format:**
1. Executive Summary
2. Timeline of Events
3. Attack Vectors Identified (with MITRE ATT&CK references)
4. Impact Assessment
5. Indicators of Compromise (IOCs)
6. Remediation Steps
7. Lessons Learned

Data:
- Total Attacks: ${stats.totalAttacks}
- Threat Level: ${stats.threatLevel}
- Attack Types: ${JSON.stringify(stats.attacksByType)}
- Severity: ${JSON.stringify(stats.attacksBySeverity)}
- Top IPs: ${stats.topSourceIPs.map(ip => `${ip.ip} (${ip.count})`).join(', ') || 'None'}
- Recent: ${attackLogs.slice(0, 15).map(l => `[${l.timestamp.toISOString()}] ${l.attackType} from ${l.sourceIP} -> ${l.targetURL}`).join('\n') || 'None'}`;

    try {
      const { data, error } = await supabase.functions.invoke('chat', {
        body: {
          messages: [{ role: 'user', content: prompt }],
        },
      });

      if (error) throw error;

      // Handle streaming response
      if (data instanceof ReadableStream) {
        const reader = data.getReader();
        const decoder = new TextDecoder();
        let result = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const text = decoder.decode(value, { stream: true });
          
          for (const line of text.split('\n')) {
            if (!line.startsWith('data: ')) continue;
            const json = line.slice(6).trim();
            if (json === '[DONE]') continue;
            try {
              const parsed = JSON.parse(json);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                result += content;
                setAnalysis(result);
              }
            } catch { /* partial */ }
          }
        }
      } else if (typeof data === 'string') {
        // Try parsing as SSE
        let result = '';
        for (const line of data.split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') continue;
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) result += content;
          } catch { /* partial */ }
        }
        setAnalysis(result || 'No analysis available.');
      }
    } catch (err) {
      setAnalysis('⚠️ Failed to generate analysis. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [stats, attackLogs, mode]);

  return (
    <div className="space-y-4">
      {/* Mode Selector */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setMode('analysis')}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono transition-all",
            mode === 'analysis' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <Brain className="w-3.5 h-3.5" /> Threat Analysis
        </button>
        <button
          onClick={() => setMode('report')}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono transition-all",
            mode === 'report' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <FileText className="w-3.5 h-3.5" /> Incident Report
        </button>
      </div>

      {/* Generate Button */}
      <button
        onClick={runAnalysis}
        disabled={isLoading || stats.totalAttacks === 0}
        className={cn(
          "w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all",
          "bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        )}
      >
        {isLoading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing with AI...</>
        ) : (
          <><RefreshCw className="w-4 h-4" /> {mode === 'analysis' ? 'Run AI Threat Analysis' : 'Generate Incident Report'}</>
        )}
      </button>

      {stats.totalAttacks === 0 && (
        <p className="text-xs text-muted-foreground text-center">Perform attacks on the test site first to generate analysis data.</p>
      )}

      {/* Results */}
      {analysis && (
        <div className="bg-muted/30 rounded-xl border border-border p-5 animate-fade-in">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {analysis.split('\n').map((line, i) => {
              if (line.startsWith('# ')) return <h2 key={i} className="text-lg font-bold text-foreground mt-4 mb-2">{line.slice(2)}</h2>;
              if (line.startsWith('## ')) return <h3 key={i} className="text-base font-bold text-foreground mt-3 mb-1">{line.slice(3)}</h3>;
              if (line.startsWith('### ')) return <h4 key={i} className="text-sm font-bold text-foreground mt-2 mb-1">{line.slice(4)}</h4>;
              if (line.startsWith('- ')) return <li key={i} className="text-xs text-foreground ml-4 list-disc">{renderMarkdown(line.slice(2))}</li>;
              if (line.match(/^\d+\./)) return <li key={i} className="text-xs text-foreground ml-4 list-decimal">{renderMarkdown(line.replace(/^\d+\.\s*/, ''))}</li>;
              if (line.trim() === '') return <br key={i} />;
              return <p key={i} className="text-xs text-foreground leading-relaxed">{renderMarkdown(line)}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function renderMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={i} className="font-bold text-primary">{part.slice(2, -2)}</strong>
      : <span key={i}>{part}</span>
  );
}
