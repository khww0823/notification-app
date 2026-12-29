import { useState, useEffect, useCallback } from 'react';
import { StockQuote, ChartData, ChartInterval, NewsItem, StockSummary } from '../types';
import { fetchQuote, fetchChart, fetchNews, fetchSummary } from '../services/yahooFinance';

export function useStockData(symbol: string) {
  const [quote, setQuote]               = useState<StockQuote | null>(null);
  const [chartData, setChartData]       = useState<ChartData | null>(null);
  const [chartInterval, setChartInterval] = useState<ChartInterval>('일봉');
  const [loading, setLoading]           = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [news, setNews]                 = useState<NewsItem[]>([]);
  const [summary, setSummary]           = useState<StockSummary | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchQuote(symbol),
      fetchNews(symbol),
      fetchSummary(symbol),
    ]).then(([q, n, s]) => {
      setQuote(q);
      setNews(n);
      setSummary(s);
      setLoading(false);
    });
  }, [symbol]);

  useEffect(() => {
    setChartLoading(true);
    fetchChart(symbol, chartInterval).then(data => {
      setChartData(data);
      setChartLoading(false);
    });
  }, [symbol, chartInterval]);

  const changeInterval = useCallback((interval: ChartInterval) => {
    setChartInterval(interval);
  }, []);

  return { quote, chartData, chartInterval, loading, chartLoading, changeInterval, news, summary };
}
