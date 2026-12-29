import React, { useState } from 'react';
import { Image, View, Text, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

// 미국/글로벌 종목 Clearbit 도메인 매핑
const US_DOMAIN: Record<string, string> = {
  'AAPL':  'apple.com',
  'TSLA':  'tesla.com',
  'NVDA':  'nvidia.com',
  'MSFT':  'microsoft.com',
  'GOOGL': 'google.com',
  'AMZN':  'amazon.com',
  'META':  'meta.com',
  'AVGO':  'broadcom.com',
  'JPM':   'jpmorganchase.com',
  'WMT':   'walmart.com',
  'NFLX':  'netflix.com',
  'AMD':   'amd.com',
  'INTC':  'intel.com',
  'DIS':   'thewaltdisneycompany.com',
  'UBER':  'uber.com',
  'COIN':  'coinbase.com',
  'BTC-USD': 'bitcoin.org',
  'ETH-USD': 'ethereum.org',
};

// 종목별 fallback 색상
const FALLBACK_COLORS: Record<string, string> = {
  '005930.KS': '#1428A0',
  '000660.KS': '#0066CC',
  '373220.KS': '#E8003D',
  '207940.KS': '#009EE3',
  '005380.KS': '#002C5F',
  '068270.KS': '#004EA2',
  '000270.KS': '#05141F',
  '035420.KS': '#03C75A',
  '035720.KS': '#FFCD00',
  '051910.KS': '#A50034',
  '006400.KS': '#1428A0',
  '055550.KS': '#0046FF',
  '105560.KS': '#FFB81C',
  '086790.KS': '#009966',
  '005490.KS': '#003A8C',
  'AAPL': '#555555', 'TSLA': '#CC0000', 'NVDA': '#76B900',
  'MSFT': '#00A4EF', 'GOOGL': '#4285F4', 'AMZN': '#FF9900',
  'META': '#1877F2', 'BTC-USD': '#F7931A', 'ETH-USD': '#627EEA',
};

function getLogoUrls(symbol: string): string[] {
  const urls: string[] = [];

  if (symbol.endsWith('.KS') || symbol.endsWith('.KQ')) {
    // 한국 주식: AlphaSquare CDN (6자리 코드)
    const code = symbol.replace('.KS', '').replace('.KQ', '');
    urls.push(`https://file.alphasquare.co.kr/media/images/stock_logo/kr/${code}.png`);
    // Clearbit 도메인 매핑이 있으면 추가 fallback
    const domain = US_DOMAIN[symbol];
    if (domain) urls.push(`https://logo.clearbit.com/${domain}`);
  } else {
    // 미국/암호화폐/기타
    const domain = US_DOMAIN[symbol];
    if (domain) urls.push(`https://logo.clearbit.com/${domain}`);
    // 순수 티커라면 Parqet 추가
    if (!symbol.includes('.') && !symbol.includes('-') && !symbol.includes('=')) {
      urls.push(`https://assets.parqet.com/logos/symbol/${symbol}?format=png`);
    }
  }

  return urls;
}

function getFallbackColor(symbol: string): string {
  if (FALLBACK_COLORS[symbol]) return FALLBACK_COLORS[symbol];
  const hash = symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 2654435761;
  return '#' + (Math.abs(hash) | 0).toString(16).slice(0, 6).padStart(6, '5');
}

interface Props {
  symbol: string;
  name: string;
  size?: number;
}

export default function LogoImage({ symbol, name, size = 36 }: Props) {
  const urls = getLogoUrls(symbol);
  const [urlIdx, setUrlIdx] = useState(0);
  const fallbackColor = getFallbackColor(symbol);
  const initial = name.charAt(0).toUpperCase();
  const br = size * 0.28;

  const currentUrl = urls[urlIdx];

  if (!currentUrl) {
    return (
      <View style={[styles.fallback, { width: size, height: size, borderRadius: br, backgroundColor: fallbackColor }]}>
        <Text style={[styles.initial, { fontSize: size * 0.44 }]}>{initial}</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: currentUrl }}
      style={{ width: size, height: size, borderRadius: br, backgroundColor: colors.cardAlt }}
      onError={() => {
        if (urlIdx < urls.length - 1) {
          setUrlIdx(prev => prev + 1);
        } else {
          setUrlIdx(urls.length); // 모든 URL 실패 → fallback 렌더
        }
      }}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#fff', fontWeight: '800' },
});
