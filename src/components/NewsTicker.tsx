import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { colors, fontSize, spacing } from '../constants/theme';

export interface TickerItem {
  text: string;
  url?: string;
}

interface Props {
  items: TickerItem[];
}

export default function NewsTicker({ items }: Props) {
  const [idx, setIdx] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -8, duration: 250, useNativeDriver: true }),
      ]).start(() => {
        setIdx(prev => (prev + 1) % items.length);
        translateY.setValue(8);
        Animated.parallel([
          Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 250, useNativeDriver: true }),
        ]).start();
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [items.length]);

  const current = items[idx];
  if (!current) return null;

  const handlePress = () => {
    if (current.url) Linking.openURL(current.url).catch(() => {});
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={current.url ? 0.7 : 1}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>뉴스</Text>
      </View>
      <Animated.Text
        style={[styles.text, { opacity, transform: [{ translateY }] }]}
        numberOfLines={1}
      >
        {current.text}
      </Animated.Text>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
    minHeight: 40,
    overflow: 'hidden',
  },
  badge: {
    backgroundColor: colors.up + '33',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.up + '66',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.up,
    letterSpacing: 0.3,
  },
  text: {
    flex: 1,
    fontSize: fontSize.xs,
    color: colors.textSub,
    fontWeight: '500',
  },
  arrow: {
    fontSize: 14,
    color: colors.textSub,
  },
});
