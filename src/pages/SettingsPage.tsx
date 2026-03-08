import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useThresholds } from '@/hooks/useThresholds';
import AppSidebar from '@/components/dashboard/AppSidebar';
import TopBar from '@/components/dashboard/TopBar';
import { Sun, Moon, Bell, Save, Check } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { config, update } = useThresholds();
  const [saved, setSaved] = React.useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex min-h-screen bg-background w-full">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 p-4 lg:p-6 overflow-auto pb-12">
          <div className="max-w-2xl">
            <h1 className="text-lg font-bold text-foreground mb-1">Settings</h1>
            <p className="text-xs text-muted-foreground mb-6">Configure system preferences and alert thresholds</p>

            {/* Appearance */}
            <section className="bg-card border border-border rounded-xl p-5 mb-4">
              <h2 className="text-sm font-semibold text-foreground mb-3">Appearance</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => isDark && toggleTheme()}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-all ${
                    !isDark ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border text-muted-foreground hover:border-primary/30'
                  }`}
                >
                  <Sun className="w-4 h-4" /> Light
                </button>
                <button
                  onClick={() => !isDark && toggleTheme()}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-all ${
                    isDark ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border text-muted-foreground hover:border-primary/30'
                  }`}
                >
                  <Moon className="w-4 h-4" /> Dark
                </button>
              </div>
            </section>

            {/* Alert Thresholds */}
            <section className="bg-card border border-border rounded-xl p-5 mb-4">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">Alert Thresholds</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-4">These values are saved to your browser and used in real-time by the dashboard to classify patient status.</p>

              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-foreground">Warning Level</label>
                    <span className="text-sm font-mono font-bold text-warning">{config.warningLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={60}
                    value={config.warningLevel}
                    onChange={e => {
                      const val = Number(e.target.value);
                      update({ warningLevel: val });
                      if (config.criticalLevel >= val) update({ criticalLevel: val - 5 });
                    }}
                    className="w-full accent-warning"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Patients below this level show a warning status.</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-foreground">Critical Level</label>
                    <span className="text-sm font-mono font-bold text-critical">{config.criticalLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={config.warningLevel - 5}
                    value={config.criticalLevel}
                    onChange={e => update({ criticalLevel: Number(e.target.value) })}
                    className="w-full accent-critical"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Patients below this level trigger critical alerts.</p>
                </div>
              </div>

              {/* Visual preview */}
              <div className="mt-5 p-3 bg-muted rounded-lg">
                <p className="text-[10px] text-muted-foreground mb-2 font-medium">Threshold Preview</p>
                <div className="relative h-3 bg-card rounded-full overflow-hidden border border-border">
                  <div className="absolute left-0 h-full bg-critical rounded-l-full" style={{ width: `${config.criticalLevel}%` }} />
                  <div className="absolute h-full bg-warning" style={{ left: `${config.criticalLevel}%`, width: `${config.warningLevel - config.criticalLevel}%` }} />
                  <div className="absolute h-full bg-stable rounded-r-full" style={{ left: `${config.warningLevel}%`, width: `${100 - config.warningLevel}%` }} />
                </div>
                <div className="flex justify-between mt-1 text-[10px] text-muted-foreground font-mono">
                  <span>0%</span>
                  <span>{config.criticalLevel}%</span>
                  <span>{config.warningLevel}%</span>
                  <span>100%</span>
                </div>
              </div>
            </section>

            {/* Device Configuration */}
            <section className="bg-card border border-border rounded-xl p-5 mb-4">
              <h2 className="text-sm font-semibold text-foreground mb-3">Device Configuration</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-foreground mb-1 block">Measurement Interval (seconds)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={config.measureInterval}
                    onChange={e => update({ measureInterval: Number(e.target.value) })}
                    className="w-32 h-9 px-3 bg-muted border border-border rounded-lg text-sm text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-foreground">Buzzer on Critical</p>
                    <p className="text-[10px] text-muted-foreground">Enable audible alert when fluid reaches critical level.</p>
                  </div>
                  <button
                    onClick={() => update({ buzzerEnabled: !config.buzzerEnabled })}
                    className={`w-10 h-6 rounded-full transition-colors relative ${config.buzzerEnabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${config.buzzerEnabled ? 'left-[18px]' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>
            </section>

            {/* Profile */}
            <section className="bg-card border border-border rounded-xl p-5 mb-4">
              <h2 className="text-sm font-semibold text-foreground mb-3">Account</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground text-xs">Name</span>
                  <p className="text-foreground">{user?.name || '—'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Email</span>
                  <p className="text-foreground">{user?.email || '—'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Role</span>
                  <p className="text-foreground capitalize">{user?.role || '—'}</p>
                </div>
              </div>
            </section>

            <button
              onClick={handleSave}
              className="h-10 px-5 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? 'Saved!' : 'Save Configuration'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
