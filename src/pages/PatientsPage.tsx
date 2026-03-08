import React, { useState, useRef, useCallback } from 'react';
import { useMonitoring } from '@/context/MonitoringContext';
import { Patient } from '@/types';
import AppSidebar from '@/components/dashboard/AppSidebar';
import TopBar from '@/components/dashboard/TopBar';
import PatientModal from '@/components/dashboard/PatientModal';
import { Search, Plus, Edit2, Trash2, Battery, Clock, ChevronDown, ChevronUp, Cpu } from 'lucide-react';

const HoldDeleteBtn: React.FC<{ onConfirm: () => void }> = ({ onConfirm }) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const start = useCallback(() => {
    setHolding(true);
    let elapsed = 0;
    intervalRef.current = setInterval(() => {
      elapsed += 50;
      setProgress(Math.min((elapsed / 2000) * 100, 100));
      if (elapsed >= 2000) {
        clearInterval(intervalRef.current);
        onConfirm();
        setHolding(false);
        setProgress(0);
      }
    }, 50);
  }, [onConfirm]);

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    setHolding(false);
    setProgress(0);
  }, []);

  return (
    <button
      onMouseDown={start} onMouseUp={stop} onMouseLeave={stop}
      onTouchStart={start} onTouchEnd={stop}
      className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-critical hover:bg-critical-muted relative overflow-hidden select-none"
      onClick={e => e.stopPropagation()}
    >
      {holding && <div className="absolute inset-0 bg-critical/20" style={{ width: `${progress}%` }} />}
      <Trash2 className="w-3.5 h-3.5 relative z-10" />
    </button>
  );
};

const PatientsPage: React.FC = () => {
  const {
    patients, removePatient, updatePatient, addPatient,
    searchQuery, setSearchQuery, wardFilter, setWardFilter, sortBy, setSortBy,
  } = useMonitoring();

  const [showModal, setShowModal] = useState(false);
  const [editPatient, setEditPatient] = useState<Patient | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const wards = Array.from(new Set(patients.map(p => p.ward))).sort();

  let filtered = patients.filter(p => {
    if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase()) && !p.patientId.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (wardFilter !== 'all' && p.ward !== wardFilter) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'ward') return a.ward.localeCompare(b.ward) || a.bedNumber.localeCompare(b.bedNumber);
    if (sortBy === 'bed') return a.bedNumber.localeCompare(b.bedNumber);
    if (sortBy === 'level') return a.fluidLevel - b.fluidLevel;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0;
  });

  const handleSave = (data: { name: string; patientId: string; ward: string; bedNumber: string; deviceId: string; nodeId: string }) => {
    if (editPatient) {
      updatePatient(editPatient.id, data);
    } else {
      addPatient(data);
    }
    setShowModal(false);
    setEditPatient(null);
  };

  const statusColor = (s: string) => {
    if (s === 'critical') return 'bg-critical text-critical-foreground';
    if (s === 'warning') return 'bg-warning text-warning-foreground';
    return 'bg-stable text-stable-foreground';
  };

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 p-4 lg:p-6 overflow-auto pb-12">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-lg font-bold text-foreground">Patient Directory</h1>
              <p className="text-xs text-muted-foreground">{patients.length} patients being monitored</p>
            </div>
            <button
              onClick={() => { setEditPatient(null); setShowModal(true); }}
              className="h-9 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Patient
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <select value={wardFilter} onChange={e => setWardFilter(e.target.value)} className="h-9 px-3 bg-muted border border-border rounded-lg text-sm text-foreground">
              <option value="all">All Wards</option>
              {wards.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="h-9 px-3 bg-muted border border-border rounded-lg text-sm text-foreground">
              <option value="ward">Sort: Ward</option>
              <option value="bed">Sort: Bed</option>
              <option value="level">Sort: Fluid Level</option>
              <option value="name">Sort: Name</option>
            </select>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Patient</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">ID</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Node</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Ward</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Bed</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Fluid</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Status</th>
                    <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => {
                    const expanded = expandedId === p.id;
                    const timeSince = Math.round((Date.now() - p.lastUpdate.getTime()) / 60000);
                    return (
                      <React.Fragment key={p.id}>
                        <tr
                          className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors group"
                          onClick={() => setExpandedId(expanded ? null : p.id)}
                        >
                          <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                          <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.patientId}</td>
                          <td className="px-4 py-3">
                            <span className="font-mono text-xs text-primary bg-primary/10 px-1.5 py-0.5 rounded">{p.nodeId}</span>
                          </td>
                          <td className="px-4 py-3 text-foreground">{p.ward}</td>
                          <td className="px-4 py-3 text-foreground">{p.bedNumber}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${p.status === 'critical' ? 'bg-critical' : p.status === 'warning' ? 'bg-warning' : 'bg-stable'}`}
                                  style={{ width: `${p.fluidLevel}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-bold text-foreground">{Math.round(p.fluidLevel)}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${statusColor(p.status)}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={e => { e.stopPropagation(); setEditPatient(p); setShowModal(true); }}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <HoldDeleteBtn onConfirm={() => removePatient(p.id)} />
                              {expanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
                            </div>
                          </td>
                        </tr>
                        {expanded && (
                          <tr className="bg-muted/20">
                            <td colSpan={8} className="px-4 py-3">
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                                <div>
                                  <span className="text-muted-foreground">Device ID</span>
                                  <p className="font-mono text-foreground mt-0.5">{p.deviceId}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Node ID</span>
                                  <p className="font-mono text-foreground mt-0.5">{p.nodeId}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Distance</span>
                                  <p className="font-mono text-foreground mt-0.5">{p.distance} cm</p>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Battery className="w-3 h-3 text-muted-foreground" />
                                  <span className="text-muted-foreground">Battery:</span>
                                  <span className="font-mono text-foreground">{Math.round(p.batteryLevel)}%</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-muted-foreground" />
                                  <span className="text-muted-foreground">Updated:</span>
                                  <span className="text-foreground">{timeSince < 1 ? 'Just now' : `${timeSince}m ago`}</span>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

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

export default PatientsPage;
