import React, { useState } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import AppSidebar from '@/components/dashboard/AppSidebar';
import TopBar from '@/components/dashboard/TopBar';
import { Bell, Check, Clock, Filter } from 'lucide-react';

const AlertsPage: React.FC = () => {
  const { alerts, acknowledgeAlert } = useMonitoring();
  const [filter, setFilter] = useState<'all' | 'active' | 'acknowledged'>('all');

  const filtered = alerts.filter(a => {
    if (filter === 'active') return !a.acknowledged;
    if (filter === 'acknowledged') return a.acknowledged;
    return true;
  });

  const activeCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-lg font-bold text-foreground">Alert Center</h1>
              <p className="text-xs text-muted-foreground">
                {activeCount} active alert{activeCount !== 1 ? 's' : ''} · {alerts.length} total
              </p>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 mb-4 bg-muted rounded-lg p-1 w-fit">
            {(['all', 'active', 'acknowledged'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${
                  filter === f ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {f}
                {f === 'active' && activeCount > 0 && (
                  <span className="ml-1.5 bg-critical text-critical-foreground text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    {activeCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Alert list */}
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <div className="bg-card border border-border rounded-xl p-12 text-center">
                <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No alerts to display</p>
              </div>
            ) : (
              filtered.map(alert => {
                const mins = Math.round((Date.now() - alert.triggeredAt.getTime()) / 60000);
                return (
                  <div
                    key={alert.id}
                    className={`bg-card border rounded-xl p-4 flex items-center gap-4 transition-all ${
                      alert.acknowledged ? 'border-border opacity-60' : 'border-critical/30 bg-critical-muted/20'
                    }`}
                  >
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${alert.acknowledged ? 'bg-muted-foreground/30' : 'bg-critical animate-pulse-critical'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{alert.patientName}</p>
                      <p className="text-xs text-muted-foreground">
                        {alert.ward} · Bed {alert.bedNumber} · {mins < 1 ? 'Just now' : `${mins}m ago`}
                      </p>
                      {alert.acknowledged && alert.acknowledgedAt && (
                        <p className="text-[10px] text-stable mt-1">
                          ✓ Acknowledged at {alert.acknowledgedAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="h-8 px-3 rounded-lg bg-stable/15 text-stable hover:bg-stable/25 text-xs font-medium flex items-center gap-1.5 transition-colors flex-shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Acknowledge
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;