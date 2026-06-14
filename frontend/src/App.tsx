import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ApkInvestigations from "./pages/ApkInvestigations";
import ApkDetail from "./pages/ApkDetail";
import ThreatIntelligence from "./pages/ThreatIntelligence";
import CampaignDetection from "./pages/CampaignDetection";
import CampaignDetail from "./pages/CampaignDetail";
import RelationshipGraph from "./pages/RelationshipGraph";
import RiskAnalytics from "./pages/RiskAnalytics";
import Reports from "./pages/Reports";
import AiAssistant from "./pages/AiAssistant";
import AlertCenter from "./pages/AlertCenter";
import Settings from "./pages/Settings";
import UserProfile from "./pages/UserProfile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Main Dashboard Layout Shell */}
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="investigations" element={<ApkInvestigations />} />
            <Route path="investigations/:id" element={<ApkDetail />} />
            <Route path="threat-intelligence" element={<ThreatIntelligence />} />
            <Route path="campaigns" element={<CampaignDetection />} />
            <Route path="campaigns/:id" element={<CampaignDetail />} />
            <Route path="relationship-graph" element={<RelationshipGraph />} />
            <Route path="risk-analytics" element={<RiskAnalytics />} />
            <Route path="reports" element={<Reports />} />
            <Route path="ai-assistant" element={<AiAssistant />} />
            <Route path="alerts" element={<AlertCenter />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<UserProfile />} />
            
            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
