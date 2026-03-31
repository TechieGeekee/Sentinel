import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { ChevronDown, ChevronUp, Braces, BrainCircuit, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DetailsProps {
  apiResults: Record<string, any>;
  heuristics: string[];
  aiExplanation: string;
}

export function ExpandableThreatDetails({ apiResults, heuristics, aiExplanation }: DetailsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full mt-6">
      {/* AI Explanation ALWAYS visible */}
      <Card className="p-4 border-l-4 border-l-primary/50 bg-primary/5 mb-4">
        <div className="flex gap-3">
          <BrainCircuit className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-foreground mb-1">Gemini AI Assessment</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{aiExplanation}</p>
          </div>
        </div>
      </Card>

      {/* Accordion Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center gap-2 w-full py-2 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors border-t border-border border-dashed"
      >
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {isOpen ? 'Conceal Technical Telemetry' : 'View Deep Technical Details'}
      </button>

      {/* Expandable Content for "Power Users" */}
      {isOpen && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 animate-fade-in">
          <Card className="p-4 bg-terminal-bg border-border">
             <div className="flex items-center gap-2 mb-3">
                <Braces className="w-4 h-4 text-terminal-text opacity-70" />
                <h4 className="text-xs font-mono uppercase text-terminal-text opacity-70">Raw API Vectors</h4>
             </div>
             <pre className="text-[10px] font-mono text-terminal-text overflow-auto">
               {JSON.stringify(apiResults, null, 2)}
             </pre>
          </Card>
          
          <Card className="p-4 bg-muted/20 border-border">
             <div className="flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-cyber-orange" />
                <h4 className="text-xs font-mono uppercase text-muted-foreground">Triggered Heuristics</h4>
             </div>
             {heuristics.length > 0 ? (
                <ul className="space-y-2">
                  {heuristics.map(h => (
                    <li key={h} className="text-xs font-mono text-foreground flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyber-orange inline-block"></span>
                      {h.replace(/_/g, ' ')}
                    </li>
                  ))}
                </ul>
             ) : (
                <p className="text-xs font-mono text-muted-foreground italic">No heuristic flags detected.</p>
             )}
          </Card>
        </div>
      )}
    </div>
  );
}
