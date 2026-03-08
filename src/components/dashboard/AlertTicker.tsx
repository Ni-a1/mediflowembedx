import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { AlertTriangle } from 'lucide-react';

const AlertTicker: React.FC = () => {
  const { activityLog } = useMonitoring();
  const recent = activityLog
    .filter(e => e.type === 'alert_triggered' || e.type === 'status_change')
    .slice(0, 5);

  if (recent.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-8 bg-card/95 backdrop-blur border-t border-border z-40 flex items-center overflow-hidden">
      <div className="flex items-center gap-2 px-3 border-r border-border flex-shrink-0">
        <AlertTriangle className="w-3 h-3 text-warning" />
        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Live</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="animate-ticker flex items-center gap-8 whitespace-nowrap px-4">
          {recent.map(entry => {
            const time = entry.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            return (
              <span key={entry.id} className="text-xs text-muted-foreground">
                <span className="font-mono text-foreground">{time}</span>
                {' — '}
                {entry.message}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AlertTicker;
