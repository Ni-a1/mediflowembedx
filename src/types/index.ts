export type PatientStatus = 'stable' | 'warning' | 'critical';
export type UserRole = 'doctor' | 'nurse' | 'administrator';
export type MonitoringZone = 'needs-attention' | 'stable' | 'refill-completed';

export interface Patient {
  id: string;
  name: string;
  patientId: string;
  ward: string;
  bedNumber: string;
  deviceId: string;
  fluidLevel: number;
  distance: number;
  status: PatientStatus;
  batteryLevel: number;
  lastUpdate: Date;
  zone: MonitoringZone;
}

export interface Alert {
  id: string;
  patientId: string;
  patientName: string;
  ward: string;
  bedNumber: string;
  triggeredAt: Date;
  acknowledged: boolean;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
}

export interface ActivityLogEntry {
  id: string;
  type: 'status_change' | 'device_update' | 'alert_acknowledged' | 'patient_added' | 'patient_removed' | 'alert_triggered';
  message: string;
  timestamp: Date;
  patientName?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
