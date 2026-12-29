import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { StockAlert, StockQuote, AlertHistory } from '../types';
import { addAlertHistory, loadAlerts, loadSettings, saveAlerts } from './storage';

export function checkAlertCondition(alert: StockAlert, quote: StockQuote): boolean {
  if (!alert.enabled) return false;
  switch (alert.type) {
    case 'PRICE_ABOVE': return quote.price >= alert.value;
    case 'PRICE_BELOW': return quote.price <= alert.value;
    case 'CHANGE_PERCENT': return Math.abs(quote.changePercent) >= Math.abs(alert.value);
    case 'VOLUME_SPIKE': return quote.volume >= alert.value;
    default: return false;
  }
}

function buildAlertMessage(alert: StockAlert, quote: StockQuote): string {
  const p = quote.currency === 'KRW'
    ? `${quote.price.toLocaleString('ko-KR')}원`
    : `$${quote.price.toFixed(2)}`;

  switch (alert.type) {
    case 'PRICE_ABOVE': return `${quote.name} ${p} (목표가 ${alert.value.toLocaleString()} 이상 도달)`;
    case 'PRICE_BELOW': return `${quote.name} ${p} (목표가 ${alert.value.toLocaleString()} 이하 도달)`;
    case 'CHANGE_PERCENT': return `${quote.name} ${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent.toFixed(2)}% (±${alert.value}% 조건 충족)`;
    case 'VOLUME_SPIKE': return `${quote.name} 거래량 급등: ${quote.volume.toLocaleString()}주`;
    default: return `${quote.name} 알림 조건 충족`;
  }
}

export async function triggerAlert(alert: StockAlert, quote: StockQuote): Promise<void> {
  const message = buildAlertMessage(alert, quote);

  if (Platform.OS !== 'web') {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `📈 ${quote.name} 알림`,
          body: message,
          sound: true,
        },
        trigger: null,
      });
    } catch {
      // notifications not available
    }
  }

  const history: AlertHistory = {
    id: `${alert.id}-${Date.now()}`,
    alertId: alert.id,
    symbol: alert.symbol,
    name: alert.name,
    type: alert.type,
    value: alert.value,
    triggeredPrice: quote.price,
    triggeredAt: Date.now(),
    message,
  };

  await addAlertHistory(history);
}

export async function checkAllAlerts(quotes: StockQuote[]): Promise<void> {
  const alerts = await loadAlerts();
  const settings = await loadSettings();

  if (!settings.pushEnabled) return;

  const quoteMap = new Map(quotes.map(q => [q.symbol, q]));
  const updatedAlerts = [...alerts];

  for (let i = 0; i < updatedAlerts.length; i++) {
    const alert = updatedAlerts[i];
    if (!alert.enabled) continue;
    const quote = quoteMap.get(alert.symbol);
    if (!quote) continue;
    if (checkAlertCondition(alert, quote)) {
      await triggerAlert(alert, quote);
      updatedAlerts[i] = { ...alert, triggeredAt: Date.now() };
    }
  }

  await saveAlerts(updatedAlerts);
}
