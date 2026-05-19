import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Linking,
  Alert
} from 'react-native';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

export const ForgotPasswordScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sandboxResetUrl, setSandboxResetUrl] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleResetRequest = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your account email address.');
      return;
    }

    setIsLoading(true);
    setSandboxResetUrl(null);
    setSuccessMsg(null);

    try {
      const response = await api.post('/auth/forgot-password', { email: email.trim() });
      
      if (response.data.status === 'success') {
        const { reset_url } = response.data.data;
        setSandboxResetUrl(reset_url);
        setSuccessMsg('Recovery session established successfully!');
      } else {
        Alert.alert('Recovery Issue', response.data.message || 'Unable to start recovery process.');
      }
    } catch (err: any) {
      Alert.alert(
        'Recovery Error',
        err.response?.data?.message || 'We could not find an account with that email.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenSandboxLink = async () => {
    if (!sandboxResetUrl) return;
    try {
      const supported = await Linking.canOpenURL(sandboxResetUrl);
      if (supported) {
        await Linking.openURL(sandboxResetUrl);
      } else {
        Alert.alert('Cannot Open', 'Unable to open the link directly on this device.');
      }
    } catch (error) {
      Alert.alert('Link Error', 'Failed to launch the web browser.');
    }
  };

  return (
    <PremiumGradient style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Back Navigation Arrow */}
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <SVGIcon name="chevron-left" size={18} color="#ffffff" />
            <Text style={styles.backText}>Back to Sign In</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.brandIconCircle}>
              <SVGIcon name="bolt" size={32} color={Colors.accent} />
            </View>
            <Text style={styles.title}>Recover Password</Text>
            <Text style={styles.subtitle}>
              Enter your registered email address to retrieve your account session credentials.
            </Text>
          </View>

          {/* Card Form */}
          <View style={styles.card}>
            
            {/* Email Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Account Email Address</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIcon}>
                  <SVGIcon name="user" size={18} color={Colors.textMuted} />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="name@nexcommerce.com"
                  placeholderTextColor={Colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.button}
              onPress={handleResetRequest}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.buttonText}>Generate Recovery Session</Text>
              )}
            </TouchableOpacity>

          </View>

          {/* High-Fidelity Sandbox Mail Simulator Alert */}
          {sandboxResetUrl && (
            <View style={styles.sandboxAlertCard}>
              <View style={styles.sandboxHeader}>
                <SVGIcon name="bolt" size={16} color={Colors.accent} />
                <Text style={styles.sandboxTitle}>Sandbox Mail Simulator</Text>
              </View>
              <Text style={styles.sandboxDesc}>
                {successMsg || 'Password recovery link generated successfully!'}{'\n'}
                Since you are in developer sandbox environment, you can use the direct link below to reset your password.
              </Text>
              
              <TouchableOpacity style={styles.sandboxLinkBtn} onPress={handleOpenSandboxLink}>
                <Text style={styles.sandboxLinkText}>Reset Password Now &rarr;</Text>
              </TouchableOpacity>
              
              <Text style={styles.sandboxFooter}>
                This simulates SMTP delivery and allows instant local credential changes.
              </Text>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    alignSelf: 'flex-start',
    backgroundColor: Colors.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 6,
  },
  backText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  brandIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    height: 50,
  },
  inputIcon: {
    width: 46,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderColor: Colors.cardBorder,
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 14,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3,
    marginTop: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  sandboxAlertCard: {
    backgroundColor: 'rgba(124, 58, 237, 0.08)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.25)',
    padding: 20,
    marginTop: 24,
    alignItems: 'center',
  },
  sandboxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sandboxTitle: {
    color: Colors.accent,
    fontWeight: '900',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sandboxDesc: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 16,
  },
  sandboxLinkBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 2,
  },
  sandboxLinkText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  sandboxFooter: {
    color: Colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 12,
  },
});

export default ForgotPasswordScreen;
