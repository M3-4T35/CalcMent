import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, LINE_HEIGHT } from '../theme';

const LINES = 40;

// Feuille de cahier : lignes bleues horizontales et marge rouge verticale
export default function Paper({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.paper, style]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {Array.from({ length: LINES }, (_, i) => (
          <View key={i} style={[styles.rule, { top: (i + 1) * LINE_HEIGHT }]} />
        ))}
        <View style={styles.margin} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    backgroundColor: colors.paper,
    borderRadius: 6,
    overflow: 'hidden',
    paddingLeft: 56,
    paddingRight: 24,
    paddingVertical: LINE_HEIGHT,
    shadowColor: '#1F3A93',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  rule: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.rule,
  },
  margin: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 40,
    width: 2,
    backgroundColor: colors.margin,
    opacity: 0.7,
  },
});
