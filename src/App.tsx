import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { MonitoringProvider } from "@/context/MonitoringContext";
import { ThemeProvider } from "@/context/ThemeContext";
import LoginPage from "@/pages/LoginPage";
import Dashboard from "@/pages/Dashboard";
import HardwarePage from "@/pages/HardwarePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AuthGate: React.FC = () => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <LoginPage />;
  return (
    <MonitoringProvider>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<Dashboard />} />
        <Route path="/alerts" element={<Dashboard />} />
        <Route path="/analytics" element={<Dashboard />} />
        <Route path="/settings" element={<Dashboard />} />
        <Route path="/hardware" element={<HardwarePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MonitoringProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AuthGate />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
