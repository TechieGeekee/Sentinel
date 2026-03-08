import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { SecurityProvider } from "@/contexts/SecurityContext";
import { SecurityChatbot } from "@/components/SecurityChatbot";
import Index from "./pages/Index";
import AttacksPage from "./pages/AttacksPage";
import AnalyzePage from "./pages/AnalyzePage";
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
        {/* Sentinel Dashboard */}
        <Route path="/" element={<Index />} />
        <Route path="/attacks" element={<AttacksPage />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/vulnerable" element={<VulnerablePage />} />
        {/* Separate "TechShop" website */}
        <Route path="/shop" element={<TestSitePage />} />
        <Route path="/shop/*" element={<TestSitePage />} />
        {/* Legacy redirect */}
        <Route path="/test-site" element={<TestSitePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {/* Only show Sentinel chatbot outside the test site */}
      {!isTestSite && <SecurityChatbot />}
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SecurityProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </SecurityProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
