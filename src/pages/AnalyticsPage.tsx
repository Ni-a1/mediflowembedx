import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import AppSidebar from '@/components/dashboard/AppSidebar';
import TopBar from '@/components/dashboard/TopBar';
import { BarChart3, TrendingDown, AlertTriangle, Users, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AnalyticsPage: React.FC = () => {
  const { patients, alerts, activityLog } = useMonitoring();

  const stable = patients.filter(p => p.status === 'stable').length;
  const warning = patients.filter(p => p.status === 'warning').length;
  const critical = patients.filter(p => p.status === 'critical').length;

  const statusData = [
    { name: 'Stable', value: stable, color: 'hsl(152, 55%, 38%)' },
    { name: 'Warning', value: warning, color: 'hsl(35, 90%, 48%)' },
    { name: 'Critical', value: critical, color: 'hsl(0, 75%, 55%)' },
  ];

  // Ward breakdown
  const wardMap = new Map<string, { stable: number; warning: number; critical: number }>();
  patients.forEach(p => {
    if (!wardMap.has(p.ward)) wardMap.set(p.ward, { stable: 0, warning: 0, critical: 0 });
    wardMap.get(p.ward)![p.status]++;
  });
  const wardData = Array.from(wardMap.entries()).map(([name, counts]) => ({ name, ...counts })).sort((a, b) => a.name.localeCompare(b.name));

  // Average fluid level per ward
  const avgByWard = Array.from(wardMap.keys()).map(ward => {
    const wp = patients.filter(p => p.ward === ward);
    const avg = wp.reduce((s, p) => s + p.fluidLevel, 0) / wp.length;
    return { ward, avg: Math.round(avg) };
  }).sort((a, b) => a.ward.localeCompare(b.ward));

  const totalAlerts = alerts.length;
  const ackAlerts = alerts.filter(a => a.acknowledged).length;

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 p-4 lg:p-6 overflow-auto space-y-5">
          <div>
            <h1 className="text-lg font-bold text-foreground">Analytics</h1>
            <p className="text-xs text-muted-foreground">System-wide monitoring insights</p>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Avg Fluid Level', value: `${Math.round(patients.reduce((s, p) => s + p.fluidLevel, 0) / (patients.length || 1))}%`, icon: TrendingDown, color: 'text-primary' },
              { label: 'Active Alerts', value: totalAlerts - ackAlerts, icon: AlertTriangle, color: 'text-critical' },
              { label: 'Response Rate', value: totalAlerts > 0 ? `${Math.round((ackAlerts / totalAlerts) * 100)}%` : 'N/A', icon: Activity, color: 'text-stable' },
              { label: 'Total Patients', value: patients.length, icon: Users, color: 'text-primary' },
            ].map(s => (
              <div key={s.label} className="bg-card border border-border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className="text-xl font-bold text-foreground font-mono">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Status Distribution */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground mb-4">Status Distribution</h2>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40} strokeWidth={0}>
                      {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {statusData.map(s => (
                  <div key={s.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    {s.name}: {s.value}
                  </div>
                ))}
              </div>
            </div>

            {/* Ward Breakdown */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground mb-4">Patients by Ward</h2>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={wardData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="stable" stackId="a" fill="hsl(152, 55%, 38%)" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="warning" stackId="a" fill="hsl(35, 90%, 48%)" />
                    <Bar dataKey="critical" stackId="a" fill="hsl(0, 75%, 55%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Avg fluid by ward */}
            <div className="bg-card border border-border rounded-xl p-5 lg:col-span-2">
              <h2 className="text-sm font-semibold text-foreground mb-4">Average Fluid Level by Ward</h2>
              <div className="space-y-3">
                {avgByWard.map(w => (
                  <div key={w.ward} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-20">{w.ward}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${w.avg < 20 ? 'bg-critical' : w.avg < 40 ? 'bg-warning' : 'bg-stable'}`}
                        style={{ width: `${w.avg}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-foreground w-10 text-right">{w.avg}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;