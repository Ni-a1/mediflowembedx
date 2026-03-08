import React, { useState, useEffect } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { useTheme } from '@/context/ThemeContext';
import { Bell, Moon, Sun, Maximize, Minimize, Wifi } from 'lucide-react';

const TopBar: React.FC = () => {
  const { alerts, focusMode, setFocusMode } = useMonitoring();
  const { isDark, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  const unacknowledged = alerts.filter(a => !a.acknowledged).length;

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="h-14 border-b border-border bg-card flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-stable" />
          <span className="text-xs font-medium text-stable">System Online</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground font-mono hidden sm:block">
          {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          {' · '}
          {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>

        <div className="w-px h-6 bg-border mx-2 hidden sm:block" />

        <button
          onClick={() => setFocusMode(!focusMode)}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title={focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
        >
          {focusMode ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>

        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button className="relative w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Bell className="w-4 h-4" />
          {unacknowledged > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-critical text-critical-foreground text-[10px] font-bold flex items-center justify-center animate-pulse-critical">
              {unacknowledged}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default TopBar;
