import { Platform } from 'react-native';
import { StockQuote, ChartData, ChartInterval, NewsItem, StockSummary } from '../types';

const BASE_URL = 'https://query2.finance.yahoo.com/v8/finance/chart';

function intervalToParams(interval: ChartInterval): { yInterval: string; yRange: string } {
  switch (interval) {
    case '일봉': return { yInterval: '1d',  yRange: '2y'  };
    case '주봉': return { yInterval: '1wk', yRange: '10y' };
    case '월봉': return { yInterval: '1mo', yRange: 'max' };
    case '년봉': return { yInterval: '1mo', yRange: 'max' };
  }
}

function aggregateToYearly(data: ChartData): ChartData {
  const opens  = data.opens  ?? data.closes;
  const highs  = data.highs  ?? data.closes;
  const lows   = data.lows   ?? data.closes;

  const map = new Map<number, { ts: number; o: number; h: number; l: number; closes: number[] }>();
  for (let i = 0; i < data.timestamps.length; i++) {
    const year = new Date(data.timestamps[i] * 1000).getFullYear();
    if (!map.has(year)) {
      map.set(year, { ts: data.timestamps[i], o: opens[i], h: highs[i], l: lows[i], closes: [] });
    }
    const e = map.get(year)!;
    if (highs[i] > e.h) e.h = highs[i];
    if (lows[i]  < e.l) e.l = lows[i];
    e.closes.push(data.closes[i]);
  }

  const result: ChartData = { timestamps: [], opens: [], highs: [], lows: [], closes: [] };
  [...map.entries()].sort((a, b) => a[0] - b[0]).forEach(([, e]) => {
    result.timestamps.push(e.ts);
    (result.opens  as number[]).push(e.o);
    (result.highs  as number[]).push(e.h);
    (result.lows   as number[]).push(e.l);
    result.closes.push(e.closes[e.closes.length - 1]);
  });
  return result;
}

function buildMockQuote(symbol: string): StockQuote {
  const mockData: Record<string, Partial<StockQuote>> = {
    '005930.KS': { name: '삼성전자',  price: 74800,     previousClose: 75200,     currency: 'KRW' },
    '000660.KS': { name: 'SK하이닉스', price: 196500,    previousClose: 193000,    currency: 'KRW' },
    '035720.KS': { name: '카카오',     price: 44350,     previousClose: 45000,     currency: 'KRW' },
    '035420.KS': { name: 'NAVER',      price: 196500,    previousClose: 198000,    currency: 'KRW' },
    'AAPL':  { name: 'Apple',      price: 213.49,  previousClose: 211.26,  currency: 'USD' },
    'TSLA':  { name: 'Tesla',      price: 342.69,  previousClose: 338.20,  currency: 'USD' },
    'NVDA':  { name: 'NVIDIA',     price: 134.88,  previousClose: 131.38,  currency: 'USD' },
    'MSFT':  { name: 'Microsoft',  price: 441.09,  previousClose: 438.74,  currency: 'USD' },
    '^KS11': { name: 'KOSPI',      price: 2429.67, previousClose: 2404.15, currency: 'KRW' },
    '^KQ11': { name: 'KOSDAQ',     price: 677.23,  previousClose: 671.08,  currency: 'KRW' },
    '^GSPC': { name: 'S&P 500',    price: 5906.94, previousClose: 5867.08, currency: 'USD' },
    '^IXIC': { name: 'NASDAQ',     price: 19480.91,previousClose: 19261.07,currency: 'USD' },
    '^DJI':  { name: '다우존스',   price: 42992.21,previousClose: 42732.13,currency: 'USD' },
    'KRW=X':    { name: 'USD/KRW', price: 1452.5,  previousClose: 1448.3,  currency: 'KRW' },
    'EURKRW=X': { name: 'EUR/KRW', price: 1511.2,  previousClose: 1508.9,  currency: 'KRW' },
    'JPYKRW=X': { name: 'JPY/KRW', price: 9.32,    previousClose: 9.28,    currency: 'KRW' },
    'CNYKRW=X': { name: 'CNY/KRW', price: 199.5,   previousClose: 198.7,   currency: 'KRW' },
    'BTC-USD': { name: 'Bitcoin',  price: 97320.5, previousClose: 95800.0, currency: 'USD' },
    'ETH-USD': { name: 'Ethereum', price: 3421.8,  previousClose: 3380.5,  currency: 'USD' },
  };

  const base = mockData[symbol] ?? {
    name: symbol,
    price: 100 + Math.random() * 400,
    previousClose: 100 + Math.random() * 400,
    currency: 'USD',
  };

  const price = base.price!;
  const prev  = base.previousClose!;
  const change = price - prev;
  const changePercent = (change / prev) * 100;

  return {
    symbol,
    name: base.name ?? symbol,
    price,
    previousClose: prev,
    change,
    changePercent,
    volume: Math.floor(Math.random() * 10_000_000) + 100_000,
    currency: base.currency ?? 'USD',
  };
}

function buildMockChart(symbol: string, interval: ChartInterval): ChartData {
  const count = interval === '일봉' ? 250 : interval === '주봉' ? 120 : interval === '월봉' ? 60 : 20;
  const base  = buildMockQuote(symbol).price;
  const now   = Date.now() / 1000;
  const step  = interval === '일봉' ? 86400 : interval === '주봉' ? 604800 : interval === '월봉' ? 2592000 : 31536000;

  const timestamps: number[] = [];
  const opens:  number[] = [];
  const highs:  number[] = [];
  const lows:   number[] = [];
  const closes: number[] = [];
  let price = base * 0.85;

  for (let i = 0; i < count; i++) {
    timestamps.push(now - (count - i) * step);
    const open  = price;
    price = price + (Math.random() - 0.47) * base * 0.018;
    const close    = price;
    const bodyHigh = Math.max(open, close);
    const bodyLow  = Math.min(open, close);
    const wick     = base * 0.006;
    opens.push(Number(open.toFixed(2)));
    closes.push(Number(close.toFixed(2)));
    highs.push(Number((bodyHigh + Math.random() * wick).toFixed(2)));
    lows.push(Number((bodyLow  - Math.random() * wick).toFixed(2)));
  }
  closes[closes.length - 1] = base;
  return { timestamps, opens, highs, lows, closes };
}

function buildMockNews(symbol: string): NewsItem[] {
  const name = symbol.replace('.KS', '').replace('.KQ', '').replace('-USD', '');
  const now = Math.floor(Date.now() / 1000);
  return [
    { id: '1', title: `${name} 3분기 실적 발표 임박, 시장 기대 상회 전망`, publisher: 'Reuters', link: 'https://www.reuters.com', timestamp: now - 3600 },
    { id: '2', title: `글로벌 기관투자자들, ${name} 비중 확대 보고서 발간`, publisher: 'Bloomberg', link: 'https://www.bloomberg.com', timestamp: now - 86400 },
    { id: '3', title: `${name} 신규 사업 계획 발표로 주가 상승 기대감`, publisher: 'CNBC', link: 'https://www.cnbc.com', timestamp: now - 172800 },
    { id: '4', title: `분석가 목표주가 상향 조정: ${name} 매수 의견 유지`, publisher: '한국경제', link: 'https://www.hankyung.com', timestamp: now - 259200 },
  ];
}

const MOCK_SUMMARY: Record<string, Partial<StockSummary>> = {
  '005930.KS': { marketCap: 445e12, trailingPE: 14.5, priceToBook: 1.2, eps: 5126, dividendYield: 0.027, week52High: 87800, week52Low: 55300, avgVolume: 12_500_000, beta: 1.08 },
  '000660.KS': { marketCap: 142e12, trailingPE: 20.3, priceToBook: 1.6, eps: 9680, dividendYield: 0.011, week52High: 238500, week52Low: 142500, avgVolume: 2_300_000, beta: 1.42 },
  '035720.KS': { marketCap: 19e12,  trailingPE: 32.1, priceToBook: 1.4, eps: 1382, dividendYield: 0,     week52High: 56800,  week52Low: 32100, avgVolume: 4_100_000, beta: 1.21 },
  '035420.KS': { marketCap: 32e12,  trailingPE: 28.7, priceToBook: 1.9, eps: 6850, dividendYield: 0.004, week52High: 258000, week52Low: 155000, avgVolume: 870_000, beta: 0.98 },
  'AAPL': { marketCap: 3.3e12, trailingPE: 32.5, priceToBook: 48.3, eps: 6.57, dividendYield: 0.0044, week52High: 259.81, week52Low: 164.08, avgVolume: 54_000_000, beta: 1.21 },
  'TSLA': { marketCap: 1.09e12, trailingPE: 95.2, priceToBook: 14.8, eps: 3.59, dividendYield: 0, week52High: 488.54, week52Low: 138.80, avgVolume: 90_000_000, beta: 2.31 },
  'NVDA': { marketCap: 3.28e12, trailingPE: 53.4, priceToBook: 55.0, eps: 2.53, dividendYield: 0.0003, week52High: 149.43, week52Low: 47.32, avgVolume: 180_000_000, beta: 1.69 },
  'MSFT': { marketCap: 3.28e12, trailingPE: 36.1, priceToBook: 13.5, eps: 12.21, dividendYield: 0.0071, week52High: 468.35, week52Low: 385.58, avgVolume: 20_000_000, beta: 0.90 },
};

export async function fetchQuote(symbol: string): Promise<StockQuote> {
  if (Platform.OS === 'web') return buildMockQuote(symbol);

  try {
    const url = `${BASE_URL}/${encodeURIComponent(symbol)}?interval=1d&range=2d`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    if (!meta) throw new Error('No meta');

    const price: number = meta.regularMarketPrice ?? meta.previousClose ?? 0;
    const prev:  number = meta.previousClose ?? meta.chartPreviousClose ?? 0;
    const change = price - prev;
    const changePercent = prev !== 0 ? (change / prev) * 100 : 0;

    return {
      symbol,
      name: meta.shortName ?? meta.longName ?? symbol,
      price,
      previousClose: prev,
      change,
      changePercent,
      volume: meta.regularMarketVolume ?? 0,
      currency: meta.currency ?? 'USD',
      marketState: meta.marketState,
      timestamp: meta.regularMarketTime,
    };
  } catch {
    return buildMockQuote(symbol);
  }
}

export async function fetchMultipleQuotes(symbols: string[]): Promise<StockQuote[]> {
  const results = await Promise.allSettled(symbols.map(fetchQuote));
  return results.map((r, i) =>
    r.status === 'fulfilled' ? r.value : buildMockQuote(symbols[i])
  );
}

export async function fetchChart(symbol: string, interval: ChartInterval): Promise<ChartData> {
  if (Platform.OS === 'web') return buildMockChart(symbol, interval);

  try {
    const { yInterval, yRange } = intervalToParams(interval);
    const url = `${BASE_URL}/${encodeURIComponent(symbol)}?interval=${yInterval}&range=${yRange}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result) throw new Error('No result');

    const rawTimestamps: number[] = result.timestamp ?? [];
    const q = result.indicators?.quote?.[0] ?? {};
    const rawOpens:  (number | null)[] = q.open  ?? [];
    const rawHighs:  (number | null)[] = q.high  ?? [];
    const rawLows:   (number | null)[] = q.low   ?? [];
    const rawCloses: (number | null)[] = q.close ?? [];

    const timestamps: number[] = [];
    const opens:  number[] = [];
    const highs:  number[] = [];
    const lows:   number[] = [];
    const closes: number[] = [];

    rawTimestamps.forEach((ts, i) => {
      const o = rawOpens[i], h = rawHighs[i], l = rawLows[i], c = rawCloses[i];
      if (c != null && !isNaN(c)) {
        timestamps.push(ts);
        opens.push(o ?? c);
        highs.push(h ?? c);
        lows.push(l  ?? c);
        closes.push(c);
      }
    });

    if (closes.length === 0) throw new Error('Empty data');

    const data: ChartData = { timestamps, opens, highs, lows, closes };
    return interval === '년봉' ? aggregateToYearly(data) : data;
  } catch {
    return buildMockChart(symbol, interval);
  }
}

export async function fetchNews(symbol: string): Promise<NewsItem[]> {
  if (Platform.OS === 'web') return buildMockNews(symbol);

  try {
    const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(symbol)}&lang=ko-KR&region=KR&quotesCount=0&newsCount=8`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const rawNews: Array<{
      uuid: string;
      title: string;
      publisher: string;
      link: string;
      providerPublishTime: number;
      thumbnail?: { resolutions?: Array<{ url: string }> };
    }> = json?.news ?? [];

    if (!rawNews.length) return buildMockNews(symbol);

    return rawNews.map(n => ({
      id: n.uuid,
      title: n.title,
      publisher: n.publisher,
      link: n.link,
      timestamp: n.providerPublishTime,
      thumbnail: n.thumbnail?.resolutions?.[0]?.url,
    }));
  } catch {
    return buildMockNews(symbol);
  }
}

export async function fetchSummary(symbol: string): Promise<StockSummary> {
  if (Platform.OS === 'web') return MOCK_SUMMARY[symbol] ?? {};

  try {
    const url = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(symbol)}?modules=summaryDetail,defaultKeyStatistics`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const r = json?.quoteSummary?.result?.[0];
    if (!r) throw new Error('No result');

    const sd  = r.summaryDetail ?? {};
    const ks  = r.defaultKeyStatistics ?? {};

    return {
      marketCap:     sd.marketCap?.raw,
      trailingPE:    sd.trailingPE?.raw,
      priceToBook:   ks.priceToBook?.raw,
      eps:           ks.trailingEps?.raw,
      dividendYield: sd.dividendYield?.raw,
      week52High:    sd.fiftyTwoWeekHigh?.raw,
      week52Low:     sd.fiftyTwoWeekLow?.raw,
      avgVolume:     sd.averageVolume?.raw,
      beta:          sd.beta?.raw,
    };
  } catch {
    return MOCK_SUMMARY[symbol] ?? {};
  }
}

export async function searchSymbol(query: string): Promise<{ symbol: string; name: string; exchange: string }[]> {
  if (Platform.OS === 'web') return [];

  try {
    const url = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&lang=ko-KR&region=KR&quotesCount=10&newsCount=0`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error('search failed');
    const json = await res.json();
    return (json?.quotes ?? [])
      .filter((q: { typeDisp?: string }) => q.typeDisp === 'Equity' || q.typeDisp === 'ETF')
      .map((q: { symbol: string; shortname?: string; longname?: string; exchange?: string }) => ({
        symbol: q.symbol,
        name: q.shortname ?? q.longname ?? q.symbol,
        exchange: q.exchange ?? '',
      }));
  } catch {
    return [];
  }
}
