import { useState, useEffect, useCallback } from 'react';
import { ThresholdConfig } from '@/types';

const STORAGE_KEY = 'mediflow-thresholds';

const DEFAULT_CONFIG: ThresholdConfig = {
  warningLevel: 35,
  criticalLevel: 15,
  measureInterval: 5,
  buzzerEnabled: true,
};

export function loadThresholds(): ThresholdConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_CONFIG;
}

export function saveThresholds(config: ThresholdConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function useThresholds() {
  const [config, setConfig] = useState<ThresholdConfig>(loadThresholds);

  const update = useCallback((partial: Partial<ThresholdConfig>) => {
    setConfig(prev => {
      const next = { ...prev, ...partial };
      saveThresholds(next);
      return next;
    });
  }, []);

  // Listen for changes from other tabs/components
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(e.newValue) });
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  return { config, update };
}
