import { Sidebar } from '@/components/Sidebar';
import { VulnerableTestSite } from '@/components/VulnerableTestSite';

const VulnerablePage = () => {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Vulnerable Test Site</h1>
          <p className="text-xs font-mono text-muted-foreground mt-1">Simulated vulnerable web application for attack detection testing</p>
        </div>
        <VulnerableTestSite />
      </main>
    </div>
  );
};

export default VulnerablePage;
