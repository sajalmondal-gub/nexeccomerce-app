import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  updateCartQtyLocal,
  removeFromCartLocal,
  applyCouponLocal,
  removeCouponLocal
} from '../store/slices/cartSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

export const CartScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const { items, cartTotal, coupon, discountAmount } = useSelector((state: RootState) => state.cart);

  const [couponInput, setCouponInput] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Adjust Cart Quantity online/offline
  const handleUpdateQty = async (productId: number | null, variantId: number | null, comboOfferId: number | null, dbItemId: number, currentQty: number, change: number) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;

    if (isAuthenticated) {
      try {
        await api.put(`/cart/${dbItemId}`, { quantity: newQty });
      } catch (err: any) {
        Alert.alert('Stock Issue', err.response?.data?.message || 'Cannot adjust quantity.');
        return;
      }
    }

    dispatch(updateCartQtyLocal({ product_id: productId, variant_id: variantId, combo_offer_id: comboOfferId, quantity: newQty }));
  };

  // Remove Item from Cart online/offline
  const handleRemoveItem = async (productId: number | null, variantId: number | null, comboOfferId: number | null, dbItemId: number) => {
    Alert.alert(
      'Remove Product?',
      'Are you sure you want to discard this item from your shopping bag?',
      [
        { text: 'Keep It', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            if (isAuthenticated) {
              try {
                await api.delete(`/cart/${dbItemId}`);
              } catch (err) {
                console.warn('Sync cart deletion issue', err);
              }
            }
            dispatch(removeFromCartLocal({ product_id: productId, variant_id: variantId, combo_offer_id: comboOfferId }));
          }
        }
      ]
    );
  };

  // Apply Promo Coupon
  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;

    setValidatingCoupon(true);
    try {
      const upperCode = couponInput.trim().toUpperCase();
      
      const response = await api.post('/coupons/validate', {
        coupon_code: upperCode,
        subtotal: cartTotal
      });

      if (response.data.status === 'success') {
        const couponData = response.data.data;
        
        dispatch(applyCouponLocal({
          code: couponData.code,
          type: couponData.type,
          value: parseFloat(couponData.value),
          min_order: parseFloat(couponData.min_order),
          max_discount: couponData.max_discount ? parseFloat(couponData.max_discount) : null
        }));
        
        Alert.alert('Coupon Applied!', response.data.message || 'Promo code activated successfully.');
        setCouponInput('');
      } else {
        Alert.alert('Invalid Code', response.data.message || 'The coupon code you entered is invalid or expired.');
      }
    } catch (err: any) {
      Alert.alert(
        'Coupon Error',
        err.response?.data?.message || 'Failed to validate coupon code. Please try again.'
      );
    } finally {
      setValidatingCoupon(false);
    }
  };

  // Billing Math
  const shippingFee = cartTotal >= 100 ? 0 : items.length > 0 ? 10 : 0;
  const grandTotal = cartTotal - discountAmount + shippingFee;

  const handleCheckoutTransition = () => {
    if (items.length === 0) return;
    if (!isAuthenticated) {
      Alert.alert(
        'Authentication Required',
        'You must sign in to secure your checkout and complete transaction processes.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In Now', onPress: () => navigation.navigate('AuthStack') }
        ]
      );
      return;
    }
    navigation.navigate('Checkout');
  };

  return (
    <PremiumGradient style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        
        {/* Header Appbar */}
        <View style={styles.cartHeader}>
          <Text style={styles.headerTitle}>Shopping Bag</Text>
          <Text style={styles.itemsCount}>{items.length} items</Text>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyBagContainer}>
            <View style={styles.emptyIconCircle}>
              <SVGIcon name="cart" size={42} color={Colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Your bag is empty</Text>
            <Text style={styles.emptySubtitle}>Explore our premium purple catalog to add items to your cart.</Text>
            <TouchableOpacity
              style={styles.exploreBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.exploreText}>Start Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            
            {/* Items List */}
            <FlatList
              data={items}
              keyExtractor={(item) => item.combo_offer_id ? `combo-${item.combo_offer_id}` : `${item.product_id}-${item.variant_id || 0}`}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isCombo = item.combo_offer_id !== null && item.combo_offer_id !== undefined;
                const imageUrl = isCombo ? item.combo_offer?.image_url : item.product?.image;
                const name = isCombo ? item.combo_offer?.name : item.product?.name;
                const subtitle = isCombo ? 'Promo Bundle Pack' : item.variant ? `Option: ${item.variant.attribute_value}` : null;

                return (
                  <View style={styles.itemCard}>
                    {/* Thumbnail */}
                    <Image source={{ uri: imageUrl ?? '' }} style={styles.itemImage} />
                    
                    {/* Info Column */}
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {name ?? 'E-Commerce Item'}
                      </Text>
                      {subtitle && (
                        <Text style={styles.itemOption}>
                          {subtitle}
                        </Text>
                      )}
                      <Text style={styles.itemPrice}>${item.unit_price.toFixed(2)}</Text>
                      
                      {/* Controls row */}
                      <View style={styles.controlsRow}>
                        <View style={styles.qtyContainer}>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => handleUpdateQty(item.product_id, item.variant_id, item.combo_offer_id, item.id, item.quantity, -1)}
                          >
                            <SVGIcon name="minus" size={12} color={Colors.textPrimary} />
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{item.quantity}</Text>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => handleUpdateQty(item.product_id, item.variant_id, item.combo_offer_id, item.id, item.quantity, 1)}
                          >
                            <SVGIcon name="plus" size={12} color={Colors.textPrimary} />
                          </TouchableOpacity>
                        </View>

                        {/* Trash */}
                        <TouchableOpacity
                          style={styles.removeBtn}
                          onPress={() => handleRemoveItem(item.product_id, item.variant_id, item.combo_offer_id, item.id)}
                        >
                          <SVGIcon name="trash" size={16} color={Colors.error} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              }}
              
              // Sticky billing details card underneath
              ListFooterComponent={
                <View style={styles.footerPanel}>
                  
                  {/* Coupon Code promo Box */}
                  <View style={styles.couponCard}>
                    <Text style={styles.cardTitle}>Have a Coupon Code?</Text>
                    <View style={styles.couponRow}>
                      <TextInput
                        style={styles.couponInput}
                        placeholder="e.g. PURPLE20"
                        placeholderTextColor={Colors.textMuted}
                        value={couponInput}
                        onChangeText={setCouponInput}
                        autoCapitalize="characters"
                      />
                      <TouchableOpacity
                        style={styles.couponApplyBtn}
                        onPress={handleApplyCoupon}
                        disabled={validatingCoupon}
                      >
                        <Text style={styles.applyBtnText}>Apply</Text>
                      </TouchableOpacity>
                    </View>

                    {coupon && (
                      <View style={styles.appliedCouponBadge}>
                        <SVGIcon name="tag" size={12} color={Colors.accent} />
                        <Text style={styles.appliedCouponText}>
                          Coupon Code "{coupon.code}" activated ({coupon.value}% Off)
                        </Text>
                        <TouchableOpacity onPress={() => dispatch(removeCouponLocal())}>
                          <SVGIcon name="close" size={12} color={Colors.accent} />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>

                  {/* Summary Card */}
                  <View style={styles.summaryCard}>
                    <Text style={styles.cardTitle}>Billing Summary</Text>
                    
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Bag Subtotal</Text>
                      <Text style={styles.summaryValue}>${cartTotal.toFixed(2)}</Text>
                    </View>

                    {discountAmount > 0 && (
                      <View style={styles.summaryRow}>
                        <Text style={styles.discountLabel}>Coupon discount</Text>
                        <Text style={styles.discountValue}>-${discountAmount.toFixed(2)}</Text>
                      </View>
                    )}

                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Shipping & Handling</Text>
                      <Text style={styles.summaryValue}>
                        {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                      </Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.summaryRow}>
                      <Text style={styles.grandTotalLabel}>Grand Total</Text>
                      <Text style={styles.grandTotalValue}>${grandTotal.toFixed(2)}</Text>
                    </View>
                  </View>

                </View>
              }
            />

            {/* Bottom Checkout Button Bar */}
            <View style={styles.checkoutBar}>
              <TouchableOpacity
                style={styles.checkoutButton}
                onPress={handleCheckoutTransition}
              >
                <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
                <SVGIcon name="chevron-right" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>

          </View>
        )}

      </KeyboardAvoidingView>
    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 30,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
  },
  itemsCount: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  emptyBagContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 80,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    marginBottom: 24,
  },
  exploreBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3,
  },
  exploreText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 14,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: Colors.inputBg,
    resizeMode: 'contain',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  itemOption: {
    fontSize: 11,
    color: Colors.accent,
    fontWeight: '600',
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    padding: 2,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    paddingHorizontal: 10,
  },
  removeBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  footerPanel: {
    marginTop: 10,
  },
  couponCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 10,
  },
  couponRow: {
    flexDirection: 'row',
    gap: 10,
  },
  couponInput: {
    flex: 1,
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    height: 46,
    color: Colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 14,
  },
  couponApplyBtn: {
    backgroundColor: Colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  appliedCouponBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 12,
    gap: 8,
  },
  appliedCouponText: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  summaryValue: {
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
    marginVertical: 12,
  },
  grandTotalLabel: {
    fontSize: 15,
    color: '#ffffff',
    fontWeight: '800',
  },
  grandTotalValue: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '900',
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: 'rgba(18, 20, 36, 0.95)',
    borderTopWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 15 : 0,
  },
  checkoutButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3,
  },
  checkoutButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default CartScreen;
