import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';

const { width, height } = Dimensions.get('window');

interface PremiumGradientProps {
  children?: React.ReactNode;
  style?: any;
}

export const PremiumGradient: React.FC<PremiumGradientProps> = ({ children, style }) => {
  const { colors, isDark } = useThemeColors();

  return (
    <View style={[
      styles.container, 
      { backgroundColor: isDark ? '#06070c' : '#f1f5f9' }, 
      style
    ]}>
      {/* Background Nebulas - Gorgeous Layered Colored Circles */}
      <View style={[
        styles.nebulaPurple, 
        { backgroundColor: isDark ? 'rgba(139, 92, 246, 0.12)' : 'rgba(139, 92, 246, 0.08)' }
      ]} />
      <View style={[
        styles.nebulaIndigo, 
        { backgroundColor: isDark ? 'rgba(79, 70, 229, 0.08)' : 'rgba(79, 70, 229, 0.05)' }
      ]} />
      <View style={[
        styles.nebulaFuchsia, 
        { backgroundColor: isDark ? 'rgba(192, 132, 252, 0.06)' : 'rgba(192, 132, 252, 0.04)' }
      ]} />
      
      {/* Dark tint glass overlay */}
      <View style={[
        styles.overlay, 
        { backgroundColor: isDark ? 'rgba(9, 10, 20, 0.65)' : 'rgba(255, 255, 255, 0.35)' }
      ]} />

      {/* Content wrapper */}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#06070c', // Deep absolute space black
    position: 'relative',
    overflow: 'hidden',
  },
  // Deep Purple Nebula glow (Top-left)
  nebulaPurple: {
    position: 'absolute',
    top: -50,
    left: -80,
    width: width * 1.1,
    height: width * 1.1,
    borderRadius: (width * 1.1) / 2,
    backgroundColor: 'rgba(139, 92, 246, 0.12)', // Translucent Violet
  },
  // Cool Indigo Nebula glow (Bottom-right)
  nebulaIndigo: {
    position: 'absolute',
    bottom: -100,
    right: -100,
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: (width * 1.2) / 2,
    backgroundColor: 'rgba(79, 70, 229, 0.08)',  // Translucent Indigo
  },
  // Radiant Fuchsia accent glow (Middle-top)
  nebulaFuchsia: {
    position: 'absolute',
    top: height * 0.25,
    right: -150,
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: (width * 0.9) / 2,
    backgroundColor: 'rgba(192, 132, 252, 0.06)', // Translucent Fuchsia
  },
  // Pure dark overlay providing high readability
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 10, 20, 0.65)',
  },
  content: {
    flex: 1,
    position: 'relative',
    zIndex: 10,
  },
});

export default PremiumGradient;
