import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, StatusBar,
  RefreshControl, Dimensions, TouchableOpacity, NativeScrollEvent,
  NativeSyntheticEvent, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StockQuote, RootStackParamList } from '../types';
import { fetchMultipleQuotes } from '../services/yahooFinance';
import { MARKET_INDICES, MARKET_CAP_KR, MARKET_CAP_US, CRYPTO, FX_RATES } from '../constants/stocks';
import IndexMiniCard from '../components/IndexMiniCard';
import NewsTicker, { TickerItem } from '../components/NewsTicker';
import LogoImage from '../components/LogoImage';
import { colors, fontSize, radius, spacing } from '../constants/theme';

const { width: SW } = Dimensions.get('window');
type NavProp = NativeStackNavigationProp<RootStackParamList>;

const PAGES = ['국내 증시', '해외 증시', '가상화폐·환율'] as const;
type PageKey = typeof PAGES[number];

const NEWS: TickerItem[] = [
  { text: '삼성전자, AI 메모리 수요 급증으로 2분기 실적 사상 최대 전망' },
  { text: 'SK하이닉스, HBM4 개발 성공… NVIDIA 주요 공급사 지위 굳혀' },
  { text: '美 연준, 기준금리 동결… 연내 추가 인하 가능성 시사' },
  { text: '코스피 2,600선 돌파 시도… 외국인 순매수 지속' },
  { text: 'NVDA 시가총액 4조 달러 돌파, 사상 최고가 경신' },
  { text: '원/달러 환율 1,350원대 하락… 달러 약세 지속' },
];

function formatPrice(q: StockQuote): string {
  if (q.currency === 'KRW') return q.price.toLocaleString('ko-KR') + '원';
  return '$' + q.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatFxPrice(q: StockQuote, isJPY: boolean): string {
  const val = isJPY ? q.price * 100 : q.price;
  return '₩' + val.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatCryptoPrice(q: StockQuote): string {
  return '$' + q.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const pagerRef = useRef<any>(null);

  const allSymbols = [
    ...MARKET_INDICES.map(i => i.symbol),
    ...MARKET_CAP_KR.map(s => s.symbol),
    ...MARKET_CAP_US.map(s => s.symbol),
    ...CRYPTO.map(c => c.symbol),
    ...FX_RATES.map(f => f.symbol),
  ];

  const fetchAll = useCallback(async () => {
    const results = await fetchMultipleQuotes(allSymbols);
    const map = new Map<string, StockQuote>();
    results.forEach(q => map.set(q.symbol, q));
    setQuotes(map);
    setLastUpdated(new Date());
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchAll().finally(() => setLoading(false));
  }, [fetchAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  const goToDetail = (symbol: string, name: string) =>
    navigation.navigate('StockDetail', { symbol, name });

  const kospi = quotes.get('^KS11');
  const marketUp = (kospi?.changePercent ?? 0) >= 0;
  const bgTintColor = marketUp ? 'rgba(255,64,64,0.07)' : 'rgba(75,123,255,0.07)';
  const marketLabel = marketUp ? '전반적으로 상승' : '전반적으로 하락';
  const marketLabelColor = marketUp ? colors.up : colors.down;

  const goToPage = (page: number) => {
    setCurrentPage(page);
    pagerRef.current?.scrollTo({ x: SW * page, animated: true });
  };

  const onPagerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / SW);
    if (page !== currentPage) setCurrentPage(page);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: bgTintColor, top: 0 }]} pointerEvents="none" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>증시</Text>
          {lastUpdated && (
            <Text style={styles.updated}>
              {lastUpdated.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} 기준
            </Text>
          )}
        </View>
        <View style={[styles.marketBadge, { borderColor: marketLabelColor + '66', backgroundColor: marketLabelColor + '15' }]}>
          <View style={[styles.dot, { backgroundColor: marketLabelColor }]} />
          <Text style={[styles.marketLabel, { color: marketLabelColor }]}>{marketLabel}</Text>
        </View>
      </View>

      {/* ── 주요 지수 미니 카드 행 ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.indexRow}
        style={styles.indexScroll}
      >
        {MARKET_INDICES.map(idx => (
          <IndexMiniCard
            key={idx.symbol}
            name={idx.name}
            quote={quotes.get(idx.symbol)}
            onPress={() => goToDetail(idx.symbol, idx.name)}
          />
        ))}
      </ScrollView>

      {/* ── 페이지 탭 ── */}
      <View style={styles.tabRow}>
        {PAGES.map((label, i) => (
          <TouchableOpacity
            key={label}
            style={[styles.tab, currentPage === i && styles.tabActive]}
            onPress={() => goToPage(i)}
          >
            <Text style={[styles.tabText, currentPage === i && styles.tabTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── 페이지 콘텐츠 ── */}
      {loading ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          ref={pagerRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onPagerScroll}
          scrollEventThrottle={16}
          style={styles.pager}
        >
          {/* Page 0: 국내 증시 */}
          <ScrollView
            style={{ width: SW }}
            refreshControl={
              currentPage === 0
                ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
                : undefined
            }
          >
            <SectionHeader title="국내 시가총액 순위" />
            {MARKET_CAP_KR.map((s, i) => {
              const q = quotes.get(s.symbol);
              return (
                <StockRow
                  key={s.symbol} rank={i + 1} symbol={s.symbol} name={s.name}
                  quote={q} onPress={() => goToDetail(s.symbol, s.name)}
                  priceStr={q ? formatPrice(q) : undefined}
                />
              );
            })}
            <View style={styles.pageBottom} />
          </ScrollView>

          {/* Page 1: 해외 증시 */}
          <ScrollView style={{ width: SW }}>
            <SectionHeader title="해외 시가총액 순위" />
            {MARKET_CAP_US.map((s, i) => {
              const q = quotes.get(s.symbol);
              return (
                <StockRow
                  key={s.symbol} rank={i + 1} symbol={s.symbol} name={s.name}
                  quote={q} onPress={() => goToDetail(s.symbol, s.name)}
                  priceStr={q ? formatPrice(q) : undefined}
                />
              );
            })}
            <View style={styles.pageBottom} />
          </ScrollView>

          {/* Page 2: 가상화폐 & 환율 */}
          <ScrollView style={{ width: SW }}>
            <SectionHeader title="가상화폐" />
            {CRYPTO.map((c) => {
              const q = quotes.get(c.symbol);
              return (
                <StockRow
                  key={c.symbol} rank={0} symbol={c.symbol} name={c.name}
                  quote={q} onPress={() => goToDetail(c.symbol, c.name)}
                  priceStr={q ? formatCryptoPrice(q) : undefined}
                />
              );
            })}
            <SectionHeader title="환율" style={{ marginTop: spacing.md }} />
            {FX_RATES.map((f) => {
              const q = quotes.get(f.symbol);
              const isUp = (q?.changePercent ?? 0) >= 0;
              const changeColor = isUp ? colors.up : colors.down;
              return (
                <TouchableOpacity
                  key={f.symbol}
                  style={styles.fxRow}
                  onPress={() => goToDetail(f.symbol, f.name)}
                  activeOpacity={0.7}
                >
                  <View style={styles.fxLeft}>
                    <Text style={styles.fxBase}>{f.base}</Text>
                    <Text style={styles.fxName}>{f.name}{f.base === 'JPY' ? ' (100엔)' : ''}</Text>
                  </View>
                  {q ? (
                    <View style={styles.fxRight}>
                      <Text style={styles.fxPrice}>{formatFxPrice(q, f.base === 'JPY')}</Text>
                      <Text style={[styles.fxChange, { color: changeColor }]}>
                        {isUp ? '▲' : '▼'} {Math.abs(q.changePercent).toFixed(2)}%
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.skeleton} />
                  )}
                </TouchableOpacity>
              );
            })}
            <View style={styles.pageBottom} />
          </ScrollView>
        </ScrollView>
      )}

      {/* ── 뉴스 티커 ── */}
      <NewsTicker items={NEWS} />
    </SafeAreaView>
  );
}

function SectionHeader({ title, style }: { title: string; style?: object }) {
  return (
    <View style={[sectionStyles.wrap, style]}>
      <Text style={sectionStyles.text}>{title}</Text>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  text: { fontSize: fontSize.xs, fontWeight: '800', color: colors.textSub, textTransform: 'uppercase', letterSpacing: 0.5 },
});

interface StockRowProps {
  rank: number;
  symbol: string;
  name: string;
  quote?: StockQuote;
  priceStr?: string;
  onPress: () => void;
}

function StockRow({ rank, symbol, name, quote, priceStr, onPress }: StockRowProps) {
  const isUp = (quote?.changePercent ?? 0) >= 0;
  const changeColor = isUp ? colors.up : colors.down;

  return (
    <TouchableOpacity style={styles.stockRow} onPress={onPress} activeOpacity={0.7}>
      {rank > 0 ? (
        <Text style={styles.rank}>{rank}</Text>
      ) : (
        <View style={styles.rankSpacer} />
      )}
      <View style={styles.logoWrap}>
        <LogoImage symbol={symbol} name={name} size={36} />
      </View>
      <View style={styles.stockInfo}>
        <Text style={styles.stockName} numberOfLines={1}>{name}</Text>
        <Text style={styles.stockSymbol}>{symbol.replace('.KS', '').replace('.KQ', '')}</Text>
      </View>
      {quote && priceStr ? (
        <View style={styles.stockPriceCol}>
          <Text style={styles.stockPrice}>{priceStr}</Text>
          <View style={[styles.changePill, { backgroundColor: changeColor + '20' }]}>
            <Text style={[styles.stockChange, { color: changeColor }]}>
              {isUp ? '▲' : '▼'} {Math.abs(quote.changePercent).toFixed(2)}%
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.skeleton} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.sm,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  updated: { fontSize: 10, color: colors.textSub, marginTop: 2 },
  marketBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: 20, borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  marketLabel: { fontSize: 11, fontWeight: '700' },

  indexScroll: { flexGrow: 0 },
  indexRow: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: 0,
  },

  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    gap: 4,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.primary + '22',
    borderColor: colors.primary,
  },
  tabText: { fontSize: fontSize.xs, color: colors.textSub, fontWeight: '700' },
  tabTextActive: { color: colors.primary },

  loadingArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  pager: { flex: 1 },

  stockRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rank: {
    width: 24, fontSize: fontSize.xs,
    color: colors.textSub, fontWeight: '700', textAlign: 'center',
  },
  rankSpacer: { width: 24 },
  logoWrap: { marginHorizontal: spacing.sm },
  stockInfo: { flex: 1, minWidth: 0 },
  stockName: { fontSize: fontSize.sm, fontWeight: '700', color: colors.text },
  stockSymbol: { fontSize: 10, color: colors.textSub, marginTop: 1 },
  stockPriceCol: { alignItems: 'flex-end', minWidth: 100 },
  stockPrice: { fontSize: fontSize.sm, fontWeight: '800', color: colors.text },
  changePill: {
    marginTop: 3, borderRadius: 4,
    paddingHorizontal: 6, paddingVertical: 2,
    alignSelf: 'flex-end',
  },
  stockChange: { fontSize: 10, fontWeight: '700' },
  skeleton: { width: 90, height: 36, backgroundColor: colors.cardAlt, borderRadius: 8 },

  fxRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  fxLeft: {},
  fxBase: { fontSize: fontSize.md, fontWeight: '800', color: colors.text },
  fxName: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  fxRight: { alignItems: 'flex-end' },
  fxPrice: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  fxChange: { fontSize: fontSize.xs, fontWeight: '600', marginTop: 2 },

  pageBottom: { height: 20 },
});
