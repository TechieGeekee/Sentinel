/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Code, 
  Eye, 
  Activity, 
  Terminal, 
  AlertTriangle, 
  CheckCircle2, 
  Upload, 
  FileCode, 
  Cpu,
  RefreshCw,
  Search,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { analyzeCode, verifyMedia, checkMisinformation } from './services/gemini';

// --- Types ---
type Tab = 'code' | 'media' | 'threats' | 'factcheck';

interface ThreatEvent {
  id: string;
  timestamp: string;
  type: 'intrusion' | 'vulnerability' | 'deepfake' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
}

// --- Components ---

const Header = () => (
  <header className="border-b border-line p-4 flex items-center justify-between bg-bg/80 backdrop-blur-md sticky top-0 z-50">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-accent/20 rounded flex items-center justify-center border border-accent/50">
        <Shield className="text-accent w-6 h-6" />
      </div>
      <div>
        <h1 className="text-xl font-bold tracking-tighter uppercase italic">Sentinel AI</h1>
        <p className="text-[10px] font-mono text-accent/70 uppercase tracking-widest">Advanced Security Platform v2.4.0</p>
      </div>
    </div>
    <div className="flex items-center gap-6 text-[11px] font-mono uppercase tracking-wider text-ink/50">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        System Online
      </div>
      <div className="hidden md:block">
        Node: ASIA-EAST-01
      </div>
      <div className="hidden md:block">
        {new Date().toISOString().split('T')[0]}
      </div>
    </div>
  </header>
);

const Sidebar = ({ activeTab, setActiveTab }: { activeTab: Tab, setActiveTab: (t: Tab) => void }) => {
  const menuItems = [
    { id: 'code', icon: Code, label: 'Code Analysis' },
    { id: 'media', icon: Eye, label: 'Media Verifier' },
    { id: 'factcheck', icon: Globe, label: 'Fact Checker' },
    { id: 'threats', icon: Activity, label: 'Threat Monitor' },
  ];

  return (
    <aside className="w-64 border-r border-line hidden lg:flex flex-col bg-bg/50">
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as Tab)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group",
              activeTab === item.id 
                ? "bg-accent/10 text-accent border border-accent/20" 
                : "text-ink/60 hover:bg-line hover:text-ink"
            )}
          >
            <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-accent" : "group-hover:text-ink")} />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-line">
        <div className="bg-line/50 rounded-lg p-3 space-y-2">
          <div className="flex justify-between text-[10px] font-mono uppercase text-ink/40">
            <span>CPU Load</span>
            <span>12%</span>
          </div>
          <div className="h-1 bg-bg rounded-full overflow-hidden">
            <div className="h-full bg-accent w-[12%]" />
          </div>
          <div className="flex justify-between text-[10px] font-mono uppercase text-ink/40">
            <span>Memory</span>
            <span>4.2GB</span>
          </div>
          <div className="h-1 bg-bg rounded-full overflow-hidden">
            <div className="h-full bg-accent w-[45%]" />
          </div>
        </div>
      </div>
    </aside>
  );
};

const CodeAnalyzer = ({ onReport }: { onReport: (sev: ThreatEvent['severity'], msg: string) => void }) => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    setIsAnalyzing(true);
    setResult(null);
    try {
      const report = await analyzeCode(code, language);
      setResult(report || 'No vulnerabilities detected.');
      
      // Extract severity for reporting
      const severityMatch = report?.match(/Severity:\s*(Low|Medium|High|Critical)/i);
      const severity = (severityMatch ? severityMatch[1].toLowerCase() : 'medium') as ThreatEvent['severity'];
      
      onReport(severity, `Code Audit Complete: ${language.toUpperCase()} file analyzed.`);
    } catch (error) {
      console.error(error);
      setResult('Analysis failed. Please check your connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Code Vulnerability Analysis</h2>
          <p className="text-ink/60 text-sm">Static analysis for OWASP Top 10 and common security pitfalls.</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-line border border-line rounded px-3 py-1 text-xs font-mono focus:outline-none focus:border-accent"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="go">Go</option>
          </select>
          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing || !code.trim()}
            className="bg-accent text-bg px-4 py-1 rounded text-xs font-bold uppercase tracking-wider hover:bg-accent/90 disabled:opacity-50 flex items-center gap-2"
          >
            {isAnalyzing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Terminal className="w-3 h-3" />}
            {isAnalyzing ? 'Analyzing...' : 'Run Scan'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-250px)]">
        <div className="flex flex-col border border-line rounded-xl overflow-hidden bg-bg/50">
          <div className="bg-line/50 px-4 py-2 border-b border-line flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink/40">Source Input</span>
            <FileCode className="w-3 h-3 text-ink/40" />
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your source code here for security audit..."
            className="flex-1 p-4 bg-transparent font-mono text-sm resize-none focus:outline-none text-accent/90"
          />
        </div>

        <div className="flex flex-col border border-line rounded-xl overflow-hidden bg-bg/50">
          <div className="bg-line/50 px-4 py-2 border-b border-line flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink/40">Audit Report</span>
            <Search className="w-3 h-3 text-ink/40" />
          </div>
          <div className="flex-1 p-6 overflow-y-auto prose prose-invert prose-sm max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-accent">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-50">
                <Cpu className="w-12 h-12 animate-pulse text-accent" />
                <p className="font-mono text-xs animate-pulse">Processing AST and checking vulnerability patterns...</p>
              </div>
            ) : result ? (
              <Markdown>{result}</Markdown>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-ink/20 italic">
                <Shield className="w-12 h-12 mb-4" />
                <p>Awaiting scan initialization...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MediaVerifier = ({ onReport }: { onReport: (sev: ThreatEvent['severity'], msg: string) => void }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
      setResult(null);
    }
  };

  const handleVerify = async () => {
    if (!preview || !file) return;
    setIsVerifying(true);
    setResult(null);
    try {
      const report = await verifyMedia(preview, file.type);
      setResult(report || 'Verification complete.');

      // Extract conclusion for reporting
      const isSuspicious = report?.toLowerCase().includes('suspicious') || report?.toLowerCase().includes('manipulated');
      if (isSuspicious) {
        onReport('high', `Deepfake Alert: Suspicious media detected in ${file.name}`);
      } else {
        onReport('low', `Media Verified: ${file.name} appears authentic.`);
      }
    } catch (error) {
      console.error(error);
      setResult('Verification failed. Media analysis error.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Media Authenticity Verifier</h2>
        <p className="text-ink/60 text-sm">Deepfake detection using multimodal AI analysis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed border-line rounded-xl h-80 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-accent/50 hover:bg-accent/5",
              preview && "border-solid border-accent/20"
            )}
          >
            {preview ? (
              <div className="relative w-full h-full p-4">
                {file?.type.startsWith('image/') ? (
                  <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-line/30 rounded-lg">
                    <FileCode className="w-12 h-12 text-accent" />
                    <span className="ml-3 font-mono text-xs">{file?.name}</span>
                  </div>
                )}
                <button 
                  onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
                  className="absolute top-6 right-6 bg-danger/20 text-danger p-2 rounded-full hover:bg-danger/40"
                >
                  <AlertTriangle className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 text-ink/20 mb-4" />
                <p className="text-sm text-ink/40">Drop media file or click to upload</p>
                <p className="text-[10px] text-ink/20 mt-1 uppercase font-mono tracking-widest">JPG, PNG, MP4, MP3</p>
              </>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*,audio/*" />
          </div>
          
          <button 
            onClick={handleVerify}
            disabled={isVerifying || !preview}
            className="w-full bg-accent text-bg py-3 rounded-xl font-bold uppercase tracking-widest hover:bg-accent/90 disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {isVerifying ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Eye className="w-5 h-5" />}
            {isVerifying ? 'Analyzing Media...' : 'Verify Authenticity'}
          </button>
        </div>

        <div className="border border-line rounded-xl bg-bg/50 flex flex-col h-80 lg:h-auto">
          <div className="bg-line/50 px-4 py-2 border-b border-line flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-ink/40">Analysis Results</span>
            <Activity className="w-3 h-3 text-ink/40" />
          </div>
          <div className="flex-1 p-6 overflow-y-auto prose prose-invert prose-sm max-w-none">
            {isVerifying ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-50">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-accent/20 rounded-full" />
                  <div className="absolute inset-0 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                </div>
                <p className="font-mono text-xs">Scanning for GAN artifacts and metadata anomalies...</p>
              </div>
            ) : result ? (
              <Markdown>{result}</Markdown>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-ink/20 italic">
                <CheckCircle2 className="w-12 h-12 mb-4" />
                <p>Upload media to begin verification</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ThreatMonitor = ({ threats }: { threats: ThreatEvent[] }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Real-Time Threat Monitor</h2>
          <p className="text-ink/60 text-sm">Live feed of security events and AI detection alerts.</p>
        </div>
        <div className="flex gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">1,242</div>
            <div className="text-[10px] font-mono uppercase text-ink/40">Scans/Hr</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-danger">12</div>
            <div className="text-[10px] font-mono uppercase text-ink/40">Critical</div>
          </div>
        </div>
      </div>

      <div className="border border-line rounded-xl overflow-hidden bg-bg/50">
        <div className="bg-line/50 px-4 py-2 border-b border-line grid grid-cols-[100px_120px_100px_1fr] text-[10px] font-mono uppercase tracking-widest text-ink/40">
          <span>Timestamp</span>
          <span>Event Type</span>
          <span>Severity</span>
          <span>Message</span>
        </div>
        <div className="divide-y divide-line max-h-[calc(100vh-300px)] overflow-y-auto font-mono text-xs">
          <AnimatePresence initial={false}>
            {threats.map((threat) => (
              <motion.div
                key={threat.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="grid grid-cols-[100px_120px_100px_1fr] p-4 items-center hover:bg-line/30 transition-colors"
              >
                <span className="text-ink/40">{threat.timestamp}</span>
                <span className="flex items-center gap-2">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    threat.type === 'intrusion' ? 'bg-danger' : 
                    threat.type === 'vulnerability' ? 'bg-warning' : 
                    threat.type === 'deepfake' ? 'bg-accent' : 'bg-ink/40'
                  )} />
                  {threat.type.toUpperCase()}
                </span>
                <span className={cn(
                  "font-bold",
                  threat.severity === 'critical' ? 'text-danger' :
                  threat.severity === 'high' ? 'text-danger/70' :
                  threat.severity === 'medium' ? 'text-warning' : 'text-ink/40'
                )}>
                  {threat.severity.toUpperCase()}
                </span>
                <span className="truncate">{threat.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const FactChecker = () => {
  const [claim, setClaim] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleCheck = async () => {
    if (!claim.trim()) return;
    setIsChecking(true);
    setResult(null);
    try {
      const report = await checkMisinformation(claim);
      setResult(report || 'No information found.');
    } catch (error) {
      console.error(error);
      setResult('Verification failed. Search engine error.');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Fact Checker & Misinformation Detection</h2>
        <p className="text-ink/60 text-sm">Verify claims and news using real-time search grounding.</p>
      </div>

      <div className="flex flex-col border border-line rounded-xl overflow-hidden bg-bg/50">
        <div className="p-4 space-y-4">
          <div className="relative">
            <input
              type="text"
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="Enter a claim, news headline, or statement to verify..."
              className="w-full bg-line/50 border border-line rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent pr-12"
              onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
            />
            <button 
              onClick={handleCheck}
              disabled={isChecking || !claim.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-accent hover:text-accent/80 disabled:opacity-30"
            >
              {isChecking ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="border-t border-line min-h-[300px] p-6 overflow-y-auto prose prose-invert prose-sm max-w-none">
          {isChecking ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-50">
              <Globe className="w-12 h-12 animate-spin text-accent" />
              <p className="font-mono text-xs">Searching global databases and verifying sources...</p>
            </div>
          ) : result ? (
            <Markdown>{result}</Markdown>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-ink/20 italic">
              <Globe className="w-12 h-12 mb-4" />
              <p>Enter a claim to begin verification</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('code');
  const [threats, setThreats] = useState<ThreatEvent[]>([]);

  useEffect(() => {
    const initialThreats: ThreatEvent[] = [
      { id: '1', timestamp: new Date().toLocaleTimeString(), type: 'system', severity: 'low', message: 'Sentinel AI Core initialized.' },
      { id: '2', timestamp: new Date().toLocaleTimeString(), type: 'vulnerability', severity: 'medium', message: 'Potential SQL injection pattern detected in node-04.' },
      { id: '3', timestamp: new Date().toLocaleTimeString(), type: 'deepfake', severity: 'high', message: 'AI-generated video detected on social feed #12.' },
    ];
    setThreats(initialThreats);

    const interval = setInterval(() => {
      const types: ThreatEvent['type'][] = ['intrusion', 'vulnerability', 'deepfake', 'system'];
      const severities: ThreatEvent['severity'][] = ['low', 'medium', 'high', 'critical'];
      const messages = [
        'Brute force attempt blocked from 192.168.1.45',
        'New CVE-2026-1234 identified in dependency tree.',
        'Suspicious audio manipulation detected in corporate call.',
        'API rate limit warning on external gateway.',
        'Unusual traffic spike detected in subnet-B.',
      ];

      const newThreat: ThreatEvent = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: types[Math.floor(Math.random() * types.length)],
        severity: severities[Math.floor(Math.random() * severities.length)],
        message: messages[Math.floor(Math.random() * messages.length)],
      };

      setThreats(prev => [newThreat, ...prev].slice(0, 50));
    }, 15000); // Slower mock updates now that we have real ones

    return () => clearInterval(interval);
  }, []);

  const addThreat = (type: ThreatEvent['type'], severity: ThreatEvent['severity'], message: string) => {
    const newThreat: ThreatEvent = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type,
      severity,
      message,
    };
    setThreats(prev => [newThreat, ...prev].slice(0, 50));
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 data-grid opacity-20 pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-b from-bg via-transparent to-bg pointer-events-none" />
      <div className="scanline" />

      <Header />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="flex-1 p-6 lg:p-10 overflow-y-auto relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'code' && <CodeAnalyzer onReport={(sev, msg) => addThreat('vulnerability', sev, msg)} />}
              {activeTab === 'media' && <MediaVerifier onReport={(sev, msg) => addThreat('deepfake', sev, msg)} />}
              {activeTab === 'factcheck' && <FactChecker />}
              {activeTab === 'threats' && <ThreatMonitor threats={threats} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden border-t border-line bg-bg/80 backdrop-blur-md p-2 flex justify-around sticky bottom-0 z-50">
        <button onClick={() => setActiveTab('code')} className={cn("p-3 rounded-lg", activeTab === 'code' ? "text-accent" : "text-ink/40")}>
          <Code className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('media')} className={cn("p-3 rounded-lg", activeTab === 'media' ? "text-accent" : "text-ink/40")}>
          <Eye className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('factcheck')} className={cn("p-3 rounded-lg", activeTab === 'factcheck' ? "text-accent" : "text-ink/40")}>
          <Globe className="w-6 h-6" />
        </button>
        <button onClick={() => setActiveTab('threats')} className={cn("p-3 rounded-lg", activeTab === 'threats' ? "text-accent" : "text-ink/40")}>
          <Activity className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
