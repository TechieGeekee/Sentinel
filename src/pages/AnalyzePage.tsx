import { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { IntelligentTrustScore } from '@/components/IntelligentTrustScore';
import { ExpandableThreatDetails } from '@/components/ExpandableThreatDetails';
import { Search, FileDigit, MessageSquareWarning, Zap, Shield, Camera, UploadCloud, Activity, Terminal, ChevronDown, ChevronUp, AlertTriangle, ShieldAlert, ShieldCheck, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Toaster, toast } from 'sonner';

type ScanType = 'url' | 'file' | 'text' | 'media' | 'code';

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState<ScanType>('url');
  
  // Inputs
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<File | null>(null);

  // States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [expandedVuln, setExpandedVuln] = useState<number | null>(null);

  const API_BASE = "http://127.0.0.1:8000/api";

  const handleScan = async () => {
    setIsAnalyzing(true);
    setResult(null);
    setScanStep(1); // "Initializing engine..."

    let endpoint = "";
    let body: any = null;
    let headers: any = { "Content-Type": "application/json" };

    if (activeTab === 'url') {
      if (!urlInput.trim()) { toast.error("Please enter a URL"); setIsAnalyzing(false); return; }
      endpoint = `${API_BASE}/scan/url`;
      body = JSON.stringify({ url: urlInput });
    } else if (activeTab === 'text') {
      if (!textInput.trim()) { toast.error("Please enter text"); setIsAnalyzing(false); return; }
      endpoint = `${API_BASE}/scan/text`;
      body = JSON.stringify({ text: textInput });
    } else if (activeTab === 'file') {
      if (!selectedFile) { toast.error("Please select a file"); setIsAnalyzing(false); return; }
      endpoint = `${API_BASE}/scan/file`;
      const formData = new FormData();
      formData.append("file", selectedFile);
      body = formData;
      headers = {}; // Let browser set multipart/form-data boundary
    } else if (activeTab === 'media') {
      if (!selectedMedia) { toast.error("Please select an image or video"); setIsAnalyzing(false); return; }
      endpoint = `${API_BASE}/scan/media`;
      const formData = new FormData();
      formData.append("file", selectedMedia);
      body = formData;
      headers = {};
      setScanStep(2);
    } else if (activeTab === 'code') {
      if (!codeInput.trim()) { toast.error("Please paste some code"); setIsAnalyzing(false); return; }
      endpoint = `${API_BASE}/scan/code`;
      body = JSON.stringify({ code: codeInput });
    }

    try {
      // Simulate progress steps if taking a while
      setTimeout(() => setScanStep(2), 800);
      setTimeout(() => setScanStep(3), 1600);

      const res = await fetch(endpoint, {
        method: "POST",
        headers: headers,
        body: body,
      });

      if (!res.ok) throw new Error("Backend API failure");
      
      const data = await res.json();
      setResult(data);
    } catch (error) {
       toast.error("Analysis Failed. Ensure the Python backend is running on port 8000. Try checking the terminal logs.");
    } finally {
       setIsAnalyzing(false);
       setScanStep(0);
    }
  };

  const ProgressSteps = [
      { step: 1, label: activeTab === 'media' ? "Extracting Visual Frames..." : activeTab === 'code' ? "Running Semgrep-Lite Heuristics..." : "Initializing engine heuristics..." },
      { step: 2, label: activeTab === 'media' ? "Running Artifact Forensics..." : activeTab === 'code' ? "Consulting Gemini SAST Engine..." : "Consulting threat databases..." },
      { step: 3, label: activeTab === 'media' ? "Generating Gemini Deepfake Report..." : activeTab === 'code' ? "Building Recode Suggestions..." : "Generating Gemini AI Assessment..." }
  ];

  const QuickPill = ({ label, action }: { label: string, action: () => void }) => (
      <button 
        onClick={action}
        className="px-3 py-1 text-[10px] font-mono rounded border border-border bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
      >
        {label}
      </button>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <Toaster theme="dark" position="top-right" />
      <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-auto">
        <header className="mb-8">
            <h1 className="text-4xl font-black font-display tracking-tighter uppercase flex items-center gap-3">
              <Zap className="w-8 h-8 text-primary" /> Sentinel-X 2.0 Engine
            </h1>
            <p className="text-sm font-mono text-muted-foreground mt-2 uppercase tracking-wider">
               Multi-Layered Cyber Threat Analysis Pipeline (Live AI Integrated)
            </p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
           
           {/* LEFT COLUMN: Input & Controls */}
           <div className="xl:col-span-2 space-y-6">
              
              {/* Tab Navigation */}
              <div className="flex flex-wrap bg-muted/10 p-1 rounded-sm border-2 border-border/60 gap-1 w-fit shadow-md">
                {[
                  { id: 'url', icon: Search, label: 'URL Scanner' },
                  { id: 'file', icon: FileDigit, label: 'File & APK' },
                  { id: 'text', icon: MessageSquareWarning, label: 'Misinformation' },
                  { id: 'media', icon: Camera, label: 'Deepfake Authentication' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => { setActiveTab(t.id as ScanType); setResult(null); }}
                    className={cn(
                      "flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-bold uppercase tracking-widest transition-all duration-300",
                      activeTab === t.id 
                        ? "bg-primary text-primary-foreground shadow-[2px_2px_0_0_hsl(var(--cyber-cyan)/50)] translate-y-[-2px]"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                    )}
                  >
                    <t.icon className="w-4 h-4" /> {t.label}
                  </button>
                ))}
              </div>

              {/* Input Area */}
              <div className="stat-card border-2 border-border/60 rounded-sm bg-muted/5 relative overflow-hidden group hover:border-primary/40 transition-colors shadow-sm">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50"></div>
                  
                  {/* URL Input */}
                  {activeTab === 'url' && (
                    <div className="relative z-10 space-y-4">
                       <h3 className="text-sm font-mono text-foreground flex items-center gap-2">Target URL Endpoint</h3>
                       <input 
                          type="text" 
                          placeholder="https://example.com/login..." 
                          value={urlInput}
                          onChange={(e) => setUrlInput(e.target.value)}
                          className="w-full bg-background border-2 border-border/60 rounded-sm px-5 py-4 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-0 focus:shadow-[4px_4px_0_0_hsl(var(--primary)/30)] transition-all"
                       />
                       <div className="flex gap-2 mt-2">
                           <QuickPill label="Use Safe MOCK (github)" action={() => setUrlInput("https://github.com/microsoft")} />
                           <QuickPill label="Use Malicious MOCK (paypal-auth)" action={() => setUrlInput("http://secure-login-paypal.com-auth.net/login")} />
                       </div>
                    </div>
                  )}

                  {/* File/APK Input */}
                  {activeTab === 'file' && (
                    <div className="relative z-10 space-y-4">
                       <h3 className="text-sm font-mono text-foreground flex items-center gap-2">Upload APK or Executable</h3>
                       <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-border/60 border-dashed rounded-sm cursor-pointer bg-background hover:bg-muted/10 transition-all overflow-hidden relative group hover:border-primary/50 hover:shadow-[4px_4px_0_0_hsl(var(--primary)/20)]">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground group-hover:text-primary transition-colors" />
                                <p className="mb-2 text-sm text-muted-foreground">
                                   <span className="font-semibold text-foreground">Click to upload</span> or drag and drop
                                </p>
                                <p className="text-xs text-muted-foreground/70 font-mono text-center">
                                    APK, EXE, PDF, DOCX (MAX. 50MB) <br />
                                    {selectedFile && <span className="text-primary mt-2 block font-bold">Selected: {selectedFile.name}</span>}
                                </p>
                            </div>
                            <input 
                               type="file" 
                               className="hidden" 
                               onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                            />
                       </label>
                    </div>
                  )}

                  {/* Text Input */}
                  {activeTab === 'text' && (
                    <div className="relative z-10 space-y-4">
                       <h3 className="text-sm font-mono text-foreground flex items-center gap-2">Social Engineering Context</h3>
                       <textarea 
                          placeholder="Paste the suspicious SMS, Email, or DM here for Gemini to analyze..." 
                          value={textInput}
                          onChange={(e) => setTextInput(e.target.value)}
                          className="w-full bg-background border-2 border-border/60 rounded-sm px-5 py-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:shadow-[4px_4px_0_0_hsl(var(--primary)/30)] transition-all min-h-[160px] resize-none"
                       />
                       <div className="flex gap-2 mt-2">
                           <QuickPill label="Safe Phrase 1" action={() => setTextInput("Hey, are we still on for lunch later today? Let me know.")} />
                           <QuickPill label="Scam Phrase 1" action={() => setTextInput("URGENT: Your bank account has been locked due to suspicious activity. Click here to verify your identity immediately or face permanent closure.")} />
                       </div>
                    </div>
                  )}

                  {/* Deepfake/Media Input */}
                  {activeTab === 'media' && (
                    <div className="relative z-10 space-y-4">
                       <h3 className="text-sm font-mono text-foreground flex items-center gap-2">Upload Image or Video for Gemini 1.5 Forensics</h3>
                       <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-border/60 border-dashed rounded-sm cursor-pointer bg-background hover:bg-muted/10 transition-all overflow-hidden relative group hover:border-primary/50 hover:shadow-[4px_4px_0_0_hsl(var(--primary)/20)]">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Camera className="w-10 h-10 mb-3 text-muted-foreground group-hover:text-primary transition-colors" />
                                <p className="mb-2 text-sm text-muted-foreground">
                                   <span className="font-semibold text-foreground">Click to upload image/video</span>
                                </p>
                                <p className="text-xs text-muted-foreground/70 font-mono text-center">
                                    JPG, PNG, GIF, MP4 (MAX. 20MB) <br />
                                    {selectedMedia && <span className="text-primary mt-2 block font-bold">Ready for scan: {selectedMedia.name}</span>}
                                </p>
                            </div>
                            <input 
                               type="file" 
                               accept="image/*,video/*"
                               className="hidden" 
                               onChange={(e) => setSelectedMedia(e.target.files?.[0] || null)}
                            />
                       </label>
                    </div>
                  )}

                  {/* Scan Button Action */}
                  <div className="mt-8 flex justify-end relative z-10">
                      <button 
                         onClick={handleScan}
                         disabled={isAnalyzing}
                         className={cn(
                             "relative overflow-hidden group bg-primary text-primary-foreground px-8 py-3.5 rounded-sm font-black tracking-widest uppercase transition-all shadow-[6px_6px_0_0_hsl(var(--primary)/40)] border-2 border-transparent hover:border-primary-foreground/20 hover:translate-y-[2px] hover:shadow-[4px_4px_0_0_hsl(var(--primary)/40)]",
                             isAnalyzing && "opacity-90 cursor-not-allowed transform-none"
                         )}
                      >
                         <div className={cn("absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300", isAnalyzing && "animate-pulse translate-y-0")}></div>
                         <span className="relative flex items-center gap-2">
                             {isAnalyzing ? <><Zap className="w-5 h-5 animate-bounce" /> ENGAGING AI CORE...</> : <><Shield className="w-5 h-5" /> INITIATE DEEP SCAN</>}
                         </span>
                      </button>
                  </div>
              </div>

              {/* Loader Steps (Only visible during analysis) */}
              {isAnalyzing && (
                 <div className="stat-card animate-fade-in space-y-5">
                     <div className="flex items-center justify-between">
                         <h3 className="text-xs font-mono font-bold tracking-widest text-primary uppercase flex items-center gap-2">
                            <Activity className="w-4 h-4 animate-spin" /> Live Pipeline Execution
                         </h3>
                         <span className="text-xs font-mono font-bold text-muted-foreground">
                            {scanStep === 1 ? '33%' : scanStep === 2 ? '66%' : '90%'}
                         </span>
                     </div>
                     
                     {/* Modern Progress Bar */}
                     <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden relative">
                         <div 
                             className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-cyber-cyan transition-all duration-[800ms] ease-out shadow-[0_0_10px_hsl(var(--primary))]"
                             style={{ width: scanStep === 1 ? '33%' : scanStep === 2 ? '66%' : '90%' }}
                         />
                     </div>

                     <div className="space-y-3 pt-2">
                         {ProgressSteps.map((s) => (
                             <div key={s.step} className="flex items-center gap-3">
                                 <div className={cn(
                                     "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border",
                                     scanStep > s.step ? "bg-primary text-primary-foreground border-primary" : 
                                     scanStep === s.step ? "border-primary text-primary animate-pulse" : "border-border text-muted-foreground bg-muted/30"
                                 )}>
                                     {scanStep > s.step ? "✓" : s.step}
                                 </div>
                                 <span className={cn("text-sm font-mono", scanStep >= s.step ? "text-foreground" : "text-muted-foreground")}>
                                     {s.label}
                                 </span>
                             </div>
                         ))}
                     </div>
                 </div>
              )}

           </div>

           {/* RIGHT COLUMN: Results Dashboard */}
           <div className="xl:col-span-1 border-l border-border/50 pl-0 xl:pl-6 min-h-[500px]">
              {!result && !isAnalyzing && (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-border/50 rounded-2xl bg-muted/5 opacity-70">
                      <Shield className="w-16 h-16 text-muted-foreground/30 mb-4" />
                      <h3 className="text-xl font-bold font-display text-muted-foreground">Awaiting Target Data</h3>
                      <p className="text-sm text-muted-foreground/70 mt-2 max-w-[250px]">
                          Enter an asset on the left and initiate a deep scan to invoke the Google APIs and generate the Intelligent Trust Score.
                      </p>
                  </div>
              )}

              {result && !isAnalyzing && (
                  <div className="animate-fade-in-up space-y-6">
                    {/* CODE RESULTS - special renderer */}
                    {result.type === 'CODE' ? (
                      <div className="space-y-4">
                        {/* Score Header */}
                        <div className="bg-background rounded-2xl overflow-hidden shadow-2xl border border-border/50">
                          <div className="bg-muted px-4 py-2 border-b border-border text-xs font-mono uppercase tracking-widest font-bold flex justify-between items-center text-muted-foreground">
                            <span>SAST: Code Snippet</span>
                            <span className="font-normal">{result.vulnerabilities?.length ?? 0} vuln{result.vulnerabilities?.length !== 1 ? 's' : ''} found</span>
                          </div>
                          <div className="p-6 pb-0">
                            <IntelligentTrustScore
                              score={result.trust_score}
                              tier={result.risk_tier}
                              title="Code Security Score"
                            />
                          </div>
                          <div className="px-6 pb-4">
                            <p className="text-xs text-muted-foreground font-mono mt-2">{result.ai_explanation}</p>
                          </div>
                        </div>

                        {/* Vulnerability Accordions */}
                        {result.vulnerabilities?.length > 0 ? (
                          <div className="space-y-3">
                            <h3 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-widest px-1">Detected Vulnerabilities</h3>
                            {result.vulnerabilities.map((vuln: any, i: number) => {
                              const isOpen = expandedVuln === i;
                              const severityColor = vuln.severity === 'Critical' ? 'text-red-500 bg-red-500/10 border-red-500/30'
                                : vuln.severity === 'High' ? 'text-orange-500 bg-orange-500/10 border-orange-500/30'
                                : vuln.severity === 'Medium' ? 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30'
                                : 'text-blue-400 bg-blue-400/10 border-blue-400/30';
                              const SevIcon = vuln.severity === 'Critical' || vuln.severity === 'High' ? ShieldAlert : vuln.severity === 'Medium' ? AlertTriangle : Info;
                              return (
                                <div key={i} className="bg-background border border-border/60 rounded-xl overflow-hidden shadow-sm">
                                  {/* Accordion Header */}
                                  <button
                                    onClick={() => setExpandedVuln(isOpen ? null : i)}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left"
                                  >
                                    <SevIcon className={cn("w-4 h-4 flex-shrink-0", severityColor.split(' ')[0])} />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-sm font-semibold text-foreground">{vuln.type}</span>
                                        <span className={cn("text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border", severityColor)}>{vuln.severity}</span>
                                        {vuln.line_number && <span className="text-[10px] font-mono text-muted-foreground">Line {vuln.line_number}</span>}
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-0.5 truncate pr-4">{vuln.description}</p>
                                    </div>
                                    {isOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                                  </button>

                                  {/* Accordion Body */}
                                  {isOpen && (
                                    <div className="border-t border-border/60 px-4 py-4 space-y-4">
                                      {/* Exploit */}
                                      <div>
                                        <p className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest mb-1">⚡ Exploit Scenario</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{vuln.exploit_scenario}</p>
                                      </div>
                                      {/* Impact */}
                                      <div>
                                        <p className="text-[10px] font-mono font-bold text-orange-400 uppercase tracking-widest mb-1">💥 Impact</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{vuln.impact}</p>
                                      </div>
                                      {/* Fix */}
                                      <div>
                                        <p className="text-[10px] font-mono font-bold text-green-400 uppercase tracking-widest mb-1">🔒 Secure Fix</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed">{vuln.secure_fix_explanation}</p>
                                      </div>
                                      {/* Code Diff */}
                                      {(vuln.original_code_snippet || vuln.fixed_code_snippet) && (
                                        <div className="grid grid-cols-1 gap-2">
                                          <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">Recode Suggestion</p>
                                          {vuln.original_code_snippet && (
                                            <div>
                                              <p className="text-[9px] font-mono text-red-400 mb-1">— Vulnerable</p>
                                              <pre className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 text-xs font-mono text-red-300 overflow-x-auto whitespace-pre-wrap break-words">{vuln.original_code_snippet}</pre>
                                            </div>
                                          )}
                                          {vuln.fixed_code_snippet && (
                                            <div>
                                              <p className="text-[9px] font-mono text-green-400 mb-1">+ Secure</p>
                                              <pre className="bg-green-500/5 border border-green-500/20 rounded-lg p-3 text-xs font-mono text-green-300 overflow-x-auto whitespace-pre-wrap break-words">{vuln.fixed_code_snippet}</pre>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8 border border-border/40 rounded-xl bg-green-500/5">
                            <ShieldCheck className="w-10 h-10 text-green-500 mx-auto mb-2" />
                            <p className="text-sm font-semibold text-foreground">No vulnerabilities found</p>
                            <p className="text-xs text-muted-foreground mt-1">The code analysis returned clean results.</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Default renderer for URL/File/Text/Media
                      <div className="bg-background rounded-2xl overflow-hidden shadow-2xl border border-border/50">
                          <div className="bg-muted px-4 py-2 border-b border-border text-xs font-mono uppercase tracking-widest font-bold flex justify-between items-center text-muted-foreground">
                            <span>Target: {result.type}</span>
                            <span className="truncate max-w-[150px] ml-4 font-normal" title={result.target}>{result.target}</span>
                          </div>
                          <div className="p-6 pb-0">
                               <IntelligentTrustScore
                                  score={result.trust_score}
                                  tier={result.risk_tier}
                                  title={result.type === 'DEEPFAKE_MEDIA' ? "Authenticity Score" : "Intelligent Trust Score"}
                               />
                          </div>
                          <div className="p-6">
                              <ExpandableThreatDetails
                                  aiExplanation={result.ai_explanation}
                                  heuristics={result.heuristics}
                                  apiResults={result.api_results}
                              />
                          </div>
                      </div>
                    )}
                  </div>
              )}
           </div>

        </div>
      </main>
    </div>
  );
}
