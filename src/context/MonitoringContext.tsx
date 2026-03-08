import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { Patient, Alert, ActivityLogEntry, PatientStatus, MonitoringZone, SerialStatus } from '@/types';
import { loadThresholds } from '@/hooks/useThresholds';
import { supabase } from '@/integrations/supabase/client';

interface MonitoringContextType {
  patients: Patient[];
  alerts: Alert[];
  activityLog: ActivityLogEntry[];
  addPatient: (patient: Omit<Patient, 'id' | 'fluidLevel' | 'distance' | 'status' | 'batteryLevel' | 'lastUpdate' | 'zone'>) => void;
  removePatient: (id: string) => void;
  updatePatient: (id: string, data: Partial<Patient>) => void;
  acknowledgeAlert: (alertId: string) => void;
  focusMode: boolean;
  setFocusMode: (v: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  wardFilter: string;
  setWardFilter: (w: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  serialStatus: SerialStatus;
  setSerialStatus: (s: SerialStatus) => void;
}

const MonitoringContext = createContext<MonitoringContextType | null>(null);

export const useMonitoring = () => {
  const ctx = useContext(MonitoringContext);
  if (!ctx) throw new Error('useMonitoring must be used within MonitoringProvider');
  return ctx;
};

const generateId = () => Math.random().toString(36).substr(2, 9);

function getStatus(level: number): PatientStatus {
  const thresholds = loadThresholds();
  if (level <= thresholds.criticalLevel) return 'critical';
  if (level <= thresholds.warningLevel) return 'warning';
  return 'stable';
}

function getZone(status: PatientStatus): MonitoringZone {
  if (status === 'critical' || status === 'warning') return 'needs-attention';
  return 'stable';
}

const WARDS = ['ICU', 'General', 'Pediatrics', 'Surgery', 'Emergency'];
const NAMES = [
  'Maria Santos', 'Juan Reyes', 'Ana Garcia', 'Carlos Lopez',
  'Elena Cruz', 'Pedro Martinez', 'Sofia Hernandez', 'Miguel Torres',
  'Isabella Ramos', 'Diego Flores', 'Valentina Diaz', 'Andres Morales'
];

function createMockPatients(): Patient[] {
  return NAMES.map((name, i) => {
    const level = Math.floor(Math.random() * 85) + 10;
    const status = getStatus(level);
    return {
      id: generateId(),
      name,
      patientId: `P-${1001 + i}`,
      ward: WARDS[i % WARDS.length],
      bedNumber: `${Math.floor(i / 3) + 1}${String.fromCharCode(65 + (i % 3))}`,
      deviceId: `DD-${2001 + i}`,
      nodeId: `Node #${String(i + 1).padStart(2, '0')}`,
      fluidLevel: level,
      distance: Math.round((100 - level) * 0.25 * 10) / 10,
      status,
      batteryLevel: Math.floor(Math.random() * 40) + 60,
      lastUpdate: new Date(Date.now() - Math.random() * 600000),
      zone: getZone(status),
    };
  });
}

export const MonitoringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>(createMockPatients);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [focusMode, setFocusMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wardFilter, setWardFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('ward');
  const [serialStatus, setSerialStatus] = useState<SerialStatus>('disconnected');

  const addLog = useCallback((type: ActivityLogEntry['type'], message: string, patientName?: string) => {
    setActivityLog(prev => [{
      id: generateId(),
      type,
      message,
      timestamp: new Date(),
      patientName,
    }, ...prev].slice(0, 100));
  }, []);

  // Simulate real-time data changes (fallback when no hardware connected)
  useEffect(() => {
    if (serialStatus === 'connected') return; // Skip simulation when hardware is live
    const interval = setInterval(() => {
      setPatients(prev => prev.map(p => {
        const delta = (Math.random() - 0.3) * 3;
        const newLevel = Math.max(2, Math.min(100, p.fluidLevel + delta));
        const newStatus = getStatus(newLevel);
        const oldStatus = p.status;

        if (newStatus !== oldStatus) {
          addLog('status_change', `${p.name} status changed from ${oldStatus} to ${newStatus}`, p.name);

          if (newStatus === 'critical' && oldStatus !== 'critical') {
            setAlerts(prev => [{
              id: generateId(),
              patientId: p.id,
              patientName: p.name,
              ward: p.ward,
              bedNumber: p.bedNumber,
              triggeredAt: new Date(),
              acknowledged: false,
            }, ...prev]);
            addLog('alert_triggered', `Critical alert for ${p.name} in ${p.ward} Bed ${p.bedNumber}`, p.name);
          }
        }

        return {
          ...p,
          fluidLevel: Math.round(newLevel * 10) / 10,
          distance: Math.round((100 - newLevel) * 0.25 * 10) / 10,
          status: newStatus,
          zone: getZone(newStatus),
          batteryLevel: Math.max(5, p.batteryLevel - Math.random() * 0.1),
          lastUpdate: new Date(),
        };
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [addLog, serialStatus]);

  // Real-time subscription to sensor_readings from Cloud
  useEffect(() => {
    const channel = supabase
      .channel('sensor-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sensor_readings' },
        (payload) => {
          const { node_id, fluid_level, distance, battery_level } = payload.new as any;
          
          setSerialStatus('connected');

          setPatients(prev => {
            const idx = prev.findIndex(p => p.nodeId === node_id);
            if (idx === -1) return prev;

            const p = prev[idx];
            const newLevel = Number(fluid_level);
            const newStatus = getStatus(newLevel);
            const oldStatus = p.status;

            if (newStatus !== oldStatus) {
              addLog('status_change', `${p.name} status changed from ${oldStatus} to ${newStatus}`, p.name);
              if (newStatus === 'critical' && oldStatus !== 'critical') {
                setAlerts(a => [{
                  id: generateId(),
                  patientId: p.id,
                  patientName: p.name,
                  ward: p.ward,
                  bedNumber: p.bedNumber,
                  triggeredAt: new Date(),
                  acknowledged: false,
                }, ...a]);
                addLog('alert_triggered', `Critical alert for ${p.name} in ${p.ward} Bed ${p.bedNumber}`, p.name);
              }
            }

            const updated = [...prev];
            updated[idx] = {
              ...p,
              fluidLevel: Math.round(newLevel * 10) / 10,
              distance: Number(distance),
              status: newStatus,
              zone: getZone(newStatus),
              batteryLevel: battery_level != null ? Number(battery_level) : p.batteryLevel,
              lastUpdate: new Date(),
            };
            return updated;
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [addLog]);

  const addPatient = useCallback((data: Omit<Patient, 'id' | 'fluidLevel' | 'distance' | 'status' | 'batteryLevel' | 'lastUpdate' | 'zone'>) => {
    const level = 95;
    const patient: Patient = {
      ...data,
      id: generateId(),
      fluidLevel: level,
      distance: 1.25,
      status: 'stable',
      batteryLevel: 100,
      lastUpdate: new Date(),
      zone: 'stable',
    };
    setPatients(prev => [...prev, patient]);
    addLog('patient_added', `${data.name} added to ${data.ward} Bed ${data.bedNumber}`, data.name);
  }, [addLog]);

  const removePatient = useCallback((id: string) => {
    setPatients(prev => {
      const p = prev.find(x => x.id === id);
      if (p) addLog('patient_removed', `${p.name} removed from monitoring`, p.name);
      return prev.filter(x => x.id !== id);
    });
  }, [addLog]);

  const updatePatient = useCallback((id: string, data: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  }, []);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, acknowledged: true, acknowledgedAt: new Date() } : a));
    const alert = alerts.find(a => a.id === alertId);
    if (alert) addLog('alert_acknowledged', `Alert for ${alert.patientName} acknowledged`, alert.patientName);
  }, [alerts, addLog]);

  return (
    <MonitoringContext.Provider value={{
      patients, alerts, activityLog,
      addPatient, removePatient, updatePatient, acknowledgeAlert,
      focusMode, setFocusMode,
      searchQuery, setSearchQuery,
      wardFilter, setWardFilter,
      statusFilter, setStatusFilter,
      sortBy, setSortBy,
      serialStatus, setSerialStatus,
    }}>
      {children}
    </MonitoringContext.Provider>
  );
};
