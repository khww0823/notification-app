import { useState, useEffect, useCallback } from 'react';
import { StockAlert, AlertHistory } from '../types';
import { loadAlerts, saveAlerts, loadAlertHistory } from '../services/storage';

export function useAlerts() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [history, setHistory] = useState<AlertHistory[]>([]);

  const reload = useCallback(async () => {
    const [a, h] = await Promise.all([loadAlerts(), loadAlertHistory()]);
    setAlerts(a);
    setHistory(h.slice(0, 10));
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const addAlert = useCallback(async (alert: StockAlert) => {
    const updated = [...alerts, alert];
    setAlerts(updated);
    await saveAlerts(updated);
  }, [alerts]);

  const removeAlert = useCallback(async (id: string) => {
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    await saveAlerts(updated);
  }, [alerts]);

  const toggleAlert = useCallback(async (id: string) => {
    const updated = alerts.map(a =>
      a.id === id ? { ...a, enabled: !a.enabled } : a
    );
    setAlerts(updated);
    await saveAlerts(updated);
  }, [alerts]);

  return { alerts, history, addAlert, removeAlert, toggleAlert, reload };
}
