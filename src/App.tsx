import { useState, useCallback } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { SecurityProvider } from "@/contexts/SecurityContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SecurityChatbot } from "@/components/SecurityChatbot";
import { SplashScreen } from "@/components/SplashScreen";
import LoginPage from "./pages/LoginPage";
import Index from "./pages/Index";
import AttacksPage from "./pages/AttacksPage";
import AnalyzePage from "./pages/AnalyzePage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ThreatIntelPage from "./pages/ThreatIntelPage";
import VulnerablePage from "./pages/VulnerablePage";
import TestSitePage from "./pages/TestSitePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const location = useLocation();
  const isTestSite = location.pathname.startsWith('/shop');

  return (
    <>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/threat-intel" element={<ThreatIntelPage />} />
        <Route path="/attacks" element={<AttacksPage />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/vulnerable" element={<VulnerablePage />} />
        <Route path="/shop" element={<TestSitePage />} />
        <Route path="/shop/*" element={<TestSitePage />} />
        <Route path="/test-site" element={<TestSitePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!isTestSite && <SecurityChatbot />}
    </>
  );
}

function AuthGate() {
  const { isAuthenticated } = useAuth();
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashComplete = useCallback(() => setSplashDone(true), []);

  if (!splashDone) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <SecurityProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SecurityProvider>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider>
        <AuthProvider>
          <AuthGate />
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
