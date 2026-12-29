import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StockQuote, WatchlistItem } from '../types';
import { colors, radius, fontSize, spacing } from '../constants/theme';
import LogoImage from './LogoImage';

interface Props {
  item: WatchlistItem;
  quote?: StockQuote;
  onPress: () => void;
  onLongPress: () => void;
}

function formatPrice(price: number, currency: string): string {
  if (currency === 'KRW') return price.toLocaleString('ko-KR') + '원';
  return '$' + price.toFixed(2);
}

export default function StockCard({ item, quote, onPress, onLongPress }: Props) {
  const isUp = (quote?.changePercent ?? 0) >= 0;
  const changeColor = isUp ? colors.up : colors.down;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} onLongPress={onLongPress} activeOpacity={0.75}>
      <View style={styles.left}>
        <View style={styles.logoWrap}>
          <LogoImage symbol={item.symbol} name={item.name} size={36} />
        </View>
        <View style={styles.nameCol}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.symbol}>{item.symbol.replace('.KS', '').replace('.KQ', '')}</Text>
        </View>
      </View>
      <View style={styles.right}>
        {quote ? (
          <>
            <Text style={styles.price}>{formatPrice(quote.price, quote.currency)}</Text>
            <View style={[styles.changeBadge, { backgroundColor: changeColor + '22' }]}>
              <Text style={[styles.changeText, { color: changeColor }]}>
                {isUp ? '▲' : '▼'} {Math.abs(quote.changePercent).toFixed(2)}%
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.skeleton} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  logoWrap: { marginRight: 12 },
  nameCol: { flex: 1 },
  name: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, marginBottom: 2 },
  symbol: { fontSize: fontSize.xs, color: colors.textSub },
  right: { alignItems: 'flex-end', minWidth: 110 },
  price: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, marginBottom: 4 },
  changeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  changeText: { fontSize: fontSize.xs, fontWeight: '700' },
  skeleton: { width: 90, height: 36, backgroundColor: colors.cardAlt, borderRadius: 8 },
});
