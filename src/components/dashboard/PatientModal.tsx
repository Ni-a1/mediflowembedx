import React, { useState } from 'react';
import { Patient } from '@/types';
import { X } from 'lucide-react';

interface PatientModalProps {
  patient: Patient | null;
  onSave: (data: { name: string; patientId: string; ward: string; bedNumber: string; deviceId: string; nodeId: string }) => void;
  onClose: () => void;
}

const PatientModal: React.FC<PatientModalProps> = ({ patient, onSave, onClose }) => {
  const [name, setName] = useState(patient?.name || '');
  const [patientId, setPatientId] = useState(patient?.patientId || '');
  const [ward, setWard] = useState(patient?.ward || '');
  const [bedNumber, setBedNumber] = useState(patient?.bedNumber || '');
  const [deviceId, setDeviceId] = useState(patient?.deviceId || '');
  const [nodeId, setNodeId] = useState(patient?.nodeId || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !patientId || !ward || !bedNumber || !deviceId || !nodeId) return;
    onSave({ name, patientId, ward, bedNumber, deviceId, nodeId });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-card border border-border rounded-xl w-full max-w-md p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-foreground">{patient ? 'Edit Patient' : 'Add New Patient'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Patient Name', value: name, setter: setName, placeholder: 'Maria Santos' },
            { label: 'Patient ID', value: patientId, setter: setPatientId, placeholder: 'P-1001' },
            { label: 'Ward', value: ward, setter: setWard, placeholder: 'ICU' },
            { label: 'Bed Number', value: bedNumber, setter: setBedNumber, placeholder: '1A' },
            { label: 'Device ID', value: deviceId, setter: setDeviceId, placeholder: 'DD-2001' },
            { label: 'Hardware Node ID', value: nodeId, setter: setNodeId, placeholder: 'Node #01' },
          ].map(f => (
            <div key={f.label}>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{f.label}</label>
              <input
                type="text"
                value={f.value}
                onChange={e => f.setter(e.target.value)}
                placeholder={f.placeholder}
                className="w-full h-10 px-4 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              {f.label === 'Hardware Node ID' && (
                <p className="text-[10px] text-muted-foreground mt-1">Maps this patient to a specific Arduino sensor node.</p>
              )}
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 bg-muted text-foreground text-sm font-medium rounded-lg hover:bg-muted/80">
              Cancel
            </button>
            <button type="submit" className="flex-1 h-10 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90">
              {patient ? 'Save Changes' : 'Add Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientModal;
