import React, { useState } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { Patient } from '@/types';
import PatientCard from './PatientCard';
import PatientModal from './PatientModal';
import { AlertOctagon, CheckCircle, RefreshCw, Plus, Search } from 'lucide-react';

const MonitoringZones: React.FC = () => {
  const {
    patients, removePatient, updatePatient, addPatient,
    searchQuery, setSearchQuery, wardFilter, setWardFilter,
    statusFilter, setStatusFilter, sortBy, setSortBy,
  } = useMonitoring();

  const [showModal, setShowModal] = useState(false);
  const [editPatient, setEditPatient] = useState<Patient | null>(null);

  const wards = Array.from(new Set(patients.map(p => p.ward))).sort();

  let filtered = patients.filter(p => {
    if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (wardFilter !== 'all' && p.ward !== wardFilter) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'ward') return a.ward.localeCompare(b.ward) || a.bedNumber.localeCompare(b.bedNumber);
    if (sortBy === 'bed') return a.bedNumber.localeCompare(b.bedNumber);
    if (sortBy === 'level') return a.fluidLevel - b.fluidLevel;
    return 0;
  });

  // Critical patients always float to top within needs-attention
  const needsAttention = filtered
    .filter(p => p.status === 'critical' || p.status === 'warning')
    .sort((a, b) => {
      if (a.status === 'critical' && b.status !== 'critical') return -1;
      if (b.status === 'critical' && a.status !== 'critical') return 1;
      return a.fluidLevel - b.fluidLevel; // lowest fluid first
    });
  const stable = filtered.filter(p => p.status === 'stable' && p.zone !== 'refill-completed');
  const refilled = filtered.filter(p => p.zone === 'refill-completed');

  const handleEdit = (patient: Patient) => {
    setEditPatient(patient);
    setShowModal(true);
  };

  const handleSave = (data: { name: string; patientId: string; ward: string; bedNumber: string; deviceId: string; nodeId: string }) => {
    if (editPatient) {
      updatePatient(editPatient.id, data);
    } else {
      addPatient(data);
    }
    setShowModal(false);
    setEditPatient(null);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search patients..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-4 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <select value={wardFilter} onChange={e => setWardFilter(e.target.value)} className="h-9 px-3 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
          <option value="all">All Wards</option>
          {wards.map(w => <option key={w} value={w}>{w}</option>)}
        </select>

        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-9 px-3 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
          <option value="all">All Status</option>
          <option value="stable">Stable</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>

        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="h-9 px-3 bg-muted border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
          <option value="ward">Sort by Ward</option>
          <option value="bed">Sort by Bed</option>
          <option value="level">Sort by Level</option>
        </select>

        <button
          onClick={() => { setEditPatient(null); setShowModal(true); }}
          className="h-9 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Patient
        </button>
      </div>

      {/* Zones */}
      <ZoneSection
        title="Needs Attention"
        icon={<AlertOctagon className="w-4 h-4 text-critical" />}
        patients={needsAttention}
        onRemove={removePatient}
        onEdit={handleEdit}
        emptyText="All patients are stable"
        highlight
      />
      <ZoneSection
        title="Stable"
        icon={<CheckCircle className="w-4 h-4 text-stable" />}
        patients={stable}
        onRemove={removePatient}
        onEdit={handleEdit}
        emptyText="No stable patients"
      />
      {refilled.length > 0 && (
        <ZoneSection
          title="Refill Completed"
          icon={<RefreshCw className="w-4 h-4 text-primary" />}
          patients={refilled}
          onRemove={removePatient}
          onEdit={handleEdit}
          emptyText=""
        />
      )}

      {showModal && (
        <PatientModal
          patient={editPatient}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditPatient(null); }}
        />
      )}
    </div>
  );
};

interface ZoneSectionProps {
  title: string;
  icon: React.ReactNode;
  patients: Patient[];
  onRemove: (id: string) => void;
  onEdit: (patient: Patient) => void;
  emptyText: string;
  highlight?: boolean;
}

const ZoneSection: React.FC<ZoneSectionProps> = ({ title, icon, patients, onRemove, onEdit, emptyText, highlight }) => (
  <div className={`rounded-xl border ${highlight && patients.length > 0 ? 'border-critical/20 bg-critical-muted/30' : 'border-border bg-card/50'} p-4`}>
    <div className="flex items-center gap-2 mb-3">
      {icon}
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{patients.length}</span>
    </div>
    {patients.length === 0 ? (
      <p className="text-xs text-muted-foreground py-4 text-center">{emptyText}</p>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto">
        {patients.map(p => (
          <PatientCard key={p.id} patient={p} onRemove={onRemove} onEdit={onEdit} />
        ))}
      </div>
    )}
  </div>
);

export default MonitoringZones;
