import { WatchlistItem } from '../types';

export const DEFAULT_WATCHLIST: WatchlistItem[] = [
  { symbol: '005930.KS', name: '삼성전자', market: 'KR' },
  { symbol: '000660.KS', name: 'SK하이닉스', market: 'KR' },
  { symbol: '035720.KS', name: '카카오', market: 'KR' },
  { symbol: '035420.KS', name: 'NAVER', market: 'KR' },
  { symbol: 'AAPL', name: 'Apple', market: 'US' },
  { symbol: 'TSLA', name: 'Tesla', market: 'US' },
  { symbol: 'NVDA', name: 'NVIDIA', market: 'US' },
  { symbol: 'MSFT', name: 'Microsoft', market: 'US' },
];

export const MARKET_INDICES = [
  { symbol: '^KS11', name: 'KOSPI', market: 'KR' },
  { symbol: '^KQ11', name: 'KOSDAQ', market: 'KR' },
  { symbol: '^GSPC', name: 'S&P 500', market: 'US' },
  { symbol: '^IXIC', name: 'NASDAQ', market: 'US' },
  { symbol: '^DJI', name: '다우존스', market: 'US' },
];

export const FX_RATES = [
  { symbol: 'KRW=X', name: 'USD/KRW', base: 'USD' },
  { symbol: 'EURKRW=X', name: 'EUR/KRW', base: 'EUR' },
  { symbol: 'JPYKRW=X', name: 'JPY/KRW', base: 'JPY' },
  { symbol: 'CNYKRW=X', name: 'CNY/KRW', base: 'CNY' },
];

export const CRYPTO = [
  { symbol: 'BTC-USD', name: 'Bitcoin', market: 'CRYPTO' },
  { symbol: 'ETH-USD', name: 'Ethereum', market: 'CRYPTO' },
];

// 국내 시가총액 순위 (코스피 기준)
export const MARKET_CAP_KR: WatchlistItem[] = [
  { symbol: '005930.KS', name: '삼성전자', market: 'KR' },
  { symbol: '000660.KS', name: 'SK하이닉스', market: 'KR' },
  { symbol: '373220.KS', name: 'LG에너지솔루션', market: 'KR' },
  { symbol: '207940.KS', name: '삼성바이오로직스', market: 'KR' },
  { symbol: '005380.KS', name: '현대차', market: 'KR' },
  { symbol: '068270.KS', name: '셀트리온', market: 'KR' },
  { symbol: '000270.KS', name: '기아', market: 'KR' },
  { symbol: '105560.KS', name: 'KB금융', market: 'KR' },
  { symbol: '005490.KS', name: 'POSCO홀딩스', market: 'KR' },
  { symbol: '006400.KS', name: '삼성SDI', market: 'KR' },
  { symbol: '035420.KS', name: 'NAVER', market: 'KR' },
  { symbol: '051910.KS', name: 'LG화학', market: 'KR' },
  { symbol: '086790.KS', name: '하나금융지주', market: 'KR' },
  { symbol: '035720.KS', name: '카카오', market: 'KR' },
  { symbol: '055550.KS', name: '신한지주', market: 'KR' },
];

// 해외 시가총액 순위 (나스닥·NYSE 기준)
export const MARKET_CAP_US: WatchlistItem[] = [
  { symbol: 'AAPL',  name: 'Apple',     market: 'US' },
  { symbol: 'MSFT',  name: 'Microsoft', market: 'US' },
  { symbol: 'NVDA',  name: 'NVIDIA',    market: 'US' },
  { symbol: 'AMZN',  name: 'Amazon',    market: 'US' },
  { symbol: 'GOOGL', name: 'Alphabet',  market: 'US' },
  { symbol: 'META',  name: 'Meta',      market: 'US' },
  { symbol: 'TSLA',  name: 'Tesla',     market: 'US' },
  { symbol: 'AVGO',  name: 'Broadcom',  market: 'US' },
  { symbol: 'JPM',   name: 'JPMorgan',  market: 'US' },
  { symbol: 'WMT',   name: 'Walmart',   market: 'US' },
];

export const POPULAR_KR_STOCKS: WatchlistItem[] = [
  { symbol: '005930.KS', name: '삼성전자', market: 'KR' },
  { symbol: '000660.KS', name: 'SK하이닉스', market: 'KR' },
  { symbol: '035720.KS', name: '카카오', market: 'KR' },
  { symbol: '035420.KS', name: 'NAVER', market: 'KR' },
  { symbol: '005380.KS', name: '현대차', market: 'KR' },
  { symbol: '051910.KS', name: 'LG화학', market: 'KR' },
  { symbol: '006400.KS', name: '삼성SDI', market: 'KR' },
  { symbol: '207940.KS', name: '삼성바이오로직스', market: 'KR' },
  { symbol: '068270.KS', name: '셀트리온', market: 'KR' },
  { symbol: '373220.KS', name: 'LG에너지솔루션', market: 'KR' },
];

export const POPULAR_US_STOCKS: WatchlistItem[] = [
  { symbol: 'AAPL', name: 'Apple', market: 'US' },
  { symbol: 'MSFT', name: 'Microsoft', market: 'US' },
  { symbol: 'NVDA', name: 'NVIDIA', market: 'US' },
  { symbol: 'GOOGL', name: 'Alphabet', market: 'US' },
  { symbol: 'AMZN', name: 'Amazon', market: 'US' },
  { symbol: 'META', name: 'Meta', market: 'US' },
  { symbol: 'TSLA', name: 'Tesla', market: 'US' },
  { symbol: 'AVGO', name: 'Broadcom', market: 'US' },
  { symbol: 'JPM', name: 'JPMorgan', market: 'US' },
  { symbol: 'WMT', name: 'Walmart', market: 'US' },
];
