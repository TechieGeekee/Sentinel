import { Sidebar } from '@/components/Sidebar';
import { AttackLogTable } from '@/components/AttackLogTable';
import { useSecurityContext } from '@/contexts/SecurityContext';
import { Download } from 'lucide-react';

const AttacksPage = () => {
  const { exportLogs } = useSecurityContext();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 space-y-6 overflow-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Attack Logs</h1>
            <p className="text-xs font-mono text-muted-foreground mt-1">Complete forensic record of all detected threats</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => exportLogs('csv')} className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded bg-secondary hover:bg-muted transition-colors text-foreground">
              <Download className="w-3 h-3" /> CSV
            </button>
            <button onClick={() => exportLogs('json')} className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono rounded bg-secondary hover:bg-muted transition-colors text-foreground">
              <Download className="w-3 h-3" /> JSON
            </button>
          </div>
        </div>
        <div className="stat-card">
          <AttackLogTable />
        </div>
      </main>
    </div>
  );
};

export default AttacksPage;
