import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { StockQuote } from '../types';
import { colors, fontSize, radius, spacing } from '../constants/theme';

const SPARK_W = 56;
const SPARK_H = 28;

function seededRand(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function buildSparkline(prevClose: number, current: number, symbol: string, n = 14): number[] {
  const pts: number[] = [prevClose];
  const change = current - prevClose;
  for (let i = 1; i < n - 1; i++) {
    const t = i / (n - 1);
    const trend = prevClose + change * t;
    const noise = (seededRand(symbol.charCodeAt(i % symbol.length) * i + i * 7) - 0.5) * Math.abs(change) * 0.6;
    pts.push(trend + noise);
  }
  pts.push(current);
  return pts;
}

function toSvgPoints(data: number[]): string {
  if (data.length < 2) return '';
  const mn = Math.min(...data);
  const mx = Math.max(...data);
  const rng = mx - mn || 1;
  return data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * SPARK_W;
      const y = SPARK_H - 2 - ((v - mn) / rng) * (SPARK_H - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

interface Props {
  name: string;
  quote?: StockQuote;
  onPress?: () => void;
}

export default function IndexMiniCard({ name, quote, onPress }: Props) {
  const isUp = (quote?.changePercent ?? 0) >= 0;
  const changeColor = isUp ? colors.up : colors.down;

  const sparkPoints = useMemo(() => {
    if (!quote?.previousClose || !quote?.price) return '';
    const data = buildSparkline(quote.previousClose, quote.price, name);
    return toSvgPoints(data);
  }, [quote?.price, quote?.previousClose, name]);

  const formatted = quote
    ? quote.currency === 'KRW'
      ? quote.price.toLocaleString('ko-KR')
      : quote.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <Text style={styles.name} numberOfLines={1}>{name}</Text>
      <View style={styles.bottom}>
        <View style={styles.priceCol}>
          <Text style={styles.value} numberOfLines={1}>
            {formatted ?? '—'}
          </Text>
          <Text style={[styles.change, { color: changeColor }]}>
            {isUp ? '▲' : '▼'} {Math.abs(quote?.changePercent ?? 0).toFixed(2)}%
          </Text>
        </View>
        {sparkPoints ? (
          <Svg width={SPARK_W} height={SPARK_H}>
            <Polyline
              points={sparkPoints}
              fill="none"
              stroke={changeColor}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : (
          <View style={styles.sparkSkeleton} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    width: 158,
  },
  name: {
    fontSize: fontSize.xs,
    color: colors.textSub,
    fontWeight: '700',
    marginBottom: 6,
  },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceCol: { flex: 1, marginRight: 6 },
  value: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 2,
  },
  change: { fontSize: 10, fontWeight: '700' },
  sparkSkeleton: {
    width: SPARK_W,
    height: SPARK_H,
    backgroundColor: colors.cardAlt,
    borderRadius: 4,
  },
});
