import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { Bell, Check, Clock } from 'lucide-react';

const AlertPanel: React.FC = () => {
  const { alerts, acknowledgeAlert } = useMonitoring();
  const unacknowledged = alerts.filter(a => !a.acknowledged);

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Bell className="w-4 h-4 text-critical" />
        <h2 className="text-sm font-semibold text-foreground">Active Alerts</h2>
        {unacknowledged.length > 0 && (
          <span className="text-xs font-mono bg-critical/15 text-critical px-2 py-0.5 rounded-full">
            {unacknowledged.length}
          </span>
        )}
      </div>

      <div className="space-y-2 max-h-[250px] overflow-y-auto">
        {unacknowledged.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">No active alerts</p>
        ) : (
          unacknowledged.map(alert => {
            const mins = Math.round((Date.now() - alert.triggeredAt.getTime()) / 60000);
            return (
              <div key={alert.id} className="flex items-center gap-3 p-3 bg-critical-muted/50 border border-critical/20 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-critical animate-pulse-critical flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{alert.patientName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {alert.ward} · Bed {alert.bedNumber} · {mins < 1 ? 'Just now' : `${mins}m ago`}
                  </p>
                </div>
                <button
                  onClick={() => acknowledgeAlert(alert.id)}
                  className="w-8 h-8 rounded-lg bg-stable/15 text-stable hover:bg-stable/25 flex items-center justify-center flex-shrink-0 transition-colors"
                  title="Acknowledge"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AlertPanel;
