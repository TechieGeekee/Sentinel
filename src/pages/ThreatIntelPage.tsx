import { Sidebar } from '@/components/Sidebar';
import { ThreatIntelPanel } from '@/components/ThreatIntelPanel';
import { AlertSettings } from '@/components/AlertSettings';
import { AttackReplay } from '@/components/AttackReplay';
import { VulnScanner } from '@/components/VulnScanner';
import { Brain, Bell, Zap, ScanSearch } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'intel', label: 'AI Threat Intel', icon: Brain },
  { id: 'alerts', label: 'Alert Config', icon: Bell },
  { id: 'replay', label: 'Attack Simulator', icon: Zap },
  { id: 'scanner', label: 'Vuln Scanner', icon: ScanSearch },
];

const ThreatIntelPage = () => {
  const [activeTab, setActiveTab] = useState('intel');

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-auto">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground tracking-tight flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary" /> Threat Intelligence Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">AI analysis, alert configuration, attack simulation & vulnerability scanning</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border pb-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all border-b-2 -mb-px",
                activeTab === tab.id
                  ? "text-primary border-primary bg-primary/5"
                  : "text-muted-foreground border-transparent hover:text-foreground hover:bg-muted/30"
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="stat-card">
          {activeTab === 'intel' && <ThreatIntelPanel />}
          {activeTab === 'alerts' && <AlertSettings />}
          {activeTab === 'replay' && <AttackReplay />}
          {activeTab === 'scanner' && <VulnScanner />}
        </div>
      </main>
    </div>
  );
};

export default ThreatIntelPage;
