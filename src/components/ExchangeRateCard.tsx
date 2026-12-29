import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StockQuote } from '../types';
import { colors, radius, fontSize, spacing } from '../constants/theme';

interface Props {
  name: string;
  base: string;
  quote?: StockQuote;
  isJPY?: boolean;
  onPress?: () => void;
}

export default function ExchangeRateCard({ name, base, quote, isJPY, onPress }: Props) {
  const isUp = (quote?.changePercent ?? 0) >= 0;
  const changeColor = isUp ? colors.up : colors.down;

  const displayPrice = quote
    ? isJPY
      ? (quote.price * 100).toFixed(2)
      : quote.price.toFixed(2)
    : null;

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <View style={styles.left}>
        <Text style={styles.base}>{base}</Text>
        <Text style={styles.name}>{name}{isJPY ? ' (100엔)' : ''}</Text>
      </View>
      {displayPrice ? (
        <View style={styles.right}>
          <Text style={styles.price}>₩{Number(displayPrice).toLocaleString('ko-KR', { minimumFractionDigits: 2 })}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={[styles.change, { color: changeColor }]}>
              {isUp ? '▲' : '▼'} {Math.abs(quote!.changePercent).toFixed(2)}%
            </Text>
            {onPress && <Text style={styles.chevron}>›</Text>}
          </View>
        </View>
      ) : (
        <View style={styles.skeleton} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  left: {},
  base: { fontSize: fontSize.md, fontWeight: '800', color: colors.text },
  name: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  price: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  change: { fontSize: fontSize.xs, fontWeight: '600', marginTop: 2 },
  chevron: { fontSize: 16, color: colors.textSub, marginTop: 2 },
  skeleton: { width: 100, height: 36, backgroundColor: colors.cardAlt, borderRadius: 6 },
});
