import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { X, TrendingDown, AlertTriangle, Activity, Users } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface AnalyticsModalProps {
  onClose: () => void;
}

const AnalyticsModal: React.FC<AnalyticsModalProps> = ({ onClose }) => {
  const { patients, alerts } = useMonitoring();

  const stable = patients.filter(p => p.status === 'stable').length;
  const warning = patients.filter(p => p.status === 'warning').length;
  const critical = patients.filter(p => p.status === 'critical').length;

  const statusData = [
    { name: 'Stable', value: stable, color: 'hsl(152, 55%, 38%)' },
    { name: 'Warning', value: warning, color: 'hsl(35, 90%, 48%)' },
    { name: 'Critical', value: critical, color: 'hsl(0, 75%, 55%)' },
  ];

  const wardMap = new Map<string, { stable: number; warning: number; critical: number }>();
  patients.forEach(p => {
    if (!wardMap.has(p.ward)) wardMap.set(p.ward, { stable: 0, warning: 0, critical: 0 });
    wardMap.get(p.ward)![p.status]++;
  });
  const wardData = Array.from(wardMap.entries()).map(([name, counts]) => ({ name, ...counts })).sort((a, b) => a.name.localeCompare(b.name));

  const totalAlerts = alerts.length;
  const ackAlerts = alerts.filter(a => a.acknowledged).length;
  const avgFluid = Math.round(patients.reduce((s, p) => s + p.fluidLevel, 0) / (patients.length || 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-card border border-border rounded-xl w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-foreground">Quick Analytics</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Avg Fluid', value: `${avgFluid}%`, icon: TrendingDown, color: 'text-primary' },
            { label: 'Active Alerts', value: totalAlerts - ackAlerts, icon: AlertTriangle, color: 'text-critical' },
            { label: 'Response Rate', value: totalAlerts > 0 ? `${Math.round((ackAlerts / totalAlerts) * 100)}%` : 'N/A', icon: Activity, color: 'text-stable' },
            { label: 'Patients', value: patients.length, icon: Users, color: 'text-primary' },
          ].map(s => (
            <div key={s.label} className="bg-muted rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <s.icon className={`w-3.5 h-3.5 ${s.color}`} />
                <span className="text-[10px] text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-lg font-bold text-foreground font-mono">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Status Pie */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Status Distribution</h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={38} strokeWidth={0}>
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-3 mt-1">
              {statusData.map(s => (
                <div key={s.name} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  {s.name}: {s.value}
                </div>
              ))}
            </div>
          </div>

          {/* Ward Bar */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">By Ward</h3>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wardData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="stable" stackId="a" fill="hsl(152, 55%, 38%)" />
                  <Bar dataKey="warning" stackId="a" fill="hsl(35, 90%, 48%)" />
                  <Bar dataKey="critical" stackId="a" fill="hsl(0, 75%, 55%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsModal;
