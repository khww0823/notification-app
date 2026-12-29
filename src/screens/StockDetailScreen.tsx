import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, StatusBar, ActivityIndicator,
  Image, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { useStockData } from '../hooks/useStockData';
import PriceChart from '../components/PriceChart';
import AddAlertModal from '../components/AddAlertModal';
import { useAlerts } from '../hooks/useAlerts';
import { colors, fontSize, radius, spacing } from '../constants/theme';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'StockDetail'>;
  route: RouteProp<RootStackParamList, 'StockDetail'>;
};

function formatNumber(n: number, currency: string, symbol: string): string {
  if (symbol.startsWith('^')) {
    if (currency === 'KRW') return n.toLocaleString('ko-KR');
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (symbol.endsWith('KRW=X') || symbol === 'KRW=X') {
    const val = symbol === 'JPYKRW=X' ? n * 100 : n;
    return '₩' + val.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (currency === 'KRW') return n.toLocaleString('ko-KR') + '원';
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatMarketCap(val: number, currency: string): string {
  if (!val) return '—';
  if (currency === 'KRW') {
    if (val >= 1_000_000_000_000) return (val / 1_000_000_000_000).toFixed(1) + '조';
    if (val >= 100_000_000)       return Math.round(val / 100_000_000) + '억';
    return val.toLocaleString('ko-KR') + '원';
  }
  if (val >= 1_000_000_000_000) return '$' + (val / 1_000_000_000_000).toFixed(2) + 'T';
  if (val >= 1_000_000_000)     return '$' + (val / 1_000_000_000).toFixed(1) + 'B';
  if (val >= 1_000_000)         return '$' + (val / 1_000_000).toFixed(0) + 'M';
  return '$' + val.toLocaleString('en-US');
}

function formatVolume(vol: number, currency: string): string {
  if (!vol) return '—';
  if (currency === 'KRW') {
    if (vol >= 10_000) return (vol / 10_000).toFixed(0) + '만주';
    return vol.toLocaleString() + '주';
  }
  if (vol >= 1_000_000) return (vol / 1_000_000).toFixed(1) + 'M';
  if (vol >= 1_000)     return (vol / 1_000).toFixed(0) + 'K';
  return vol.toString();
}

function formatTimeAgo(ts: number): string {
  const diff = Date.now() / 1000 - ts;
  if (diff < 60)         return '방금 전';
  if (diff < 3600)       return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400)      return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}일 전`;
  return new Date(ts * 1000).toLocaleDateString('ko-KR');
}

function cleanSymbolDisplay(symbol: string): string {
  if (symbol === '^KS11')  return 'KOSPI';
  if (symbol === '^KQ11')  return 'KOSDAQ';
  if (symbol === '^GSPC')  return 'S&P 500';
  if (symbol === '^IXIC')  return 'NASDAQ';
  if (symbol === '^DJI')   return '다우존스';
  if (symbol === 'KRW=X')  return 'USD/KRW';
  if (symbol === 'EURKRW=X') return 'EUR/KRW';
  if (symbol === 'JPYKRW=X') return 'JPY/KRW';
  if (symbol === 'CNYKRW=X') return 'CNY/KRW';
  if (symbol === 'BTC-USD')  return 'BTC/USD';
  if (symbol === 'ETH-USD')  return 'ETH/USD';
  return symbol.replace('.KS', '').replace('.KQ', '');
}

export default function StockDetailScreen({ navigation, route }: Props) {
  const { symbol, name } = route.params;
  const { quote, chartData, chartInterval, loading, chartLoading, changeInterval, news, summary } = useStockData(symbol);
  const { addAlert } = useAlerts();
  const [showAddAlert, setShowAddAlert] = useState(false);

  const isUp = (quote?.changePercent ?? 0) >= 0;
  const changeColor = isUp ? colors.up : colors.down;
  const currency = quote?.currency ?? 'USD';

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{name}</Text>
        <TouchableOpacity style={styles.alertBtn} onPress={() => setShowAddAlert(true)}>
          <Text style={styles.alertBtnText}>🔔 알림</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          {/* Price Hero */}
          <View style={styles.priceSection}>
            <Text style={styles.symbol}>{cleanSymbolDisplay(symbol)}</Text>
            <Text style={styles.price}>
              {quote ? formatNumber(quote.price, currency, symbol) : '—'}
            </Text>
            {quote && (
              <View style={styles.changeRow}>
                <View style={[styles.changePill, { backgroundColor: changeColor + '22' }]}>
                  <Text style={[styles.changePillText, { color: changeColor }]}>
                    {isUp ? '▲' : '▼'} {Math.abs(quote.changePercent).toFixed(2)}%
                  </Text>
                </View>
                <Text style={[styles.changeAbs, { color: changeColor }]}>
                  {isUp ? '+' : ''}{formatNumber(quote.change, currency, symbol)}
                </Text>
                {quote.marketState && (
                  <View style={styles.marketStateBadge}>
                    <Text style={styles.marketStateText}>
                      {quote.marketState === 'REGULAR' ? '장중' : quote.marketState === 'PRE' ? '프리마켓' : '시간외'}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Chart */}
          <View style={styles.chartSection}>
            <PriceChart
              chartData={chartData}
              interval={chartInterval}
              onIntervalChange={changeInterval}
              loading={chartLoading}
              isUp={isUp}
              currency={currency}
            />
          </View>

          {/* Summary */}
          {quote && (
            <View style={styles.summaryCard}>
              <Text style={styles.sectionTitle}>📊 종목 정보</Text>
              <View style={styles.summaryGrid}>
                <SummaryItem label="전일종가" value={formatNumber(quote.previousClose, currency, symbol)} />
                <SummaryItem label="등락률" value={`${isUp ? '+' : ''}${quote.changePercent.toFixed(2)}%`} valueColor={changeColor} />
                <SummaryItem label="거래량" value={formatVolume(quote.volume, currency)} />
                <SummaryItem label="평균거래량" value={summary?.avgVolume ? formatVolume(summary.avgVolume, currency) : '—'} />
                <SummaryItem label="52주 고가" value={summary?.week52High ? formatNumber(summary.week52High, currency, symbol) : '—'} />
                <SummaryItem label="52주 저가" value={summary?.week52Low  ? formatNumber(summary.week52Low,  currency, symbol) : '—'} />
                <SummaryItem label="시가총액" value={summary?.marketCap ? formatMarketCap(summary.marketCap, currency) : '—'} />
                <SummaryItem label="PER(TTM)" value={summary?.trailingPE ? summary.trailingPE.toFixed(1) + 'x' : '—'} />
                <SummaryItem label="PBR"      value={summary?.priceToBook ? summary.priceToBook.toFixed(2) + 'x' : '—'} />
                <SummaryItem label="EPS"      value={summary?.eps ? formatNumber(summary.eps, currency, symbol) : '—'} />
                <SummaryItem label="배당수익률" value={summary?.dividendYield && summary.dividendYield > 0 ? (summary.dividendYield * 100).toFixed(2) + '%' : '—'} />
                <SummaryItem label="베타"     value={summary?.beta ? summary.beta.toFixed(2) : '—'} />
              </View>
            </View>
          )}

          {/* News */}
          {news.length > 0 && (
            <View style={styles.newsCard}>
              <Text style={styles.sectionTitle}>📰 주요 뉴스</Text>
              {news.map((item, idx) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.newsItem, idx === news.length - 1 && { borderBottomWidth: 0 }]}
                  onPress={() => { Linking.openURL(item.link).catch(() => {}); }}
                  activeOpacity={0.75}
                >
                  {item.thumbnail ? (
                    <Image source={{ uri: item.thumbnail }} style={styles.newsThumbnail} />
                  ) : (
                    <View style={styles.newsPlaceholder}>
                      <Text style={styles.newsPlaceholderText}>📄</Text>
                    </View>
                  )}
                  <View style={styles.newsContent}>
                    <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.newsMeta}>{item.publisher} · {formatTimeAgo(item.timestamp)}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <AddAlertModal
        visible={showAddAlert}
        onClose={() => setShowAddAlert(false)}
        onSave={addAlert}
        initialSymbol={symbol}
        initialName={name}
      />
    </SafeAreaView>
  );
}

function SummaryItem({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={summaryStyles.item}>
      <Text style={summaryStyles.label}>{label}</Text>
      <Text style={[summaryStyles.value, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

const summaryStyles = StyleSheet.create({
  item: {
    width: '50%',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { fontSize: fontSize.xs, color: colors.textSub, marginBottom: 3 },
  value: { fontSize: fontSize.sm, color: colors.text, fontWeight: '700' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { padding: 4 },
  backIcon: { fontSize: 22, color: colors.text },
  headerTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, flex: 1, textAlign: 'center', marginHorizontal: 8 },
  alertBtn: { backgroundColor: colors.primary + '22', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: colors.primary },
  alertBtnText: { color: colors.primary, fontSize: fontSize.xs, fontWeight: '700' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  body: { padding: spacing.md, paddingBottom: 40 },

  priceSection: { marginBottom: spacing.lg },
  symbol: { fontSize: fontSize.sm, color: colors.textSub, fontWeight: '600', marginBottom: 4 },
  price:  { fontSize: 36, fontWeight: '800', color: colors.text, marginBottom: 10 },
  changeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  changePill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  changePillText: { fontSize: fontSize.sm, fontWeight: '800' },
  changeAbs: { fontSize: fontSize.sm, fontWeight: '600' },
  marketStateBadge: { backgroundColor: colors.cardAlt, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  marketStateText:  { fontSize: fontSize.xs, color: colors.textSub, fontWeight: '600' },

  chartSection: {
    backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },

  sectionTitle: {
    fontSize: fontSize.sm, fontWeight: '800', color: colors.textSub,
    marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  summaryCard: {
    backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap' },

  newsCard: {
    backgroundColor: colors.card, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  newsItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    gap: 12,
  },
  newsThumbnail: {
    width: 60, height: 60, borderRadius: radius.sm,
    backgroundColor: colors.cardAlt, flexShrink: 0,
  },
  newsPlaceholder: {
    width: 60, height: 60, borderRadius: radius.sm,
    backgroundColor: colors.cardAlt, alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  newsPlaceholderText: { fontSize: 24 },
  newsContent: { flex: 1 },
  newsTitle: { fontSize: fontSize.sm, color: colors.text, fontWeight: '600', lineHeight: 20, marginBottom: 6 },
  newsMeta:  { fontSize: fontSize.xs, color: colors.textSub },
});
