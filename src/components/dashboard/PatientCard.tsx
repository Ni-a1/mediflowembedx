import React, { useState, useRef, useCallback } from 'react';
import { Patient } from '@/types';
import { Battery, Clock, AlertTriangle, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

interface PatientCardProps {
  patient: Patient;
  onRemove?: (id: string) => void;
  onEdit?: (patient: Patient) => void;
}

const statusConfig = {
  stable: { border: 'border-stable/30', bg: 'bg-stable-muted', label: 'Stable', labelBg: 'bg-stable/15 text-stable' },
  warning: { border: 'border-warning/30', bg: 'bg-warning-muted', label: 'Warning', labelBg: 'bg-warning/15 text-warning' },
  critical: { border: 'border-critical/40', bg: 'bg-critical-muted', label: 'Critical', labelBg: 'bg-critical/15 text-critical' },
};

const HoldToDeleteButton: React.FC<{ onConfirm: () => void }> = ({ onConfirm }) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const HOLD_DURATION = 2000;
  const TICK = 50;

  const startHold = useCallback(() => {
    setHolding(true);
    setProgress(0);
    let elapsed = 0;
    intervalRef.current = setInterval(() => {
      elapsed += TICK;
      const pct = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setProgress(pct);
      if (elapsed >= HOLD_DURATION) {
        clearInterval(intervalRef.current);
        onConfirm();
        setHolding(false);
        setProgress(0);
      }
    }, TICK);
  }, [onConfirm]);

  const cancelHold = useCallback(() => {
    clearInterval(intervalRef.current);
    setHolding(false);
    setProgress(0);
  }, []);

  return (
    <button
      onMouseDown={startHold}
      onMouseUp={cancelHold}
      onMouseLeave={cancelHold}
      onTouchStart={startHold}
      onTouchEnd={cancelHold}
      className="flex-1 text-xs py-1.5 rounded-md bg-critical-muted text-critical hover:bg-critical/20 transition-colors relative overflow-hidden select-none"
    >
      {holding && (
        <div
          className="absolute inset-0 bg-critical/20 transition-none"
          style={{ width: `${progress}%` }}
        />
      )}
      <span className="relative z-10">{holding ? 'Hold…' : 'Remove'}</span>
    </button>
  );
};

const PatientCard: React.FC<PatientCardProps> = ({ patient, onRemove, onEdit }) => {
  const config = statusConfig[patient.status];
  const timeSince = Math.round((Date.now() - patient.lastUpdate.getTime()) / 60000);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-card border ${config.border} rounded-xl p-4 hover:shadow-lg transition-shadow ${
        patient.status === 'critical' ? 'animate-pulse-critical shadow-critical-glow' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground text-sm truncate">{patient.name}</h3>
            {patient.status === 'critical' && (
              <AlertTriangle className="w-4 h-4 text-critical flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {patient.ward} · Bed {patient.bedNumber}
          </p>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${config.labelBg}`}>
          {config.label}
        </span>
      </div>

      {/* Fluid Level Indicator */}
      <div className="flex items-end gap-3 mb-3">
        <div className="relative w-10 h-20 rounded-lg border-2 border-border overflow-hidden bg-muted">
          <motion.div
            className={`absolute bottom-0 left-0 right-0 rounded-b-md ${
              patient.status === 'critical' ? 'bg-critical' :
              patient.status === 'warning' ? 'bg-warning' : 'bg-stable'
            }`}
            initial={false}
            animate={{ height: `${patient.fluidLevel}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
          <div className="absolute inset-0 flex flex-col justify-between py-1 px-0.5 pointer-events-none">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="w-1.5 h-px bg-border/60" />
            ))}
          </div>
        </div>
        <div>
          <p className="text-2xl font-extrabold font-mono text-foreground">{Math.round(patient.fluidLevel)}%</p>
          <p className="text-[10px] text-muted-foreground">Fluid Level</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <Cpu className="w-3 h-3" />
          <span className="font-mono">{patient.nodeId}</span>
        </div>
        <div className="flex items-center gap-1">
          <Battery className="w-3 h-3" />
          <span>{Math.round(patient.batteryLevel)}%</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{timeSince < 1 ? 'Just now' : `${timeSince}m ago`}</span>
        </div>
      </div>

      {(onEdit || onRemove) && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-border">
          {onEdit && (
            <button
              onClick={() => onEdit(patient)}
              className="flex-1 text-xs py-1.5 rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              Edit
            </button>
          )}
          {onRemove && (
            <HoldToDeleteButton onConfirm={() => onRemove(patient.id)} />
          )}
        </div>
      )}
    </motion.div>
  );
};

export default PatientCard;
