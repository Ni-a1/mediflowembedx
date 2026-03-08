import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { Activity, AlertTriangle, UserPlus, UserMinus, Bell, RefreshCw } from 'lucide-react';

const iconMap = {
  status_change: RefreshCw,
  device_update: Activity,
  alert_acknowledged: Bell,
  patient_added: UserPlus,
  patient_removed: UserMinus,
  alert_triggered: AlertTriangle,
};

const ActivityLog: React.FC = () => {
  const { activityLog } = useMonitoring();

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">Activity Log</h2>
      </div>

      <div className="space-y-1 max-h-[300px] overflow-y-auto">
        {activityLog.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">No activity yet</p>
        ) : (
          activityLog.slice(0, 20).map(entry => {
            const Icon = iconMap[entry.type] || Activity;
            const time = entry.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            return (
              <div key={entry.id} className="flex items-start gap-2.5 py-2 border-b border-border/50 last:border-0">
                <Icon className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-foreground leading-relaxed">{entry.message}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{time}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ActivityLog;
