import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Dimensions
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import {
  productsStart,
  setProducts,
  setFeaturedProducts,
  setCategories,
  setBrands,
  setComboOffers,
  updateFilters,
  resetFilters,
  productsFailure
} from '../store/slices/productSlice';
import { api } from '../config/axios';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import Colors from '../theme/colors';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2;

export const HomeScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const cartItemsCount = useSelector((state: RootState) => state.cart.items.reduce((sum, i) => sum + i.quantity, 0));
  
  const {
    products,
    featuredProducts,
    comboOffers,
    categories,
    brands,
    filters,
    isLoading
  } = useSelector((state: RootState) => state.products);

  // 1. Initial Load of Category trees & Brands catalog & Combo Offers
  useEffect(() => {
    const bootstrapData = async () => {
      try {
        const [catsRes, brandsRes, combosRes] = await Promise.all([
          api.get('/categories'),
          api.get('/brands'),
          api.get('/combo-offers')
        ]);
        dispatch(setCategories(catsRes.data.data));
        dispatch(setBrands(brandsRes.data.data));
        dispatch(setComboOffers(combosRes.data.data));
      } catch (err) {
        console.warn('Metadata bootstrap failed', err);
      }
    };
    bootstrapData();
  }, [dispatch]);

  // 2. Fetch Products list based on active filters
  const fetchProducts = async () => {
    dispatch(productsStart());
    try {
      const params: any = {
        sort_by: filters.sortBy,
      };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.brand) params.brand = filters.brand;

      const response = await api.get('/products', { params });
      
      // Separate featured items on first search load
      if (!filters.search && !filters.category && !filters.brand) {
        const featured = response.data.data.data.filter((p: any) => p.is_featured);
        dispatch(setFeaturedProducts(featured));
      }
      
      dispatch(setProducts(response.data.data.data));
    } catch (err: any) {
      dispatch(productsFailure(err.response?.data?.message || 'Failed to load products.'));
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filters.search, filters.category, filters.brand, filters.sortBy]);

  // Handle category toggle
  const handleSelectCategory = (slug: string | null) => {
    dispatch(updateFilters({ category: filters.category === slug ? null : slug }));
  };

  // Handle brand toggle
  const handleSelectBrand = (slug: string | null) => {
    dispatch(updateFilters({ brand: filters.brand === slug ? null : slug }));
  };

  return (
    <PremiumGradient style={styles.container}>
      
      {/* Dynamic Main List */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            
            {/* Top Toolbar App Bar */}
            <View style={styles.appBar}>
              <View>
                <Text style={styles.welcomeText}>Hello,</Text>
                <Text style={styles.userName}>{user?.name ?? 'Verified Buyer'}</Text>
              </View>
              <TouchableOpacity
                style={styles.cartButton}
                onPress={() => navigation.navigate('CartStack')}
              >
                <SVGIcon name="cart" size={22} color={Colors.accent} />
                {cartItemsCount > 0 && (
                  <View style={styles.badgeContainer}>
                    <Text style={styles.badgeText}>{cartItemsCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Core Search Bar & Filter trigger */}
            <View style={styles.searchBarContainer}>
              <View style={styles.searchWrapper}>
                <SVGIcon name="search" size={18} color={Colors.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search premium designs..."
                  placeholderTextColor={Colors.textMuted}
                  value={filters.search}
                  onChangeText={(val) => dispatch(updateFilters({ search: val }))}
                />
                {filters.search.length > 0 && (
                  <TouchableOpacity onPress={() => dispatch(updateFilters({ search: '' }))}>
                    <SVGIcon name="close" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Category horizontal list */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shop Categories</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScroll}
            >
              <TouchableOpacity
                style={[
                  styles.categoryPill,
                  !filters.category && styles.categoryPillActive
                ]}
                onPress={() => handleSelectCategory(null)}
              >
                <Text style={[
                  styles.categoryPillText,
                  !filters.category && styles.categoryPillTextActive
                ]}>All Products</Text>
              </TouchableOpacity>

              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryPill,
                    filters.category === cat.slug && styles.categoryPillActive
                  ]}
                  onPress={() => handleSelectCategory(cat.slug)}
                >
                  <Text style={[
                    styles.categoryPillText,
                    filters.category === cat.slug && styles.categoryPillTextActive
                  ]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Featured Items Carousel (Renders if no active search filters exist) */}
            {!filters.category && !filters.search && featuredProducts.length > 0 && (
              <View style={styles.featuredContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Featured Items</Text>
                  <Text style={styles.sectionSubtitle}>Curated Royal Picks</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  pagingEnabled
                  snapToInterval={width - 48}
                  decelerationRate="fast"
                  contentContainerStyle={styles.featuredScroll}
                >
                  {featuredProducts.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      style={styles.featuredCard}
                      onPress={() => navigation.navigate('ProductDetails', { slug: p.slug })}
                    >
                      <Image source={{ uri: p.image }} style={styles.featuredImage} />
                      <View style={styles.featuredGlow} />
                      <View style={styles.featuredDetails}>
                        <Text style={styles.featuredTag}>FEATURED</Text>
                        <Text style={styles.featuredName}>{p.name}</Text>
                        <Text style={styles.featuredPrice}>${p.final_price.toFixed(2)}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Promotional Combo Offers (Renders if available) */}
            {!filters.category && !filters.search && comboOffers.length > 0 && (
              <View style={styles.combosContainer}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Promotional Combo Offers</Text>
                  <Text style={styles.sectionSubtitle}>Bundled Savings</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.combosScroll}
                >
                  {comboOffers.map((combo) => (
                    <TouchableOpacity
                      key={combo.id}
                      style={styles.comboCard}
                      onPress={() => navigation.navigate('ComboOfferDetails', { combo })}
                    >
                      <Image source={{ uri: combo.image_url }} style={styles.comboImage} />
                      <View style={styles.comboGlow} />
                      <View style={styles.comboSavingsBadge}>
                        <Text style={styles.comboSavingsText}>SAVE ${combo.savings_amount.toFixed(0)}</Text>
                      </View>
                      <View style={styles.comboDetails}>
                        <Text style={styles.comboName}>{combo.name}</Text>
                        <View style={styles.comboPriceRow}>
                          <Text style={styles.comboPrice}>${combo.price.toFixed(0)}</Text>
                          <Text style={styles.comboOriginalPrice}>${combo.original_price.toFixed(0)}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Brand Horizontal Filter list */}
            {brands.length > 0 && (
              <View style={styles.brandsWrapper}>
                <Text style={styles.sectionTitleSmall}>Filter By Brand</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.brandsScroll}
                >
                  {brands.map((brand) => (
                    <TouchableOpacity
                      key={brand.id}
                      style={[
                        styles.brandPill,
                        filters.brand === brand.slug && styles.brandPillActive
                      ]}
                      onPress={() => handleSelectBrand(brand.slug)}
                    >
                      <Text style={[
                        styles.brandPillText,
                        filters.brand === brand.slug && styles.brandPillTextActive
                      ]}>{brand.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Catalog Grid Section Header */}
            <View style={styles.sectionHeaderCatalog}>
              <Text style={styles.sectionTitle}>Product Catalog</Text>
              <Text style={styles.sectionCount}>({products.length} found)</Text>
            </View>

            {isLoading && products.length === 0 && (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={Colors.accent} />
              </View>
            )}

          </View>
        }
        
        // Render 2-Column Catalog Products
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            onPress={() => navigation.navigate('ProductDetails', { slug: item.slug })}
          >
            {/* Product Thumbnail */}
            <View style={styles.imageWrapper}>
              <Image source={{ uri: item.image }} style={styles.productImage} />
              {item.sale_price !== null && (
                <View style={styles.saleBadge}>
                  <Text style={styles.saleBadgeText}>SALE</Text>
                </View>
              )}
            </View>

            {/* Details Panel */}
            <View style={styles.productInfo}>
              <Text style={styles.productBrand}>{item.brand ?? 'NexCommerce'}</Text>
              <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
              
              <View style={styles.priceRow}>
                <Text style={styles.productPrice}>${item.final_price.toFixed(2)}</Text>
                {item.sale_price !== null && (
                  <Text style={styles.originalPrice}>${item.base_price.toFixed(0)}</Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}

        // Empty Search display
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <SVGIcon name="bag" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>No Products Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search keywords or active category filters.</Text>
            </View>
          ) : null
        }
      />
    </PremiumGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  userName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  cartButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badgeContainer: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '900',
  },
  searchBarContainer: {
    marginBottom: 22,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    paddingHorizontal: 16,
    height: 50,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeaderCatalog: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  sectionTitleSmall: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  sectionCount: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  categoriesScroll: {
    gap: 10,
    paddingBottom: 4,
    marginBottom: 24,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.accent,
  },
  categoryPillText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryPillTextActive: {
    color: '#ffffff',
  },
  featuredContainer: {
    marginBottom: 26,
  },
  featuredScroll: {
    gap: 16,
  },
  featuredCard: {
    width: width - 40,
    height: 180,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 10, 20, 0.45)',
  },
  featuredDetails: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  featuredTag: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 2,
    marginBottom: 4,
  },
  featuredName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 4,
  },
  featuredPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  combosContainer: {
    marginBottom: 26,
  },
  combosScroll: {
    gap: 16,
  },
  comboCard: {
    width: width - 80,
    height: 160,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.card,
  },
  comboImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  comboGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 10, 20, 0.4)',
  },
  comboSavingsBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.accent,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  comboSavingsText: {
    color: '#090a14',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  comboDetails: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  comboName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 4,
  },
  comboPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  comboPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.accent,
  },
  comboOriginalPrice: {
    fontSize: 11,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  brandsWrapper: {
    marginBottom: 20,
  },
  brandsScroll: {
    gap: 10,
  },
  brandPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  brandPillActive: {
    backgroundColor: Colors.card,
    borderColor: Colors.accent,
  },
  brandPillText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  brandPillTextActive: {
    color: Colors.accent,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  productCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  imageWrapper: {
    width: '100%',
    height: CARD_WIDTH * 1.1,
    backgroundColor: Colors.inputBg,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  saleBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: Colors.error,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  saleBadgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  productInfo: {
    padding: 12,
  },
  productBrand: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.accent,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  originalPrice: {
    fontSize: 11,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  loaderContainer: {
    paddingVertical: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
    lineHeight: 18,
  },
});

export default HomeScreen;
