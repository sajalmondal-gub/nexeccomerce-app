import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import Colors from '../theme/colors';

export const OrderTrackingScreen = ({ navigation }: any) => {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);

  const { token } = useSelector((state: RootState) => state.auth);

  const handleTrack = async () => {
    if (!orderNumber.trim() || !email.trim()) {
      Alert.alert('Missing Info', 'Please enter your Order Number and Email Address.');
      return;
    }

    setLoading(true);
    setOrderData(null);
    try {
      const response = await api.post('/orders/track', { order_number: orderNumber, email });
      setOrderData(response.data.data);
    } catch (err: any) {
      Alert.alert('Tracking Failed', err.response?.data?.message || 'Could not find order. Please verify your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PremiumGradient style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <Text style={styles.headerSubtitle}>Lookup guest or authenticated orders securely.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.label}>Order Number (e.g. NEX-1234...)</Text>
          <TextInput
            style={styles.input}
            placeholder="Order Number"
            placeholderTextColor={Colors.textMuted}
            value={orderNumber}
            onChangeText={setOrderNumber}
          />
          
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Registered or Guest Email"
            placeholderTextColor={Colors.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TouchableOpacity style={styles.trackBtn} onPress={handleTrack} disabled={loading}>
            {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.trackBtnText}>Track Order Status</Text>}
          </TouchableOpacity>
          
          {token && (
            <TouchableOpacity style={styles.historyBtn} onPress={() => navigation.navigate('OrderHistory')}>
              <Text style={styles.historyBtnText}>View My Order History</Text>
            </TouchableOpacity>
          )}
        </View>

        {orderData && (
          <View style={styles.resultCard}>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(orderData.order_status) }]} />
              <Text style={styles.statusText}>{orderData.order_status.toUpperCase()}</Text>
            </View>

            <View style={styles.divider} />
            <Text style={styles.resultVal}>Payment: {orderData.payment_status.toUpperCase()}</Text>
            <Text style={styles.resultVal}>Total: ${parseFloat(orderData.total).toFixed(2)}</Text>
            <View style={styles.divider} />
            <Text style={styles.resultLabel}>Items:</Text>
            {orderData.items.map((item: any, idx: number) => (
              <Text key={idx} style={styles.resultItem}>• {item.product_name} x {item.quantity}</Text>
            ))}
          </View>
        )}
      </ScrollView>
    </PremiumGradient>
  );
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending': return '#fbbf24';
    case 'processing': return '#3b82f6';
    case 'shipped': return '#8b5cf6';
    case 'delivered': return '#10b981';
    case 'cancelled': return '#ef4444';
    default: return Colors.textMuted;
  }
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', marginTop: 60, marginBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#fff' },
  headerSubtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 5 },
  scrollContent: { paddingHorizontal: 20 },
  card: { backgroundColor: Colors.card, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: Colors.cardBorder },
  label: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary, marginBottom: 8, textTransform: 'uppercase' },
  input: { backgroundColor: Colors.inputBg, borderWidth: 1, borderColor: Colors.cardBorder, height: 48, borderRadius: 12, paddingHorizontal: 15, color: '#fff', marginBottom: 16 },
  trackBtn: { backgroundColor: Colors.primary, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 5 },
  trackBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  historyBtn: { backgroundColor: 'transparent', height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: Colors.accent },
  historyBtnText: { color: Colors.accent, fontSize: 14, fontWeight: '800' },
  resultCard: { backgroundColor: Colors.inputBg, padding: 20, borderRadius: 16, marginTop: 20, borderWidth: 1, borderColor: Colors.cardBorder },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  statusDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  statusText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  divider: { height: 1, backgroundColor: Colors.divider, marginVertical: 12 },
  resultLabel: { color: Colors.textSecondary, fontSize: 12, marginBottom: 6 },
  resultVal: { color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 },
  resultItem: { color: Colors.textSecondary, fontSize: 13, marginLeft: 5, marginBottom: 4 }
});

export default OrderTrackingScreen;
