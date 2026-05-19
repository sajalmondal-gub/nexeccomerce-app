import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setSelectedOrder, ordersStart, ordersFailure } from '../store/slices/orderSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

export const OrderDetailsScreen = ({ route, navigation }: any) => {
  const { id } = route.params;
  const dispatch = useDispatch();
  const { selectedOrder, isLoading } = useSelector((state: RootState) => state.orders);

  // Review Form States
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchOrderDetails = async () => {
    dispatch(ordersStart());
    try {
      const response = await api.get(`/orders/${id}`);
      dispatch(setSelectedOrder(response.data.data));
      
      // Default to first product for review selector
      if (response.data.data.items && response.data.data.items.length > 0) {
        setSelectedProductId(response.data.data.items[0].product_id ?? null);
      }
    } catch (err: any) {
      dispatch(ordersFailure(err.response?.data?.message || 'Failed to fetch details.'));
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id, dispatch]);

  const handleSubmitReview = async () => {
    if (!selectedProductId) return;
    if (comment.trim().length < 5) {
      Alert.alert('Details Required', 'Please enter a review comment of at least 5 characters.');
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        product_id: selectedProductId,
        rating: rating,
        comment: comment,
      });

      Alert.alert(
        'Feedback Shared!',
        'Thank you! Your product review has been submitted for administrator moderation.',
        [{ text: 'Dismiss' }]
      );
      setComment('');
      setRating(5);
    } catch (err: any) {
      Alert.alert('Review Alert', err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (isLoading || !selectedOrder) {
    return (
      <PremiumGradient style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Loading invoice details...</Text>
      </PremiumGradient>
    );
  }

  return (
    <PremiumGradient style={styles.container}>
      
      {/* Header */}
      <View style={styles.detailsHeader}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <SVGIcon name="chevron-left" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Invoice</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Receipt Banner */}
        <View style={styles.receiptBanner}>
          <Text style={styles.invoiceLabel}>INVOICE NUMBER</Text>
          <Text style={styles.invoiceNum}>#{selectedOrder.order_number}</Text>
          <Text style={styles.invoiceDate}>Placed on: {selectedOrder.created_at}</Text>
        </View>

        {/* Fulfillment Timeline Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Fulfillment Status</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusCol}>
              <Text style={styles.statusLabel}>Order Stage</Text>
              <Text style={[styles.statusValue, { color: Colors.accent }]}>
                {selectedOrder.order_status.toUpperCase()}
              </Text>
            </View>
            <View style={styles.statusDivider} />
            <View style={styles.statusCol}>
              <Text style={styles.statusLabel}>Payment State</Text>
              <Text style={[styles.statusValue, { color: selectedOrder.payment_status === 'paid' ? Colors.success : Colors.warning }]}>
                {selectedOrder.payment_status.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Ordered items listing */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Purchased Items</Text>
          {selectedOrder.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemMeta}>
                <Text style={styles.itemName}>{item.product_name}</Text>
                {item.variant_value && (
                  <Text style={styles.itemVariant}>Option: {item.variant_value}</Text>
                )}
                <Text style={styles.itemQtyPrice}>
                  {item.quantity}x @ ${item.price.toFixed(2)}
                </Text>
              </View>
              <Text style={styles.itemSubtotal}>${item.subtotal.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Shipping Address */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Shipping Destination</Text>
          <Text style={styles.addressText}>{selectedOrder.shipping_address}</Text>
          {selectedOrder.notes && (
            <View style={styles.notesBox}>
              <Text style={styles.notesLabel}>Special Instructions:</Text>
              <Text style={styles.notesText}>"{selectedOrder.notes}"</Text>
            </View>
          )}
        </View>

        {/* Billing Breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Financial Summary</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Items Subtotal</Text>
            <Text style={styles.billValue}>${selectedOrder.subtotal.toFixed(2)}</Text>
          </View>
          {selectedOrder.discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.discountLabel}>Coupon discount</Text>
              <Text style={styles.discountValue}>-${selectedOrder.discount.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Shipping & Logistics</Text>
            <Text style={styles.billValue}>
              {selectedOrder.shipping_fee === 0 ? 'FREE' : `$${selectedOrder.shipping_fee.toFixed(2)}`}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.billRow}>
            <Text style={styles.grandLabel}>Total Amount Paid</Text>
            <Text style={styles.grandValue}>${selectedOrder.total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Product Feedback Ratings Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Product Feedback Desk</Text>
          <Text style={styles.feedbackSubtitle}>Share your verification ratings and reviews below</Text>
          
          {/* Select which product in order to review */}
          <View style={styles.selectorGroup}>
            <Text style={styles.fieldLabel}>Choose Product</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPills}>
              {selectedOrder.items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.prodPill,
                    selectedProductId === item.product_id && styles.prodPillActive
                  ]}
                  onPress={() => setSelectedProductId(item.product_id ?? null)}
                >
                  <Text style={[
                    styles.prodPillText,
                    selectedProductId === item.product_id && styles.prodPillTextActive
                  ]}>
                    {item.product_name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Dynamic Stars Selector */}
          <View style={styles.starsGroup}>
            <Text style={styles.fieldLabel}>Your Rating</Text>
            <View style={styles.starsRow}>
              {Array.from({ length: 5 }).map((_, i) => (
                <TouchableOpacity key={i} onPress={() => setRating(i + 1)}>
                  <SVGIcon
                    name={i < rating ? 'star' : 'star-empty'}
                    size={28}
                    color={i < rating ? '#f59e0b' : Colors.textMuted}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Comment text box */}
          <View style={styles.inputGroup}>
            <Text style={styles.fieldLabel}>Review Comments</Text>
            <TextInput
              style={styles.textArea}
              placeholder="e.g. Absolutely gorgeous quality and premium design!"
              placeholderTextColor={Colors.textMuted}
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={styles.reviewBtn}
            onPress={handleSubmitReview}
            disabled={submittingReview || !selectedProductId}
          >
            {submittingReview ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Text style={styles.reviewBtnText}>Publish Verified Review</Text>
            )}
          </TouchableOpacity>

        </View>

      </ScrollView>

    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 14,
    color: Colors.textSecondary,
    fontSize: 13,
  },
  detailsHeader: {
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
  receiptBanner: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 16,
  },
  invoiceLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 2,
  },
  invoiceNum: {
    fontSize: 22,
    fontWeight: '950',
    color: '#ffffff',
    marginTop: 4,
  },
  invoiceDate: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: 6,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 14,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusCol: {
    flex: 1,
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '900',
    marginTop: 4,
  },
  statusDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.divider,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: Colors.divider,
  },
  itemMeta: {
    flex: 1,
  },
  itemName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  itemVariant: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  itemQtyPrice: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  itemSubtotal: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  addressText: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  notesBox: {
    marginTop: 12,
    borderTopWidth: 1,
    borderColor: Colors.divider,
    paddingTop: 10,
  },
  notesLabel: {
    fontSize: 11,
    color: Colors.accent,
    fontWeight: '700',
  },
  notesText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 2,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  billValue: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  discountLabel: {
    fontSize: 13,
    color: Colors.accent,
    fontWeight: '600',
  },
  discountValue: {
    fontSize: 13,
    color: Colors.accent,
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
  grandValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  feedbackSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: -8,
    marginBottom: 16,
  },
  selectorGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 8,
  },
  horizontalPills: {
    gap: 8,
  },
  prodPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  prodPillActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
  },
  prodPillText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  prodPillTextActive: {
    color: Colors.accent,
  },
  starsGroup: {
    marginBottom: 16,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  inputGroup: {
    marginBottom: 20,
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
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  reviewBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default OrderDetailsScreen;
