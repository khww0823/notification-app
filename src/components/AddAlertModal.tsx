import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal,
  StyleSheet, SafeAreaView, ScrollView, Alert,
} from 'react-native';
import { StockAlert, AlertType } from '../types';
import { colors, fontSize, radius, spacing } from '../constants/theme';
import { POPULAR_KR_STOCKS, POPULAR_US_STOCKS } from '../constants/stocks';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (alert: StockAlert) => void;
  initialSymbol?: string;
  initialName?: string;
}

const ALERT_TYPES: { type: AlertType; label: string; emoji: string; hint: string }[] = [
  { type: 'PRICE_ABOVE', label: '목표가 이상', emoji: '📈', hint: '예: 85000' },
  { type: 'PRICE_BELOW', label: '목표가 이하', emoji: '📉', hint: '예: 70000' },
  { type: 'CHANGE_PERCENT', label: '등락률 (%)', emoji: '📊', hint: '예: 3 (±3% 이상)' },
  { type: 'VOLUME_SPIKE', label: '거래량 (주)', emoji: '🔥', hint: '예: 5000000' },
];

export default function AddAlertModal({ visible, onClose, onSave, initialSymbol, initialName }: Props) {
  const [symbol, setSymbol] = useState(initialSymbol ?? '');
  const [name, setName] = useState(initialName ?? '');
  const [alertType, setAlertType] = useState<AlertType>('PRICE_ABOVE');
  const [value, setValue] = useState('');

  const allStocks = [...POPULAR_KR_STOCKS, ...POPULAR_US_STOCKS];

  const handleSave = () => {
    if (!symbol.trim()) { Alert.alert('오류', '종목을 입력해주세요.'); return; }
    const numVal = parseFloat(value);
    if (isNaN(numVal) || numVal <= 0) { Alert.alert('오류', '올바른 값을 입력해주세요.'); return; }

    const alert: StockAlert = {
      id: `alert-${Date.now()}`,
      symbol: symbol.trim(),
      name: name.trim() || symbol.trim(),
      type: alertType,
      value: numVal,
      enabled: true,
      createdAt: Date.now(),
    };
    onSave(alert);
    setSymbol(initialSymbol ?? '');
    setName(initialName ?? '');
    setValue('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>알림 추가</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.label}>종목 심볼</Text>
          <TextInput
            style={styles.input}
            value={symbol}
            onChangeText={sym => {
              setSymbol(sym);
              const found = allStocks.find(s => s.symbol.toLowerCase() === sym.toLowerCase());
              if (found) setName(found.name);
            }}
            placeholder="예: AAPL, 005930.KS"
            placeholderTextColor={colors.textSub}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>종목명 (선택)</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="예: Apple, 삼성전자"
            placeholderTextColor={colors.textSub}
          />

          <Text style={styles.label}>알림 유형</Text>
          <View style={styles.typeGrid}>
            {ALERT_TYPES.map(t => (
              <TouchableOpacity
                key={t.type}
                style={[styles.typeBtn, alertType === t.type && styles.typeBtnActive]}
                onPress={() => setAlertType(t.type)}
              >
                <Text style={styles.typeEmoji}>{t.emoji}</Text>
                <Text style={[styles.typeLabel, alertType === t.type && { color: colors.primary }]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>
            {ALERT_TYPES.find(t => t.type === alertType)?.label} 값
          </Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            placeholder={ALERT_TYPES.find(t => t.type === alertType)?.hint ?? ''}
            placeholderTextColor={colors.textSub}
            keyboardType="numeric"
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>알림 저장</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text },
  close: { fontSize: 20, color: colors.textSub },
  body: { padding: spacing.md },
  label: { fontSize: fontSize.sm, color: colors.textSub, fontWeight: '700', marginBottom: 8, marginTop: spacing.md },
  input: {
    backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, fontSize: fontSize.md, color: colors.text,
    borderWidth: 1, borderColor: colors.border,
  },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeBtn: {
    flex: 1, minWidth: '45%', backgroundColor: colors.card,
    borderRadius: radius.md, padding: spacing.md, alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  typeBtnActive: { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
  typeEmoji: { fontSize: 24, marginBottom: 4 },
  typeLabel: { fontSize: fontSize.xs, color: colors.textSub, fontWeight: '600', textAlign: 'center' },
  saveBtn: {
    backgroundColor: colors.primary, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center', marginTop: spacing.lg,
  },
  saveBtnText: { fontSize: fontSize.md, fontWeight: '800', color: '#000' },
});
