import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StockQuote } from '../types';
import { colors, radius, fontSize, spacing } from '../constants/theme';

interface Props {
  name: string;
  quote?: StockQuote;
  onPress?: () => void;
}

export default function MarketIndexCard({ name, quote, onPress }: Props) {
  const isUp = (quote?.changePercent ?? 0) >= 0;
  const changeColor = isUp ? colors.up : colors.down;

  const isKRW = quote?.currency === 'KRW';
  const formatted = quote
    ? isKRW
      ? quote.price.toLocaleString('ko-KR')
      : quote.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <Text style={styles.name}>{name}</Text>
      {formatted ? (
        <>
          <Text style={styles.price}>{formatted}</Text>
          <View style={styles.changeRow}>
            <Text style={[styles.change, { color: changeColor }]}>
              {isUp ? '▲' : '▼'} {Math.abs(quote!.changePercent).toFixed(2)}%
            </Text>
            {onPress && <Text style={styles.chevron}>›</Text>}
          </View>
        </>
      ) : (
        <View style={styles.skeleton} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 100,
  },
  name: { fontSize: fontSize.xs, color: colors.textSub, marginBottom: 6, fontWeight: '600' },
  price: { fontSize: fontSize.sm, fontWeight: '800', color: colors.text, marginBottom: 4 },
  changeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  change: { fontSize: fontSize.xs, fontWeight: '700' },
  chevron: { fontSize: 16, color: colors.textSub },
  skeleton: { height: 36, backgroundColor: colors.cardAlt, borderRadius: 6 },
});
