import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Alert
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { addToCartLocal } from '../store/slices/cartSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

const { width } = Dimensions.get('window');

export const ComboOfferDetailsScreen = ({ route, navigation }: any) => {
  const { combo } = route.params;
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  const [addingToCart, setAddingToCart] = useState(false);

  const handleAddBundleToCart = async () => {
    setAddingToCart(true);

    const cartItemPayload = {
      id: Date.now(),
      product_id: null,
      variant_id: null,
      combo_offer_id: combo.id,
      quantity: 1,
      unit_price: combo.price,
      subtotal: combo.price,
      product: null,
      variant: null,
      combo_offer: {
        id: combo.id,
        name: combo.name,
        slug: combo.slug,
        description: combo.description,
        image_url: combo.image_url,
        price: combo.price,
        original_price: combo.original_price,
        savings_amount: combo.savings_amount,
        products: combo.products.map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          quantity: p.quantity,
        })),
      },
    };

    if (isAuthenticated) {
      try {
        await api.post('/cart', {
          combo_offer_id: combo.id,
          quantity: 1,
        });
      } catch (err: any) {
        Alert.alert('Stock Issue', err.response?.data?.message || 'Failed to sync bundle with online cart.');
        setAddingToCart(false);
        return;
      }
    }

    dispatch(addToCartLocal(cartItemPayload));
    setAddingToCart(false);

    Alert.alert(
      'Bundle Claimed!',
      `Successfully added "${combo.name}" promo package to your bag.`,
      [
        { text: 'Keep Shopping' },
        { text: 'View Bag', onPress: () => navigation.navigate('CartStack') }
      ]
    );
  };

  return (
    <PremiumGradient style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Appbar */}
        <View style={styles.detailHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <SVGIcon name="chevron-left" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Promo Bundle Offer</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Hero Banner Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: combo.image_url }} style={styles.comboHeroImage} />
          <View style={styles.savingsTag}>
            <Text style={styles.savingsTagText}>SAVE ${combo.savings_amount.toFixed(0)}</Text>
          </View>
        </View>

        {/* Specs Details Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.comboSubtitle}>PROMOTIONAL BUNDLE</Text>
          <Text style={styles.comboName}>{combo.name}</Text>
          
          <View style={styles.priceRow}>
            <Text style={styles.priceValue}>${combo.price.toFixed(2)}</Text>
            <Text style={styles.originalPrice}>${combo.original_price.toFixed(2)}</Text>
          </View>

          {combo.description && (
            <View style={styles.section}>
              <Text style={styles.sectionHeaderTitle}>Bundle Description</Text>
              <Text style={styles.descriptionText}>{combo.description}</Text>
            </View>
          )}

          {/* Included Products List */}
          <View style={styles.section}>
            <Text style={styles.sectionHeaderTitle}>Items Included in This Combo</Text>
            <View style={styles.productsList}>
              {combo.products.map((product: any) => (
                <View key={product.id} style={styles.productItemRow}>
                  <View style={styles.productItemLeft}>
                    <Image source={{ uri: product.image_url }} style={styles.productThumb} />
                    <View>
                      <Text style={styles.productItemName}>{product.name}</Text>
                      <Text style={styles.productItemDetails}>Unit: ${product.final_price.toFixed(2)}</Text>
                    </View>
                  </View>
                  <View style={styles.qtyBadge}>
                    <Text style={styles.qtyBadgeText}>x{product.quantity}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

        </View>
      </ScrollView>

      {/* Persistent Bottom Bar Action */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.totalPriceLabel}>Special Bundle Rate</Text>
          <Text style={styles.bottomPriceValue}>${combo.price.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={styles.addCartBtn}
          onPress={handleAddBundleToCart}
          disabled={addingToCart}
        >
          {addingToCart ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <SVGIcon name="cart" size={18} color="#ffffff" />
              <Text style={styles.addCartBtnText}>Claim Offer</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 110,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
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
    letterSpacing: 0.5,
  },
  imageContainer: {
    width: width - 40,
    height: 220,
    alignSelf: 'center',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.inputBg,
    position: 'relative',
    marginVertical: 12,
  },
  comboHeroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  savingsTag: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  savingsTagText: {
    color: '#090a14',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  detailsCard: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  comboSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 2,
    marginBottom: 6,
  },
  comboName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  originalPrice: {
    fontSize: 15,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  section: {
    marginTop: 20,
  },
  sectionHeaderTitle: {
    fontSize: 13,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    fontWeight: '500',
  },
  productsList: {
    gap: 12,
    marginTop: 4,
  },
  productItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  productItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  productThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.inputBg,
    resizeMode: 'cover',
  },
  productItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 3,
  },
  productItemDetails: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  qtyBadge: {
    backgroundColor: Colors.inputBg,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  qtyBadgeText: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '900',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#111322',
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  bottomPriceCol: {
    justifyContent: 'center',
  },
  totalPriceLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: 2,
  },
  bottomPriceValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
  },
  addCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    height: 48,
    paddingHorizontal: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addCartBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
});

export default ComboOfferDetailsScreen;
