import { Sidebar } from '@/components/Sidebar';
import { UrlAnalyzer } from '@/components/UrlAnalyzer';

const AnalyzePage = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-bold text-foreground">URL Analyzer</h1>
          <p className="text-xs font-mono text-muted-foreground mt-1">AI-powered hybrid detection engine — Analyze any URL for malicious patterns</p>
        </div>
        <UrlAnalyzer />
      </main>
    </div>
  );
};

export default AnalyzePage;
