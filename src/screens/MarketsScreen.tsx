import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StockQuote, RootStackParamList } from '../types';
import { fetchMultipleQuotes } from '../services/yahooFinance';
import { MARKET_INDICES, FX_RATES, CRYPTO } from '../constants/stocks';
import MarketIndexCard from '../components/MarketIndexCard';
import ExchangeRateCard from '../components/ExchangeRateCard';
import { colors, fontSize, spacing, radius } from '../constants/theme';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function MarketsScreen() {
  const navigation = useNavigation<NavProp>();
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [refreshing, setRefreshing] = useState(false);

  const goToDetail = (symbol: string, name: string) => {
    navigation.navigate('StockDetail', { symbol, name });
  };

  const allSymbols = [
    ...MARKET_INDICES.map(i => i.symbol),
    ...FX_RATES.map(f => f.symbol),
    ...CRYPTO.map(c => c.symbol),
  ];

  const fetchAll = async () => {
    const results = await fetchMultipleQuotes(allSymbols);
    const map = new Map<string, StockQuote>();
    results.forEach(q => map.set(q.symbol, q));
    setQuotes(map);
  };

  useEffect(() => { fetchAll(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>시장</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        {/* 주요 지수 */}
        <Text style={styles.sectionTitle}>📊 주요 지수</Text>
        <View style={styles.indexGrid}>
          {MARKET_INDICES.map(idx => (
            <MarketIndexCard
              key={idx.symbol}
              name={idx.name}
              quote={quotes.get(idx.symbol)}
              onPress={() => goToDetail(idx.symbol, idx.name)}
            />
          ))}
        </View>

        {/* 환율 */}
        <Text style={styles.sectionTitle}>💱 환율</Text>
        <View style={styles.card}>
          {FX_RATES.map(fx => (
            <ExchangeRateCard
              key={fx.symbol}
              name={fx.name}
              base={fx.base}
              quote={quotes.get(fx.symbol)}
              isJPY={fx.base === 'JPY'}
              onPress={() => goToDetail(fx.symbol, fx.name)}
            />
          ))}
        </View>

        {/* 가상화폐 */}
        <Text style={styles.sectionTitle}>🪙 가상화폐</Text>
        <View style={styles.card}>
          {CRYPTO.map(c => {
            const q = quotes.get(c.symbol);
            const isUp = (q?.changePercent ?? 0) >= 0;
            const changeColor = isUp ? colors.up : colors.down;
            return (
              <TouchableOpacity
                key={c.symbol}
                style={styles.cryptoRow}
                onPress={() => goToDetail(c.symbol, c.name)}
                activeOpacity={0.7}
              >
                <View>
                  <Text style={styles.cryptoName}>{c.name}</Text>
                  <Text style={styles.cryptoSymbol}>{c.symbol.replace('-USD', '')}</Text>
                </View>
                {q ? (
                  <View style={styles.cryptoRight}>
                    <Text style={styles.cryptoPrice}>${q.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={[styles.cryptoChange, { color: changeColor }]}>
                        {isUp ? '▲' : '▼'} {Math.abs(q.changePercent).toFixed(2)}%
                      </Text>
                      <Text style={styles.cryptoChevron}>›</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.skeleton} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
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
  sectionTitle: { fontSize: fontSize.sm, fontWeight: '800', color: colors.textSub, marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  indexGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  card: {
    backgroundColor: colors.card, borderRadius: radius.md,
    paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  cryptoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  cryptoName: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  cryptoSymbol: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  cryptoRight: { alignItems: 'flex-end' },
  cryptoPrice: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  cryptoChange: { fontSize: fontSize.xs, fontWeight: '600', marginTop: 2 },
  cryptoChevron: { fontSize: 16, color: colors.textSub, marginTop: 2 },
  skeleton: { width: 100, height: 40, backgroundColor: colors.cardAlt, borderRadius: 8 },
});
