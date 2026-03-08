import React, { useState } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import AppSidebar from '@/components/dashboard/AppSidebar';
import TopBar from '@/components/dashboard/TopBar';
import StatsOverview from '@/components/dashboard/StatsOverview';
import MonitoringZones from '@/components/dashboard/MonitoringZones';
import ActivityLog from '@/components/dashboard/ActivityLog';
import AlertPanel from '@/components/dashboard/AlertPanel';
import AlertTicker from '@/components/dashboard/AlertTicker';
import AnalyticsModal from '@/components/dashboard/AnalyticsModal';
import { BarChart3 } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { focusMode } = useMonitoring();
  const [showAnalytics, setShowAnalytics] = useState(false);

  if (focusMode) {
    return (
      <div className="min-h-screen bg-background pb-8">
        <TopBar />
        <div className="p-4">
          <MonitoringZones />
        </div>
        <AlertTicker />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 p-4 lg:p-6 space-y-6 overflow-auto pb-12">
          <div className="flex items-center justify-between">
            <StatsOverview />
            <button
              onClick={() => setShowAnalytics(true)}
              className="h-9 px-4 bg-muted border border-border text-foreground text-sm font-medium rounded-lg hover:bg-accent transition-colors flex items-center gap-2 flex-shrink-0 ml-4"
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Analytics</span>
            </button>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6">
            <MonitoringZones />
            <div className="space-y-6">
              <AlertPanel />
              <ActivityLog />
            </div>
          </div>
        </div>
      </div>
      <AlertTicker />
      {showAnalytics && <AnalyticsModal onClose={() => setShowAnalytics(false)} />}
    </div>
  );
};

export default Dashboard;
