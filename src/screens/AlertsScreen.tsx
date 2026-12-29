import React, { useState } from 'react';
import {
  View, Text, StyleSheet,
  TouchableOpacity, StatusBar, SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAlerts } from '../hooks/useAlerts';
import AlertCard from '../components/AlertCard';
import AddAlertModal from '../components/AddAlertModal';
import { StockAlert, AlertHistory } from '../types';
import { colors, fontSize, spacing, radius } from '../constants/theme';

function alertTypeKr(type: string): string {
  const map: Record<string, string> = {
    PRICE_ABOVE: '목표가↑', PRICE_BELOW: '목표가↓',
    CHANGE_PERCENT: '등락률', VOLUME_SPIKE: '거래량',
  };
  return map[type] ?? type;
}

export default function AlertsScreen() {
  const { alerts, history, addAlert, removeAlert, toggleAlert } = useAlerts();
  const [showAdd, setShowAdd] = useState(false);

  const sections: { title: string; data: (StockAlert | AlertHistory)[]; type: string }[] = [
    { title: `🔔 등록된 알림 (${alerts.length})`, data: alerts as (StockAlert | AlertHistory)[], type: 'alert' },
    { title: `📋 알림 이력 (최근 ${history.length}건)`, data: history as (StockAlert | AlertHistory)[], type: 'history' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>알림</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={styles.addBtnText}>+ 알림 추가</Text>
        </TouchableOpacity>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item, i) => ('id' in item ? item.id : String(i))}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item, section }) => {
          if (section.type === 'alert') {
            const alert = item as unknown as StockAlert;
            return (
              <AlertCard
                alert={alert}
                onToggle={() => toggleAlert(alert.id)}
                onDelete={() => removeAlert(alert.id)}
              />
            );
          }
          const h = item as unknown as AlertHistory;
          return (
            <View style={styles.historyRow}>
              <View style={styles.historyLeft}>
                <Text style={styles.historyName}>{h.name}</Text>
                <Text style={styles.historyMsg} numberOfLines={2}>{h.message}</Text>
              </View>
              <View style={styles.historyRight}>
                <View style={styles.historyBadge}>
                  <Text style={styles.historyBadgeText}>{alertTypeKr(h.type)}</Text>
                </View>
                <Text style={styles.historyTime}>
                  {new Date(h.triggeredAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                </Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔕</Text>
            <Text style={styles.emptyText}>등록된 알림이 없습니다</Text>
          </View>
        }
        contentContainerStyle={styles.list}
      />

      <AddAlertModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={addAlert}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  addBtn: { backgroundColor: colors.primary + '22', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: colors.primary },
  addBtnText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  list: { padding: spacing.md },
  sectionHeader: { marginBottom: spacing.sm, marginTop: spacing.md },
  sectionTitle: { fontSize: fontSize.sm, fontWeight: '800', color: colors.textSub, textTransform: 'uppercase', letterSpacing: 0.5 },
  historyRow: {
    flexDirection: 'row', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  historyLeft: { flex: 1, marginRight: spacing.sm },
  historyName: { fontSize: fontSize.sm, fontWeight: '700', color: colors.text, marginBottom: 4 },
  historyMsg: { fontSize: fontSize.xs, color: colors.textSub, lineHeight: 16 },
  historyRight: { alignItems: 'flex-end', gap: 6 },
  historyBadge: { backgroundColor: colors.primary + '22', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  historyBadgeText: { fontSize: fontSize.xs, color: colors.primary, fontWeight: '700' },
  historyTime: { fontSize: fontSize.xs, color: colors.textSub },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: fontSize.md, color: colors.textSub },
});
