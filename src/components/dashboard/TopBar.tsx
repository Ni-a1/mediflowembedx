import React, { useState, useEffect, useRef } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { useTheme } from '@/context/ThemeContext';
import { Bell, Moon, Sun, Maximize, Minimize, WifiOff, Check } from 'lucide-react';

const TopBar: React.FC = () => {
  const { alerts, acknowledgeAlert, focusMode, setFocusMode, serialStatus } = useMonitoring();
  const { isDark, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const unacknowledged = alerts.filter(a => !a.acknowledged);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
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

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unacknowledged.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-critical text-critical-foreground text-[10px] font-bold flex items-center justify-center">
                {unacknowledged.length}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-10 w-80 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Notifications</span>
                {unacknowledged.length > 0 && (
                  <span className="text-xs bg-critical/15 text-critical px-2 py-0.5 rounded-full font-mono">
                    {unacknowledged.length} active
                  </span>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {unacknowledged.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">All clear — no active alerts</p>
                ) : (
                  unacknowledged.map(alert => {
                    const mins = Math.round((Date.now() - alert.triggeredAt.getTime()) / 60000);
                    return (
                      <div key={alert.id} className="flex items-center gap-3 px-4 py-3 border-b border-border/50 hover:bg-muted/50 transition-colors">
                        <div className="w-2 h-2 rounded-full bg-critical animate-pulse-critical flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{alert.patientName}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {alert.ward} · Bed {alert.bedNumber} · {mins < 1 ? 'Just now' : `${mins}m ago`}
                          </p>
                        </div>
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="w-7 h-7 rounded-lg bg-stable/15 text-stable hover:bg-stable/25 flex items-center justify-center flex-shrink-0 transition-colors"
                          title="Acknowledge"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBar;
