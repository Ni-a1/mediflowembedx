import React from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { Users, CheckCircle, AlertTriangle, AlertOctagon } from 'lucide-react';
import { motion } from 'framer-motion';

const StatsOverview: React.FC = () => {
  const { patients } = useMonitoring();

  const total = patients.length;
  const stable = patients.filter(p => p.status === 'stable').length;
  const warning = patients.filter(p => p.status === 'warning').length;
  const critical = patients.filter(p => p.status === 'critical').length;

  const stats = [
    { label: 'Total Patients', value: total, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Stable', value: stable, icon: CheckCircle, color: 'text-stable', bg: 'bg-stable/10' },
    { label: 'Warning', value: warning, icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'Critical', value: critical, icon: AlertOctagon, color: 'text-critical', bg: 'bg-critical/10' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="bg-card border border-border rounded-xl p-4 flex items-center gap-4"
        >
          <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center flex-shrink-0`}>
            <s.icon className={`w-5 h-5 ${s.color}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground font-mono">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StatsOverview;
