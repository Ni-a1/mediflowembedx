import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import AppSidebar from '@/components/dashboard/AppSidebar';
import TopBar from '@/components/dashboard/TopBar';
import StatsOverview from '@/components/dashboard/StatsOverview';
import MonitoringZones from '@/components/dashboard/MonitoringZones';
import ActivityLog from '@/components/dashboard/ActivityLog';
import AlertPanel from '@/components/dashboard/AlertPanel';

const Dashboard: React.FC = () => {
  const { focusMode } = useMonitoring();

  if (focusMode) {
    return (
      <div className="min-h-screen bg-background">
        <TopBar />
        <div className="p-4">
          <MonitoringZones />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 p-4 lg:p-6 space-y-6 overflow-auto">
          <StatsOverview />
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6">
            <MonitoringZones />
            <div className="space-y-6">
              <AlertPanel />
              <ActivityLog />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
