import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { ChartData, ChartInterval } from '../types';
import { colors, fontSize, spacing } from '../constants/theme';
import CandlestickChart from './CandlestickChart';

type ChartType = 'line' | 'candle';

const INTERVALS: ChartInterval[] = ['일봉', '주봉', '월봉', '년봉'];
const { width } = Dimensions.get('window');

interface Props {
  chartData: ChartData | null;
  interval: ChartInterval;
  onIntervalChange: (i: ChartInterval) => void;
  loading: boolean;
  isUp: boolean;
  currency?: string;
}

export default function PriceChart({ chartData, interval, onIntervalChange, loading, isUp, currency }: Props) {
  const [chartType, setChartType] = useState<ChartType>('candle');
  const lineColor = isUp ? colors.chartUp : colors.chartDown;

  const hasOHLC = !!(chartData?.opens?.length && chartData?.highs?.length && chartData?.lows?.length);
  const showCandle = chartType === 'candle' && hasOHLC;

  return (
    <View style={styles.container}>
      {/* Chart type toggle */}
      <View style={styles.typeToggle}>
        <TouchableOpacity
          style={[styles.typeBtn, chartType === 'line' && { backgroundColor: lineColor + '33', borderColor: lineColor }]}
          onPress={() => setChartType('line')}
        >
          <Text style={[styles.typeBtnText, chartType === 'line' && { color: lineColor }]}>📈 선형</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeBtn, chartType === 'candle' && { backgroundColor: lineColor + '33', borderColor: lineColor }]}
          onPress={() => setChartType('candle')}
        >
          <Text style={[styles.typeBtnText, chartType === 'candle' && { color: lineColor }]}>🕯 캔들</Text>
        </TouchableOpacity>
      </View>

      {/* Chart body */}
      {loading || !chartData || chartData.closes.length < 2 ? (
        <View style={styles.placeholder}>
          {loading
            ? <ActivityIndicator color={colors.primary} />
            : <Text style={styles.noData}>데이터 없음</Text>}
        </View>
      ) : showCandle ? (
        <CandlestickChart chartData={chartData} interval={interval} currency={currency} />
      ) : (
        <LineChart
          data={{ labels: [], datasets: [{ data: chartData.closes }] }}
          width={width - 32}
          height={180}
          withDots={false}
          withInnerLines={false}
          withOuterLines={false}
          withVerticalLabels={false}
          withHorizontalLabels={true}
          chartConfig={{
            backgroundGradientFrom: colors.card,
            backgroundGradientTo: colors.card,
            color: () => lineColor,
            labelColor: () => colors.textSub,
            propsForBackgroundLines: { stroke: 'transparent' },
            decimalPlaces: chartData.closes[0] > 1000 ? 0 : 2,
          }}
          bezier
          style={styles.chart}
        />
      )}

      {/* Interval selector */}
      <View style={styles.intervalRow}>
        {INTERVALS.map(iv => (
          <TouchableOpacity
            key={iv}
            style={[styles.intervalBtn, iv === interval && { backgroundColor: lineColor + '33', borderColor: lineColor }]}
            onPress={() => onIntervalChange(iv)}
          >
            <Text style={[styles.intervalText, iv === interval && { color: lineColor }]}>{iv}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  typeToggle: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginBottom: spacing.sm },
  typeBtn: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: colors.border,
  },
  typeBtnText: { fontSize: fontSize.xs, color: colors.textSub, fontWeight: '700' },
  chart: { borderRadius: 8, marginLeft: -16 },
  placeholder: { height: 180, justifyContent: 'center', alignItems: 'center' },
  noData: { color: colors.textSub, fontSize: fontSize.sm },
  intervalRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: spacing.sm },
  intervalBtn: {
    paddingHorizontal: 16, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: colors.border,
  },
  intervalText: { fontSize: fontSize.sm, color: colors.textSub, fontWeight: '600' },
});
