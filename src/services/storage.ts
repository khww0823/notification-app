import AsyncStorage from '@react-native-async-storage/async-storage';
import { WatchlistItem, StockAlert, AlertHistory, AppSettings } from '../types';
import { DEFAULT_WATCHLIST } from '../constants/stocks';

const KEYS = {
  watchlist: 'watchlist',
  alerts: 'alerts',
  alertHistory: 'alert_history',
  settings: 'settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  checkIntervalMinutes: 15,
  alertOutsideMarketHours: false,
  pushEnabled: true,
};

export async function loadWatchlist(): Promise<WatchlistItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.watchlist);
    if (!raw) {
      await AsyncStorage.setItem(KEYS.watchlist, JSON.stringify(DEFAULT_WATCHLIST));
      return DEFAULT_WATCHLIST;
    }
    return JSON.parse(raw) as WatchlistItem[];
  } catch {
    return DEFAULT_WATCHLIST;
  }
}

export async function saveWatchlist(items: WatchlistItem[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.watchlist, JSON.stringify(items));
}

export async function loadAlerts(): Promise<StockAlert[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.alerts);
    return raw ? (JSON.parse(raw) as StockAlert[]) : [];
  } catch {
    return [];
  }
}

export async function saveAlerts(alerts: StockAlert[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.alerts, JSON.stringify(alerts));
}

export async function loadAlertHistory(): Promise<AlertHistory[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.alertHistory);
    return raw ? (JSON.parse(raw) as AlertHistory[]) : [];
  } catch {
    return [];
  }
}

export async function addAlertHistory(entry: AlertHistory): Promise<void> {
  const history = await loadAlertHistory();
  const updated = [entry, ...history].slice(0, 50);
  await AsyncStorage.setItem(KEYS.alertHistory, JSON.stringify(updated));
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.settings);
    return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
