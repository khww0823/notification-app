import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Switch, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppSettings } from '../types';
import { loadSettings, saveSettings } from '../services/storage';
import { useAlerts } from '../hooks/useAlerts';
import { colors, fontSize, spacing, radius } from '../constants/theme';

const INTERVALS: Array<{ label: string; value: 15 | 30 | 60 }> = [
  { label: '15분', value: 15 },
  { label: '30분', value: 30 },
  { label: '1시간', value: 60 },
];

export default function SettingsScreen() {
  const [settings, setSettings] = useState<AppSettings>({
    checkIntervalMinutes: 15,
    alertOutsideMarketHours: false,
    pushEnabled: true,
  });
  const { alerts } = useAlerts();

  useEffect(() => { loadSettings().then(setSettings); }, []);

  const update = async (patch: Partial<AppSettings>) => {
    const updated = { ...settings, ...patch };
    setSettings(updated);
    await saveSettings(updated);
  };

  const activeAlerts = alerts.filter(a => a.enabled).length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>설정</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{alerts.length}</Text>
            <Text style={styles.statLabel}>전체 알림</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{activeAlerts}</Text>
            <Text style={styles.statLabel}>활성 알림</Text>
          </View>
        </View>

        {/* Push 알림 */}
        <Text style={styles.sectionTitle}>알림 설정</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View>
              <Text style={styles.rowLabel}>푸시 알림</Text>
              <Text style={styles.rowSub}>가격 조건 충족 시 알림 수신</Text>
            </View>
            <Switch
              value={settings.pushEnabled}
              onValueChange={v => update({ pushEnabled: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <View>
              <Text style={styles.rowLabel}>장 외 시간 알림</Text>
              <Text style={styles.rowSub}>프리마켓·시간외 거래 포함</Text>
            </View>
            <Switch
              value={settings.alertOutsideMarketHours}
              onValueChange={v => update({ alertOutsideMarketHours: v })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* 체크 주기 */}
        <Text style={styles.sectionTitle}>가격 확인 주기</Text>
        <View style={styles.card}>
          {INTERVALS.map((interval, i) => (
            <React.Fragment key={interval.value}>
              <TouchableOpacity
                style={styles.row}
                onPress={() => update({ checkIntervalMinutes: interval.value })}
              >
                <Text style={styles.rowLabel}>{interval.label}마다</Text>
                <View style={[styles.radio, settings.checkIntervalMinutes === interval.value && styles.radioActive]}>
                  {settings.checkIntervalMinutes === interval.value && (
                    <View style={styles.radioDot} />
                  )}
                </View>
              </TouchableOpacity>
              {i < INTERVALS.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        {/* 데이터 출처 */}
        <Text style={styles.sectionTitle}>데이터</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>데이터 출처</Text>
            <Text style={styles.rowValue}>Yahoo Finance</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>지연</Text>
            <Text style={styles.rowValue}>약 15분 (무료)</Text>
          </View>
        </View>

        <Text style={styles.version}>Stock Alert v1.0.0 · Powered by Yahoo Finance</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  body: { padding: spacing.md },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: spacing.lg },
  statCard: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  statNum: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 4 },
  sectionTitle: { fontSize: fontSize.xs, fontWeight: '800', color: colors.textSub, marginBottom: spacing.sm, marginTop: spacing.md, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: {
    backgroundColor: colors.card, borderRadius: radius.md,
    paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  rowLabel: { fontSize: fontSize.md, color: colors.text, fontWeight: '600' },
  rowSub: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  rowValue: { fontSize: fontSize.sm, color: colors.textSub },
  divider: { height: 1, backgroundColor: colors.border },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  version: { textAlign: 'center', color: colors.textSub, fontSize: fontSize.xs, marginTop: spacing.xl, marginBottom: spacing.lg },
});
