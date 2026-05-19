import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  FlatList,
  Alert
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setSelectedProduct, productsStart, productsFailure } from '../store/slices/productSlice';
import { addToCartLocal } from '../store/slices/cartSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

const { width } = Dimensions.get('window');

export const ProductDetailsScreen = ({ route, navigation }: any) => {
  const { slug } = route.params;
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  const { selectedProduct, relatedProducts, isLoading, error } = useSelector(
    (state: RootState) => state.products
  );

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  // 1. Fetch Product Details
  useEffect(() => {
    const fetchDetails = async () => {
      dispatch(productsStart());
      try {
        const response = await api.get(`/products/${slug}`);
        const { product, related_products } = response.data.data;
        dispatch(setSelectedProduct({ product, related: related_products }));
        
        // Auto-select first variant if available
        if (product.variants && product.variants.length > 0) {
          setSelectedVariantId(product.variants[0].id);
        } else {
          setSelectedVariantId(null);
        }
      } catch (err: any) {
        dispatch(productsFailure(err.response?.data?.message || 'Failed to load details.'));
      }
    };

    fetchDetails();
  }, [slug, dispatch]);

  if (isLoading || !selectedProduct) {
    return (
      <PremiumGradient style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Fetching catalog details...</Text>
      </PremiumGradient>
    );
  }

  // Calculate dynamic price (base price + variant modifier if selected)
  const activeVariant = selectedProduct.variants.find((v) => v.id === selectedVariantId);
  const modifier = activeVariant ? activeVariant.price_modifier : 0;
  const finalUnitPrice = selectedProduct.final_price + modifier;
  const totalPrice = finalUnitPrice * quantity;

  // Add Item to Cart
  const handleAddToCart = async () => {
    if (selectedProduct.variants.length > 0 && selectedVariantId === null) {
      Alert.alert('Selection Required', 'Please choose a product option first.');
      return;
    }

    setAddingToCart(true);

    // Format local item shape
    const cartItemPayload = {
      id: Date.now(), // Unique local ID
      product_id: selectedProduct.id,
      variant_id: selectedVariantId,
      quantity: quantity,
      unit_price: finalUnitPrice,
      subtotal: totalPrice,
      product: {
        name: selectedProduct.name,
        slug: selectedProduct.slug,
        image: selectedProduct.image,
        sku: selectedProduct.sku,
      },
      variant: activeVariant ? {
        attribute_name: activeVariant.attribute_name,
        attribute_value: activeVariant.attribute_value,
        sku: activeVariant.sku,
      } : null,
    };

    // If authenticated, push to database first
    if (isAuthenticated) {
      try {
        await api.post('/cart', {
          product_id: selectedProduct.id,
          variant_id: selectedVariantId,
          quantity: quantity,
        });
      } catch (err: any) {
        Alert.alert('Stock Issue', err.response?.data?.message || 'Failed to sync with online cart.');
        setAddingToCart(false);
        return;
      }
    }

    // Add to Redux store
    dispatch(addToCartLocal(cartItemPayload));
    setAddingToCart(false);
    
    Alert.alert(
      'Added to Cart!',
      `Successfully added ${quantity}x "${selectedProduct.name}" to your bag.`,
      [
        { text: 'Keep Shopping' },
        { text: 'View Bag', onPress: () => navigation.navigate('CartStack') }
      ]
    );
  };

  return (
    <PremiumGradient style={styles.container}>
      
      {/* Detail Scroll container */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Appbar back navigation */}
        <View style={styles.detailHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <SVGIcon name="chevron-left" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Catalog</Text>
          <TouchableOpacity style={styles.shareMock}>
            <SVGIcon name="tag" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Hero Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: selectedProduct.image }} style={styles.productHeroImage} />
        </View>

        {/* Specifications panel */}
        <View style={styles.detailsCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.brandTag}>{selectedProduct.brand?.name ?? 'NexCommerce'}</Text>
            
            {/* Average Rating Score */}
            <View style={styles.ratingBadge}>
              <SVGIcon name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingValue}>{selectedProduct.avg_rating.toFixed(1)}</Text>
              <Text style={styles.reviewsCount}>({selectedProduct.reviews_count})</Text>
            </View>
          </View>

          <Text style={styles.productName}>{selectedProduct.name}</Text>
          
          <View style={styles.priceRow}>
            <Text style={styles.priceValue}>${finalUnitPrice.toFixed(2)}</Text>
            {selectedProduct.sale_price !== null && (
              <Text style={styles.originalPrice}>${(selectedProduct.base_price + modifier).toFixed(0)}</Text>
            )}
          </View>

          {/* Description */}
          <Text style={styles.descriptionHeader}>Product Description</Text>
          <Text style={styles.descriptionText}>{selectedProduct.description}</Text>

          {/* Product Variants (If configured) */}
          {selectedProduct.variants.length > 0 && (
            <View style={styles.variantsSection}>
              <Text style={styles.sectionTitle}>Select Option</Text>
              <View style={styles.variantsScroll}>
                {selectedProduct.variants.map((variant) => (
                  <TouchableOpacity
                    key={variant.id}
                    style={[
                      styles.variantPill,
                      selectedVariantId === variant.id && styles.variantPillActive
                    ]}
                    onPress={() => setSelectedVariantId(variant.id)}
                  >
                    <Text style={[
                      styles.variantPillText,
                      selectedVariantId === variant.id && styles.variantPillTextActive
                    ]}>
                      {variant.attribute_value}
                    </Text>
                    {variant.price_modifier > 0 && (
                      <Text style={[
                        styles.variantModifierText,
                        selectedVariantId === variant.id && styles.variantModifierTextActive
                      ]}>
                        (+${variant.price_modifier.toFixed(0)})
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quantity selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Purchase Quantity</Text>
            <View style={styles.qtyContainer}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <SVGIcon name="minus" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <SVGIcon name="plus" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Approved customer reviews panel */}
          <View style={styles.reviewsSection}>
            <Text style={styles.sectionTitle}>Verified Customer Reviews</Text>
            {selectedProduct.reviews.length === 0 ? (
              <Text style={styles.noReviewsText}>No buyer reviews posted for this item yet.</Text>
            ) : (
              selectedProduct.reviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewRow}>
                    <Text style={styles.reviewUser}>{rev.reviewer}</Text>
                    <Text style={styles.reviewDate}>{rev.created_at}</Text>
                  </View>
                  <View style={styles.starsRow}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <SVGIcon
                        key={i}
                        name={i < rev.rating ? 'star' : 'star-empty'}
                        size={12}
                        color={i < rev.rating ? '#f59e0b' : Colors.textMuted}
                      />
                    ))}
                  </View>
                  <Text style={styles.reviewComment}>"{rev.comment}"</Text>
                </View>
              ))
            )}
          </View>

          {/* Related products recommended */}
          {relatedProducts.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={styles.sectionTitle}>Recommended For You</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedScroll}>
                {relatedProducts.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={styles.relatedCard}
                    onPress={() => navigation.push('ProductDetails', { slug: p.slug })}
                  >
                    <Image source={{ uri: p.image }} style={styles.relatedImage} />
                    <Text style={styles.relatedName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.relatedPrice}>${p.final_price.toFixed(2)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

        </View>
      </ScrollView>

      {/* Floating Bottom Purchase Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.bottomTotalLabel}>Total Price</Text>
          <Text style={styles.bottomTotalVal}>${totalPrice.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={styles.buyButton}
          onPress={handleAddToCart}
          disabled={addingToCart}
        >
          {addingToCart ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <View style={styles.buyBtnContent}>
              <SVGIcon name="bag" size={18} color="#ffffff" />
              <Text style={styles.buyButtonText}>Add To Bag</Text>
            </View>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 14,
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  scrollContent: {
    paddingBottom: 110, // Avoid overlapping the sticky bottom bar
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 20,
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
  shareMock: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: width,
    height: width * 0.9,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  productHeroImage: {
    width: '90%',
    height: '90%',
    resizeMode: 'contain',
  },
  detailsCard: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    marginTop: -20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  brandTag: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  ratingValue: {
    color: '#f59e0b',
    fontSize: 12,
    fontWeight: '800',
  },
  reviewsCount: {
    color: Colors.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  productName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 12,
    lineHeight: 30,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 24,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ffffff',
  },
  originalPrice: {
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  descriptionHeader: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    fontWeight: '500',
    marginBottom: 24,
  },
  variantsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  variantsScroll: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  variantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  variantPillActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
  },
  variantPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  variantPillTextActive: {
    color: Colors.accent,
  },
  variantModifierText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    marginLeft: 4,
  },
  variantModifierTextActive: {
    color: Colors.accentLight,
  },
  quantitySection: {
    marginBottom: 28,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    width: 140,
    justifyContent: 'space-between',
    padding: 4,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  reviewsSection: {
    marginBottom: 28,
    borderTopWidth: 1,
    borderColor: Colors.divider,
    paddingTop: 24,
  },
  noReviewsText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
  reviewCard: {
    backgroundColor: Colors.inputBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reviewUser: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  reviewDate: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 8,
  },
  reviewComment: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  relatedSection: {
    marginTop: 10,
    borderTopWidth: 1,
    borderColor: Colors.divider,
    paddingTop: 24,
  },
  relatedScroll: {
    gap: 14,
    paddingBottom: 10,
  },
  relatedCard: {
    width: 130,
    backgroundColor: Colors.inputBg,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  relatedImage: {
    width: '100%',
    height: 90,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  relatedName: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  relatedPrice: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '900',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: 'rgba(18, 20, 36, 0.95)',
    borderTopWidth: 1,
    borderColor: Colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 15 : 0,
    zIndex: 100,
  },
  bottomPriceCol: {
    justifyContent: 'center',
  },
  bottomTotalLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  bottomTotalVal: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
  },
  buyButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingHorizontal: 24,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 160,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3,
  },
  buyBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buyButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ProductDetailsScreen;
