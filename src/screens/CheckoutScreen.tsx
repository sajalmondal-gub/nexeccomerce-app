import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  checkoutStart,
  checkoutSuccessAction,
  checkoutFailure,
  resetCheckout
} from '../store/slices/orderSlice';
import { clearCartLocal } from '../store/slices/cartSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

export const CheckoutScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { items, cartTotal, coupon, discountAmount } = useSelector((state: RootState) => state.cart);
  const { checkoutLoading } = useSelector((state: RootState) => state.orders);
  const { token } = useSelector((state: RootState) => state.auth);

  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [payMethod, setPayMethod] = useState<'stripe' | 'cod'>('stripe');

  // Stripe mock wizard inputs (only visible when in mock payment stage)
  const [showStripeMockModal, setShowStripeMockModal] = useState(false);
  const [mockCardNum, setMockCardNum] = useState('');
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);

  const shippingFee = cartTotal >= 100 ? 0 : 10;
  const grandTotal = cartTotal - discountAmount + shippingFee;

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Delivery Address Required', 'Please enter a shipping destination.');
      return;
    }

    if (!token && !guestEmail.trim()) {
      Alert.alert('Guest Email Required', 'Please provide an email for your receipt.');
      return;
    }

    dispatch(checkoutStart());

    try {
      const payload: any = {
        shipping_address: address,
        payment_method: payMethod,
      };
      if (notes.trim()) payload.notes = notes;
      if (coupon) payload.coupon_code = coupon.code;
      
      if (!token) {
        payload.guest_email = guestEmail;
        if (guestPhone) payload.guest_phone = guestPhone;
        payload.items = items;
      }

      const response = await api.post('/checkout', payload);
      const { order_id, mock_mode, client_secret } = response.data.data;

      if (payMethod === 'cod') {
        // Cash on delivery completed instantly
        dispatch(checkoutSuccessAction({ order_id }));
        dispatch(clearCartLocal());
        
        Alert.alert(
          'Order Placed!',
          'Your order has been registered successfully. Pay cash upon delivery!',
          [{ text: 'View Invoices', onPress: () => navigation.replace('OrderHistory') }]
        );
      } else {
        // Stripe payment initiated
        setCreatedOrderId(order_id);
        
        if (mock_mode) {
          // Open custom high-fidelity sandbox payment sheet
          setShowStripeMockModal(true);
        } else {
          // Stripe live client secret received, invoke Native UI Payment Sheet
          const { error: initError } = await initPaymentSheet({
            merchantDisplayName: 'NexCommerce',
            paymentIntentClientSecret: client_secret,
            returnURL: 'nexcommerce://stripe-redirect'
          });
          
          if (initError) {
             Alert.alert('Stripe Error', initError.message);
             dispatch(checkoutFailure(initError.message));
             return;
          }

          const { error: presentError } = await presentPaymentSheet();
          
          if (presentError) {
             Alert.alert('Payment Cancelled', presentError.message);
             dispatch(checkoutFailure(presentError.message));
          } else {
             // Success
             dispatch(checkoutSuccessAction({ order_id }));
             dispatch(clearCartLocal());
             Alert.alert(
                'Transaction Successful',
                'Your Stripe payment was confirmed and your order is processing.',
                [{ text: 'View Invoices', onPress: () => navigation.replace('OrderHistory') }]
             );
          }
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Checkout failed. Please verify credentials.';
      dispatch(checkoutFailure(msg));
      Alert.alert('Checkout Error', msg);
    }
  };

  // Secure Mock Fulfill call (sends a confirmation signal to update SQLite stocks and empty carts)
  const handleConfirmMockPayment = async (orderId: number) => {
    dispatch(checkoutStart());
    try {
      await api.post('/payment/confirm-mock-payment', { order_id: orderId });
      
      dispatch(checkoutSuccessAction({ order_id: orderId }));
      dispatch(clearCartLocal());
      setShowStripeMockModal(false);

      Alert.alert(
        'Transaction Captured!',
        'Mock Stripe card charged successfully. Inventory stock updated!',
        [{ text: 'View Invoices', onPress: () => navigation.replace('OrderHistory') }]
      );
    } catch (err) {
      Alert.alert('Capture Failure', 'Failed to securely capture transaction.');
      dispatch(checkoutFailure('Mock payment failed'));
    }
  };

  return (
    <PremiumGradient style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        
        {/* Header Appbar back */}
        <View style={styles.checkoutHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <SVGIcon name="chevron-left" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Secure Checkout</Text>
          <View style={{ width: 42 }} />
        </View>

        {!showStripeMockModal ? (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Delivery address card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Shipping Details</Text>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Delivery Destination Address *</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Street name, App number, City, Zipcode, State"
                  placeholderTextColor={Colors.textMuted}
                  value={address}
                  onChangeText={setAddress}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Special Instructions / Notes</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Leave at front door"
                  placeholderTextColor={Colors.textMuted}
                  value={notes}
                  onChangeText={setNotes}
                />
              </View>

              {!token && (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Guest Email for Receipt *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter email address"
                      placeholderTextColor={Colors.textMuted}
                      value={guestEmail}
                      onChangeText={setGuestEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Guest Phone (Optional)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter phone number"
                      placeholderTextColor={Colors.textMuted}
                      value={guestPhone}
                      onChangeText={setGuestPhone}
                      keyboardType="phone-pad"
                    />
                  </View>
                </>
              )}
            </View>

            {/* Payment Method selectors */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Payment Method</Text>
              
              <TouchableOpacity
                style={[
                  styles.methodRow,
                  payMethod === 'stripe' && styles.methodRowActive
                ]}
                onPress={() => setPayMethod('stripe')}
              >
                <View style={styles.radioOutline}>
                  {payMethod === 'stripe' && <View style={styles.radioDot} />}
                </View>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodName}>Debit/Credit Card (Stripe)</Text>
                  <Text style={styles.methodDesc}>Secure, instant payment authentication</Text>
                </View>
                <SVGIcon name="card" size={20} color={payMethod === 'stripe' ? Colors.accent : Colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.methodRow,
                  payMethod === 'cod' && styles.methodRowActive
                ]}
                onPress={() => setPayMethod('cod')}
              >
                <View style={styles.radioOutline}>
                  {payMethod === 'cod' && <View style={styles.radioDot} />}
                </View>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodName}>Cash on Delivery (COD)</Text>
                  <Text style={styles.methodDesc}>Surcharge flat fee applies</Text>
                </View>
                <SVGIcon name="bag" size={20} color={payMethod === 'cod' ? Colors.accent : Colors.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Checkout Pricing Recap */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Checkout Order Review</Text>
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Cart Items Subtotal</Text>
                <Text style={styles.pricingVal}>${cartTotal.toFixed(2)}</Text>
              </View>
              {discountAmount > 0 && (
                <View style={styles.pricingRow}>
                  <Text style={styles.discountLabel}>Active discount</Text>
                  <Text style={styles.discountVal}>-${discountAmount.toFixed(2)}</Text>
                </View>
              )}
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>Shipping Logistics</Text>
                <Text style={styles.pricingVal}>
                  {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.pricingRow}>
                <Text style={styles.grandLabel}>Amount Due</Text>
                <Text style={styles.grandVal}>${grandTotal.toFixed(2)}</Text>
              </View>
            </View>

            {/* Complete Purchase Button */}
            <TouchableOpacity
              style={styles.payBtn}
              onPress={handlePlaceOrder}
              disabled={checkoutLoading}
            >
              {checkoutLoading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.payBtnText}>
                  {payMethod === 'stripe' ? 'Submit Secure Payment' : 'Complete Cash on Delivery'}
                </Text>
              )}
            </TouchableOpacity>

          </ScrollView>
        ) : (
          
          // High-Fidelity Stripe Sandbox Mock Card Modal
          <ScrollView contentContainerStyle={styles.mockModalContent}>
            
            <View style={styles.mockHeader}>
              <SVGIcon name="bolt" size={24} color={Colors.accent} />
              <Text style={styles.mockTitle}>Stripe Mock Gateway</Text>
              <Text style={styles.mockSubtitle}>No API keys defined. Processing local credit card simulation sandbox.</Text>
            </View>

            {/* Virtual Credit Card View */}
            <View style={styles.virtualCard}>
              <View style={styles.vcHeader}>
                <Text style={styles.vcBrand}>NEX CARD</Text>
                <SVGIcon name="card" size={20} color="#ffffff" />
              </View>
              
              <Text style={styles.vcNumber}>
                {mockCardNum.padEnd(16, '•').replace(/(.{4})/g, '$1 ')}
              </Text>
              
              <View style={styles.vcFooter}>
                <View>
                  <Text style={styles.vcLabel}>CARD HOLDER</Text>
                  <Text style={styles.vcName}>VERIFIED BUYER</Text>
                </View>
                <View>
                  <Text style={styles.vcLabel}>EXPIRES</Text>
                  <Text style={styles.vcName}>12 / 29</Text>
                </View>
              </View>
            </View>

            {/* Inputs sheet */}
            <View style={styles.card}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Stripe Test Card Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="4242 4242 4242 4242"
                  placeholderTextColor={Colors.textMuted}
                  value={mockCardNum}
                  onChangeText={(val) => setMockCardNum(val.replace(/[^0-9]/g, '').slice(0, 16))}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.grid2}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Expiry</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="12 / 29"
                    placeholderTextColor={Colors.textMuted}
                    editable={false}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>CVV</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="***"
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry
                    editable={false}
                  />
                </View>
              </View>

              {/* Action */}
              <TouchableOpacity
                style={styles.payBtn}
                onPress={() => handleConfirmMockPayment(createdOrderId!)}
                disabled={checkoutLoading || mockCardNum.length < 16}
              >
                {checkoutLoading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.payBtnText}>Process Sandbox Stripe Payment</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBypassBtn}
                onPress={() => {
                  setShowStripeMockModal(false);
                  dispatch(resetCheckout());
                }}
              >
                <Text style={styles.cancelBypassText}>Cancel Transaction</Text>
              </TouchableOpacity>

            </View>
          </ScrollView>
        )}

      </KeyboardAvoidingView>
    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  checkoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 16,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 14,
  },
  inputGroup: {
    marginBottom: 16,
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    height: 48,
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 14,
  },
  textArea: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  methodRowActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
  },
  radioOutline: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accent,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  methodDesc: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pricingLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  pricingVal: {
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  discountLabel: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  discountVal: {
    color: Colors.accent,
    fontSize: 13,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: 10,
  },
  grandLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  grandVal: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  payBtn: {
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
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  mockModalContent: {
    paddingHorizontal: 24,
    paddingVertical: 30,
    justifyContent: 'center',
  },
  mockHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  mockTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 8,
  },
  mockSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  virtualCard: {
    backgroundColor: '#3b0764', // Dark grape purple card background
    borderRadius: 20,
    padding: 24,
    height: 180,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'space-between',
    marginBottom: 24,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 6,
  },
  vcHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vcBrand: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 2,
  },
  vcNumber: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    marginVertical: 10,
  },
  vcFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vcLabel: {
    color: Colors.textSecondary,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  vcName: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  grid2: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBypassBtn: {
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelBypassText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
});

export default CheckoutScreen;
