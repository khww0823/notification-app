import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  RefreshControl, TouchableOpacity, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RootStackParamList, MainTabParamList } from '../types';
import { useWatchlist } from '../hooks/useWatchlist';
import StockCard from '../components/StockCard';
import SearchModal from '../components/SearchModal';
import { colors, fontSize, spacing } from '../constants/theme';

type NavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface Props { navigation: NavProp }

export default function WatchlistScreen({ navigation }: Props) {
  const { watchlist, quotes, loading, refreshing, lastUpdated, refresh, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const [showSearch, setShowSearch] = useState(false);

  const handleLongPress = (symbol: string, name: string) => {
    Alert.alert('종목 삭제', `${name}을(를) 관심종목에서 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => removeFromWatchlist(symbol) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>관심종목</Text>
          {lastUpdated && (
            <Text style={styles.updated}>
              업데이트: {lastUpdated.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          )}
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowSearch(true)}>
          <Text style={styles.addBtnText}>+ 추가</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={watchlist}
        keyExtractor={item => item.symbol}
        renderItem={({ item }) => (
          <StockCard
            item={item}
            quote={quotes.get(item.symbol)}
            onPress={() => navigation.navigate('StockDetail', { symbol: item.symbol, name: item.name })}
            onLongPress={() => handleLongPress(item.symbol, item.name)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          loading ? undefined : (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📋</Text>
              <Text style={styles.emptyText}>관심종목이 없습니다</Text>
              <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowSearch(true)}>
                <Text style={styles.emptyBtnText}>종목 추가하기</Text>
              </TouchableOpacity>
            </View>
          )
        }
      />

      <SearchModal
        visible={showSearch}
        onClose={() => setShowSearch(false)}
        onAdd={addToWatchlist}
        existingSymbols={watchlist.map(w => w.symbol)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  updated: { fontSize: fontSize.xs, color: colors.textSub, marginTop: 2 },
  addBtn: { backgroundColor: colors.primary + '22', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: colors.primary },
  addBtnText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '700' },
  list: { padding: spacing.md },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: fontSize.md, color: colors.textSub, marginBottom: 20 },
  emptyBtn: { backgroundColor: colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  emptyBtnText: { color: '#000', fontWeight: '800', fontSize: fontSize.md },
});
