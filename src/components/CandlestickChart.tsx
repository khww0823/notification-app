import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, PanResponder, TouchableOpacity,
} from 'react-native';
import Svg, { Rect, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { ChartData, ChartInterval } from '../types';
import { colors, fontSize, spacing } from '../constants/theme';

const CHART_H  = 220;
const Y_AXIS_W = 60;
const X_AXIS_H = 20;
const BODY_RATIO = 0.6;
const DEFAULT_VISIBLE = 60;

const MA_COLORS: Record<number, string> = {
  5:   '#FFD700',
  20:  '#4B9EFF',
  60:  '#E040FB',
  120: '#FF7043',
};
const MA_PERIODS = [5, 20, 60, 120] as const;

interface Candle { ts: number; o: number; h: number; l: number; c: number; }

function calcMA(arr: number[], period: number): (number | null)[] {
  return arr.map((_, i) => {
    if (i < period - 1) return null;
    return arr.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
  });
}

function formatPrice(p: number, currency?: string): string {
  if (!p && p !== 0) return '—';
  if (currency === 'KRW' || p >= 1000)
    return p.toLocaleString('ko-KR', { maximumFractionDigits: 0 });
  return p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatYLabel(p: number): string {
  if (p >= 1_000_000) return (p / 1_000_000).toFixed(1) + 'M';
  if (p >= 100_000)   return (p / 1_000).toFixed(0) + 'K';
  if (p >= 10_000)    return (p / 1_000).toFixed(1) + 'K';
  if (p >= 1_000)     return p.toLocaleString('en-US', { maximumFractionDigits: 0 });
  if (p >= 10)        return p.toFixed(1);
  return p.toFixed(2);
}

function formatDate(ts: number, interval: ChartInterval): string {
  const d  = new Date(ts * 1000);
  const mo = d.getMonth() + 1;
  if (interval === '월봉') return `${String(d.getFullYear()).slice(2)}.${mo.toString().padStart(2, '0')}`;
  if (interval === '년봉') return `${d.getFullYear()}`;
  return `${mo}/${d.getDate()}`;
}

function formatFullDate(ts: number): string {
  const d   = new Date(ts * 1000);
  const y   = d.getFullYear();
  const mo  = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${y}.${mo}.${day}`;
}

interface Props {
  chartData: ChartData;
  interval: ChartInterval;
  currency?: string;
}

export default function CandlestickChart({ chartData, interval, currency }: Props) {
  const [selectedIdx, setSelectedIdx]   = useState<number | null>(null);
  const [activeMA, setActiveMA]         = useState<Set<number>>(new Set([5, 20]));
  const [outerW, setOuterW]             = useState(300);
  const [visibleCount, setVisibleCount] = useState(DEFAULT_VISIBLE);
  const [endOffset, setEndOffset]       = useState(0);

  const { timestamps, closes, opens = [], highs = [], lows = [] } = chartData;

  // Build the full candle array
  const allCandles = useMemo<Candle[]>(() => {
    const len = Math.min(closes.length, opens.length, highs.length, lows.length);
    if (!len) return [];
    const out: Candle[] = [];
    for (let i = 0; i < len; i++) {
      out.push({ ts: timestamps[i], o: opens[i], h: highs[i], l: lows[i], c: closes[i] });
    }
    return out;
  }, [timestamps, closes, opens, highs, lows]);

  // Reset view when data changes
  useEffect(() => {
    setVisibleCount(Math.min(DEFAULT_VISIBLE, allCandles.length || DEFAULT_VISIBLE));
    setEndOffset(0);
    setSelectedIdx(null);
  }, [allCandles]);

  // Refs for use inside PanResponder (which is created once)
  const visibleCountRef = useRef(visibleCount);
  const endOffsetRef    = useRef(endOffset);
  const allCandlesRef   = useRef<Candle[]>(allCandles);
  const slotWRef        = useRef(0);
  const gestureRef      = useRef<{
    mode: 'pan' | 'pinch' | 'none';
    lastX: number;
    panAccum: number;
    pinchDist0: number;
    pinchCount0: number;
    grantLocX: number;
  }>({ mode: 'none', lastX: 0, panAccum: 0, pinchDist0: 0, pinchCount0: DEFAULT_VISIBLE, grantLocX: 0 });

  useEffect(() => { visibleCountRef.current = visibleCount; }, [visibleCount]);
  useEffect(() => { endOffsetRef.current    = endOffset;    }, [endOffset]);
  useEffect(() => { allCandlesRef.current   = allCandles;   }, [allCandles]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder:  () => true,
      onPanResponderGrant: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        if (gestureState.numberActiveTouches >= 2 && touches.length >= 2) {
          gestureRef.current.mode = 'pinch';
          gestureRef.current.pinchDist0  = Math.abs(touches[0].pageX - touches[1].pageX) || 1;
          gestureRef.current.pinchCount0 = visibleCountRef.current;
        } else {
          gestureRef.current.mode = 'pan';
          gestureRef.current.lastX    = touches[0]?.pageX ?? gestureState.x0;
          gestureRef.current.panAccum = 0;
          gestureRef.current.grantLocX = evt.nativeEvent.locationX;
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;

        // If second finger added mid-gesture, switch to pinch
        if (gestureState.numberActiveTouches >= 2 && gestureRef.current.mode !== 'pinch' && touches.length >= 2) {
          gestureRef.current.mode = 'pinch';
          gestureRef.current.pinchDist0  = Math.abs(touches[0].pageX - touches[1].pageX) || 1;
          gestureRef.current.pinchCount0 = visibleCountRef.current;
          return;
        }

        if (gestureRef.current.mode === 'pinch' && touches.length >= 2) {
          const dist  = Math.abs(touches[0].pageX - touches[1].pageX);
          const scale = dist / gestureRef.current.pinchDist0;
          if (scale > 0) {
            const newCount = Math.round(gestureRef.current.pinchCount0 / scale);
            const max = allCandlesRef.current.length || 1;
            setVisibleCount(Math.max(10, Math.min(max, newCount)));
          }
        } else if (gestureRef.current.mode === 'pan' && touches.length === 1 && touches[0]) {
          const dx = touches[0].pageX - gestureRef.current.lastX;
          gestureRef.current.panAccum += dx;
          gestureRef.current.lastX = touches[0].pageX;
          const slotW = slotWRef.current;
          if (slotW > 0 && Math.abs(gestureRef.current.panAccum) >= slotW) {
            const delta = -Math.round(gestureRef.current.panAccum / slotW);
            gestureRef.current.panAccum = gestureRef.current.panAccum % slotW;
            setEndOffset(prev => {
              const max = Math.max(0, allCandlesRef.current.length - visibleCountRef.current);
              return Math.max(0, Math.min(max, prev + delta));
            });
          }
        }
      },
      onPanResponderRelease: (_evt, gestureState) => {
        // Tap with minimal movement → select candle
        if (gestureRef.current.mode === 'pan' &&
            Math.abs(gestureState.dx) < 8 &&
            Math.abs(gestureState.dy) < 8) {
          const locX = gestureRef.current.grantLocX;
          const slotW = slotWRef.current;
          if (slotW > 0) {
            const idx = Math.max(0, Math.min(Math.floor(locX / slotW), visibleCountRef.current - 1));
            setSelectedIdx(idx);
          }
        }
        gestureRef.current.mode = 'none';
      },
      onPanResponderTerminate: () => {
        gestureRef.current.mode = 'none';
      },
    })
  ).current;

  // Clamp and compute visible slice
  const safeVisible = Math.min(Math.max(visibleCount, 10), allCandles.length || 1);
  const safeOffset  = Math.min(endOffset, Math.max(0, allCandles.length - safeVisible));
  const startIdx    = Math.max(0, allCandles.length - safeOffset - safeVisible);
  const endIdx      = allCandles.length - safeOffset;
  const candles     = allCandles.slice(startIdx, endIdx);

  // MA lines over full history, sliced to visible window
  const maLines = useMemo(() => {
    if (!allCandles.length) return {} as Record<number, (number | null)[]>;
    const allCloses = allCandles.map(c => c.c);
    const out: Record<number, (number | null)[]> = {};
    for (const p of MA_PERIODS) {
      out[p] = calcMA(allCloses, p).slice(startIdx, endIdx);
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCandles, startIdx, endIdx]);

  if (!candles.length) return null;

  const canvasW = outerW - Y_AXIS_W;
  const slotW   = canvasW / candles.length;
  slotWRef.current = slotW;
  const bodyW   = Math.max(slotW * BODY_RATIO, 1.5);

  // Price scale (include active MA values)
  let pMin = Math.min(...candles.map(c => c.l));
  let pMax = Math.max(...candles.map(c => c.h));
  for (const p of MA_PERIODS) {
    if (!activeMA.has(p)) continue;
    (maLines[p] ?? []).forEach(v => {
      if (v === null) return;
      if (v < pMin) pMin = v;
      if (v > pMax) pMax = v;
    });
  }
  const pRng = pMax - pMin || 1;
  const pad  = pRng * 0.04;
  const yMin = pMin - pad;
  const yMax = pMax + pad;
  const yRng = yMax - yMin;
  const toY  = (price: number) => CHART_H - ((price - yMin) / yRng) * CHART_H;

  // Y-axis grid: 5 levels
  const yLevels = Array.from({ length: 5 }, (_, i) => ({
    p: yMin + (yRng * i) / 4,
    y: toY(yMin + (yRng * i) / 4),
  }));

  // X-axis: 5 date labels
  const xLabels = Array.from({ length: 5 }, (_, i) => {
    const idx = Math.round((i / 4) * (candles.length - 1));
    return { text: formatDate(candles[idx].ts, interval), x: idx * slotW + slotW / 2 };
  });

  // Selected or last candle
  const dispIdx = selectedIdx !== null ? Math.min(selectedIdx, candles.length - 1) : candles.length - 1;
  const sel     = candles[dispIdx];
  const selPct  = sel ? ((sel.c - sel.o) / sel.o) * 100 : 0;
  const selUp   = selPct >= 0;

  // Current price line
  const lastCandle      = candles[candles.length - 1];
  const currentPriceY   = lastCandle ? toY(lastCandle.c) : null;

  const toggleMA = (p: number) =>
    setActiveMA(prev => { const n = new Set(prev); n.has(p) ? n.delete(p) : n.add(p); return n; });

  return (
    <View>
      {/* Info Row */}
      <View style={styles.infoRow}>
        <Text style={styles.infoDate}>{formatFullDate(sel.ts)}</Text>
        <View style={styles.infoValues}>
          <OHLCPill label="시가" value={formatPrice(sel.o, currency)} color={colors.textSub} />
          <OHLCPill label="고가" value={formatPrice(sel.h, currency)} color={colors.chartUp} />
          <OHLCPill label="저가" value={formatPrice(sel.l, currency)} color={colors.chartDown} />
          <OHLCPill label="종가" value={formatPrice(sel.c, currency)} color={colors.text} />
          <OHLCPill
            label={selUp ? '▲' : '▼'}
            value={Math.abs(selPct).toFixed(2) + '%'}
            color={selUp ? colors.chartUp : colors.chartDown}
          />
        </View>
      </View>

      {/* MA toggles */}
      <View style={styles.maRow}>
        {MA_PERIODS.map(p => {
          const active = activeMA.has(p);
          const mc = MA_COLORS[p];
          return (
            <TouchableOpacity
              key={p}
              style={[styles.maBtn, active && { borderColor: mc, backgroundColor: mc + '1A' }]}
              onPress={() => toggleMA(p)}
            >
              <View style={[styles.maDot, { backgroundColor: active ? mc : colors.border }]} />
              <Text style={[styles.maBtnText, { color: active ? mc : colors.textSub }]}>MA{p}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Chart SVG with gesture */}
      <View
        onLayout={e => setOuterW(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <Svg width={outerW} height={CHART_H}>
          {/* Grid */}
          {yLevels.map((lv, i) => (
            <Line key={`g${i}`}
              x1={0} y1={lv.y} x2={canvasW} y2={lv.y}
              stroke={colors.border} strokeWidth={0.5} strokeDasharray="3,5" />
          ))}

          {/* Current price dashed line */}
          {currentPriceY !== null && (
            <Line
              x1={0} y1={currentPriceY} x2={canvasW} y2={currentPriceY}
              stroke={colors.primary} strokeWidth={0.8} strokeDasharray="5,4" />
          )}

          {/* Crosshair */}
          {selectedIdx !== null && (
            <Line
              x1={selectedIdx * slotW + slotW / 2} y1={0}
              x2={selectedIdx * slotW + slotW / 2} y2={CHART_H}
              stroke={colors.textSub} strokeWidth={0.8} strokeDasharray="4,3" />
          )}

          {/* Candles */}
          {candles.map((c, i) => {
            const cx = i * slotW + slotW / 2;
            const bx = cx - bodyW / 2;
            const isGreen = c.c >= c.o;
            const fill = isGreen ? colors.chartUp : colors.chartDown;
            const bt = toY(Math.max(c.o, c.c));
            const bb = toY(Math.min(c.o, c.c));
            const bh = Math.max(bb - bt, 1.5);
            return (
              <React.Fragment key={`k${i}`}>
                <Line x1={cx} y1={toY(c.h)} x2={cx} y2={bt} stroke={fill} strokeWidth={1} />
                <Rect x={bx} y={bt} width={bodyW} height={bh} fill={fill} />
                <Line x1={cx} y1={bb} x2={cx} y2={toY(c.l)} stroke={fill} strokeWidth={1} />
              </React.Fragment>
            );
          })}

          {/* MA lines */}
          {MA_PERIODS.map(p => {
            if (!activeMA.has(p)) return null;
            const vals = maLines[p] ?? [];
            const pts = vals
              .map((v, i) => (v !== null ? `${i * slotW + slotW / 2},${toY(v)}` : null))
              .filter((x): x is string => x !== null)
              .join(' ');
            if (!pts) return null;
            return (
              <Polyline key={`ma${p}`} points={pts}
                fill="none" stroke={MA_COLORS[p]} strokeWidth={1.5} />
            );
          })}

          {/* Y-axis labels */}
          {yLevels.map((lv, i) => (
            <SvgText key={`yl${i}`}
              x={canvasW + 4} y={lv.y + 3}
              fill={colors.textSub} fontSize={9} fontWeight="600">
              {formatYLabel(lv.p)}
            </SvgText>
          ))}

          {/* Current price label (highlighted) */}
          {currentPriceY !== null && lastCandle && (
            <SvgText
              x={canvasW + 4} y={currentPriceY - 2}
              fill={colors.primary} fontSize={9} fontWeight="800">
              {formatYLabel(lastCandle.c)}
            </SvgText>
          )}
        </Svg>
      </View>

      {/* X-axis dates */}
      <View style={[styles.xAxis, { width: canvasW }]}>
        {xLabels.map((lb, i) => (
          <Text key={i} style={[styles.xLabel, { left: lb.x - 20 }]}>{lb.text}</Text>
        ))}
      </View>

      {/* Zoom / pan hint */}
      <Text style={styles.zoomHint}>
        전체 {allCandles.length}개 중 {candles.length}개 표시 · 핀치 줌 · 스와이프 이동
      </Text>
    </View>
  );
}

function OHLCPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillLabel}>{label} </Text>
      <Text style={[styles.pillValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  infoRow: { marginBottom: spacing.xs + 2 },
  infoDate: { fontSize: fontSize.xs, color: colors.textSub, fontWeight: '700', marginBottom: 4 },
  infoValues: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center' },
  pillLabel: { fontSize: 10, color: colors.textSub, fontWeight: '600' },
  pillValue:  { fontSize: 10, fontWeight: '800' },

  maRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.sm, flexWrap: 'wrap' },
  maBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1, borderColor: colors.border,
  },
  maDot:    { width: 6, height: 6, borderRadius: 3 },
  maBtnText: { fontSize: 10, fontWeight: '800' },

  xAxis:  { height: X_AXIS_H, position: 'relative', marginTop: 2 },
  xLabel: { position: 'absolute', fontSize: 9, color: colors.textSub, width: 40, textAlign: 'center', fontWeight: '600' },

  zoomHint: { fontSize: 9, color: colors.border, textAlign: 'center', marginTop: 6 },
});
