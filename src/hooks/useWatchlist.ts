import { useState, useEffect, useCallback } from 'react';
import { WatchlistItem, StockQuote } from '../types';
import { loadWatchlist, saveWatchlist } from '../services/storage';
import { fetchMultipleQuotes } from '../services/yahooFinance';

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [quotes, setQuotes] = useState<Map<string, StockQuote>>(new Map());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWatchlist().then(items => {
      setWatchlist(items);
    });
  }, []);

  const fetchQuotes = useCallback(async (items: WatchlistItem[]) => {
    if (items.length === 0) { setLoading(false); return; }
    try {
      const results = await fetchMultipleQuotes(items.map(i => i.symbol));
      const map = new Map<string, StockQuote>();
      results.forEach(q => map.set(q.symbol, q));
      setQuotes(map);
      setLastUpdated(new Date());
      setError(null);
    } catch {
      setError('데이터를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (watchlist.length > 0) {
      setLoading(true);
      fetchQuotes(watchlist);
    } else {
      setLoading(false);
    }
  }, [watchlist, fetchQuotes]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchQuotes(watchlist);
  }, [watchlist, fetchQuotes]);

  const addToWatchlist = useCallback(async (item: WatchlistItem) => {
    const exists = watchlist.some(w => w.symbol === item.symbol);
    if (exists) return;
    const updated = [...watchlist, item];
    setWatchlist(updated);
    await saveWatchlist(updated);
  }, [watchlist]);

  const removeFromWatchlist = useCallback(async (symbol: string) => {
    const updated = watchlist.filter(w => w.symbol !== symbol);
    setWatchlist(updated);
    await saveWatchlist(updated);
  }, [watchlist]);

  return {
    watchlist,
    quotes,
    loading,
    refreshing,
    lastUpdated,
    error,
    refresh,
    addToWatchlist,
    removeFromWatchlist,
  };
}
