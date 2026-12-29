import React from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { StockAlert, AlertType } from '../types';
import { colors, radius, fontSize, spacing } from '../constants/theme';

function alertLabel(type: AlertType, value: number): string {
  switch (type) {
    case 'PRICE_ABOVE': return `목표가 ≥ ${value.toLocaleString()}`;
    case 'PRICE_BELOW': return `목표가 ≤ ${value.toLocaleString()}`;
    case 'CHANGE_PERCENT': return `등락률 ±${value}%`;
    case 'VOLUME_SPIKE': return `거래량 ≥ ${value.toLocaleString()}주`;
  }
}

function alertEmoji(type: AlertType): string {
  switch (type) {
    case 'PRICE_ABOVE': return '📈';
    case 'PRICE_BELOW': return '📉';
    case 'CHANGE_PERCENT': return '📊';
    case 'VOLUME_SPIKE': return '🔥';
  }
}

interface Props {
  alert: StockAlert;
  onToggle: () => void;
  onDelete: () => void;
}

export default function AlertCard({ alert, onToggle, onDelete }: Props) {
  return (
    <View style={[styles.card, !alert.enabled && styles.disabled]}>
      <Text style={styles.emoji}>{alertEmoji(alert.type)}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{alert.name}</Text>
        <Text style={styles.symbol}>{alert.symbol.replace('.KS', '').replace('.KQ', '')}</Text>
        <Text style={styles.condition}>{alertLabel(alert.type, alert.value)}</Text>
        {alert.triggeredAt && (
          <Text style={styles.triggered}>
            마지막 트리거: {new Date(alert.triggeredAt).toLocaleString('ko-KR')}
          </Text>
        )}
      </View>
      <View style={styles.actions}>
        <Switch
          value={alert.enabled}
          onValueChange={onToggle}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#fff"
        />
        <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>삭제</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabled: { opacity: 0.5 },
  emoji: { fontSize: 28, marginRight: 12 },
  info: { flex: 1 },
  name: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  symbol: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 1 },
  condition: { fontSize: fontSize.sm, color: colors.primary, marginTop: 4, fontWeight: '600' },
  triggered: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  actions: { alignItems: 'center', gap: 8 },
  deleteBtn: { marginTop: 4, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: colors.danger + '22', borderRadius: 6 },
  deleteText: { fontSize: fontSize.xs, color: colors.danger, fontWeight: '700' },
});
