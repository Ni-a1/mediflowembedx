import React, { useState, useEffect } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { useTheme } from '@/context/ThemeContext';
import { Bell, Moon, Sun, Maximize, Minimize, Wifi, WifiOff } from 'lucide-react';

const TopBar: React.FC = () => {
  const { alerts, focusMode, setFocusMode, serialStatus } = useMonitoring();
  const { isDark, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  const unacknowledged = alerts.filter(a => !a.acknowledged).length;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const serialIndicator = () => {
    if (serialStatus === 'connected') {
      return (
        <>
          <div className="w-2 h-2 rounded-full bg-stable animate-pulse" />
          <span className="text-xs text-stable font-medium">Serial Connected</span>
        </>
      );
    }
    if (serialStatus === 'no-data') {
      return (
        <>
          <div className="w-2 h-2 rounded-full bg-critical animate-pulse-critical" />
          <WifiOff className="w-3 h-3 text-critical" />
          <span className="text-xs text-critical font-medium">No Data</span>
        </>
      );
    }
    return (
      <>
        <div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
        <span className="text-xs text-muted-foreground">No Device</span>
      </>
    );
  };

  return (
    <div className="h-12 border-b border-border bg-card flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-2">
        {serialIndicator()}
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground font-mono hidden sm:block">
          {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          {' · '}
          {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>

        <div className="w-px h-5 bg-border mx-1.5 hidden sm:block" />

        <button
          onClick={() => setFocusMode(!focusMode)}
          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title={focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
        >
          {focusMode ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>

        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button className="relative w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Bell className="w-4 h-4" />
          {unacknowledged > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-critical text-critical-foreground text-[10px] font-bold flex items-center justify-center">
              {unacknowledged}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default TopBar;
