export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  currency: string;
  marketState?: string;
  timestamp?: number;
}

export interface ChartData {
  timestamps: number[];
  closes: number[];
  opens?: number[];
  highs?: number[];
  lows?: number[];
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  market: 'KR' | 'US' | 'CRYPTO' | 'INDEX' | 'FX';
}

export type AlertType = 'PRICE_ABOVE' | 'PRICE_BELOW' | 'CHANGE_PERCENT' | 'VOLUME_SPIKE';

export interface StockAlert {
  id: string;
  symbol: string;
  name: string;
  type: AlertType;
  value: number;
  enabled: boolean;
  createdAt: number;
  triggeredAt?: number;
}

export interface AlertHistory {
  id: string;
  alertId: string;
  symbol: string;
  name: string;
  type: AlertType;
  value: number;
  triggeredPrice: number;
  triggeredAt: number;
  message: string;
}

export interface AppSettings {
  checkIntervalMinutes: 15 | 30 | 60;
  alertOutsideMarketHours: boolean;
  pushEnabled: boolean;
}

export type ChartInterval = '일봉' | '주봉' | '월봉' | '년봉';

export interface NewsItem {
  id: string;
  title: string;
  publisher: string;
  link: string;
  timestamp: number;
  thumbnail?: string;
}

export interface StockSummary {
  marketCap?: number;
  trailingPE?: number;
  priceToBook?: number;
  eps?: number;
  dividendYield?: number;
  week52High?: number;
  week52Low?: number;
  avgVolume?: number;
  beta?: number;
}

export type RootStackParamList = {
  MainTabs: undefined;
  StockDetail: { symbol: string; name: string };
  AddAlert: { symbol?: string; name?: string };
};

export type MainTabParamList = {
  Home: undefined;
  Watchlist: undefined;
  Alerts: undefined;
  Settings: undefined;
};
