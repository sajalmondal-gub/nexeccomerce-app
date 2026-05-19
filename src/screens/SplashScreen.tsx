import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import PremiumGradient from '../components/PremiumGradient';
import Colors from '../theme/colors';

export const SplashScreen = ({ navigation }: any) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigation.replace('Main');
      } else {
        navigation.replace('Login');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, navigation]);

  return (
    <PremiumGradient style={styles.container}>
      <View style={styles.logoContainer}>
        {/* Glassmorphic Glowing Brand Panel */}
        <View style={styles.glassPanel}>
          <Text style={styles.titlePre}>NEX</Text>
          <Text style={styles.titleMain}>COMMERCE</Text>
        </View>
        <Text style={styles.tagline}>Future of Mobile E-Commerce</Text>
      </View>

      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Initializing secure environment...</Text>
      </View>
    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 80,
  },
  glassPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.25)', // Subtle Purple border
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  titlePre: {
    fontSize: 34,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  titleMain: {
    fontSize: 34,
    fontWeight: '900',
    color: Colors.accent, // Glowing Lavender
    letterSpacing: 2,
    marginLeft: 2,
  },
  tagline: {
    marginTop: 18,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 4,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
  },
  loaderContainer: {
    position: 'absolute',
    bottom: 60,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 14,
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
});

export default SplashScreen;
