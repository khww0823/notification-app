import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  Modal, StyleSheet, ActivityIndicator, SafeAreaView,
} from 'react-native';
import { WatchlistItem } from '../types';
import { searchSymbol } from '../services/yahooFinance';
import { POPULAR_KR_STOCKS, POPULAR_US_STOCKS } from '../constants/stocks';
import { colors, fontSize, radius, spacing } from '../constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (item: WatchlistItem) => void;
  existingSymbols: string[];
}

export default function SearchModal({ visible, onClose, onAdd, existingSymbols }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ symbol: string; name: string; exchange: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [tab, setTab] = useState<'KR' | 'US'>('KR');

  const handleSearch = useCallback(async (text: string) => {
    setQuery(text);
    if (text.length < 1) { setResults([]); return; }
    setSearching(true);
    const res = await searchSymbol(text);
    setResults(res);
    setSearching(false);
  }, []);

  const popularList = tab === 'KR' ? POPULAR_KR_STOCKS : POPULAR_US_STOCKS;
  const displayList: { symbol: string; name: string; market?: string }[] = results.length > 0
    ? results
    : popularList;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>종목 추가</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.input}
            placeholder="종목명 또는 심볼 검색..."
            placeholderTextColor={colors.textSub}
            value={query}
            onChangeText={handleSearch}
            autoFocus
          />
          {searching && <ActivityIndicator size="small" color={colors.primary} />}
        </View>

        {results.length === 0 && (
          <View style={styles.tabRow}>
            {(['KR', 'US'] as const).map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                  {t === 'KR' ? '🇰🇷 한국' : '🇺🇸 미국'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <FlatList
          data={displayList}
          keyExtractor={item => item.symbol}
          renderItem={({ item }) => {
            const exists = existingSymbols.includes(item.symbol);
            const market: 'KR' | 'US' = (item as WatchlistItem).market === 'KR'
              || item.symbol.endsWith('.KS') || item.symbol.endsWith('.KQ') ? 'KR' : 'US';
            return (
              <TouchableOpacity
                style={[styles.resultRow, exists && styles.resultRowDim]}
                onPress={() => {
                  if (!exists) {
                    onAdd({ symbol: item.symbol, name: item.name, market });
                    onClose();
                  }
                }}
                disabled={exists}
              >
                <View>
                  <Text style={styles.resultName}>{item.name}</Text>
                  <Text style={styles.resultSymbol}>{item.symbol}</Text>
                </View>
                {exists
                  ? <Text style={styles.addedTag}>추가됨</Text>
                  : <Text style={styles.addBtn}>+ 추가</Text>}
              </TouchableOpacity>
            );
          }}
          ListHeaderComponent={results.length === 0 ? (
            <Text style={styles.sectionHeader}>인기 종목</Text>
          ) : undefined}
          contentContainerStyle={{ padding: spacing.md }}
        />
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
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.card, margin: spacing.md,
    borderRadius: radius.md, paddingHorizontal: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, height: 48, fontSize: fontSize.md, color: colors.text },
  tabRow: { flexDirection: 'row', marginHorizontal: spacing.md, marginBottom: spacing.sm, gap: 8 },
  tabBtn: {
    flex: 1, paddingVertical: 10, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: colors.primary + '22', borderColor: colors.primary },
  tabText: { fontSize: fontSize.sm, color: colors.textSub, fontWeight: '600' },
  tabTextActive: { color: colors.primary },
  sectionHeader: { fontSize: fontSize.sm, color: colors.textSub, fontWeight: '700', marginBottom: spacing.sm },
  resultRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  resultRowDim: { opacity: 0.4 },
  resultName: { fontSize: fontSize.md, color: colors.text, fontWeight: '600' },
  resultSymbol: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  addBtn: { fontSize: fontSize.sm, color: colors.primary, fontWeight: '700' },
  addedTag: { fontSize: fontSize.xs, color: colors.textSub },
});
