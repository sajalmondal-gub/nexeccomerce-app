import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  image: string;
  base_price: number;
  sale_price: number | null;
  final_price: number;
  stock_qty: number;
  stock_status: string;
  is_featured: boolean;
  category: string | null;
  brand: string | null;
  variants_count: number;
}

export interface VariantDetails {
  id: number;
  attribute_name: string;
  attribute_value: string;
  price_modifier: number;
  stock_qty: number;
  sku: string;
}

export interface ReviewDetails {
  id: number;
  reviewer: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface ProductDetails {
  id: number;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  sku: string;
  base_price: number;
  sale_price: number | null;
  final_price: number;
  stock_qty: number;
  stock_status: string;
  image: string;
  images: string[];
  avg_rating: number;
  reviews_count: number;
  brand: { id: number; name: string; slug: string } | null;
  category: { id: number; name: string; slug: string } | null;
  variants: VariantDetails[];
  reviews: ReviewDetails[];
}

export interface CategoryTree {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  children: { id: number; name: string; slug: string; icon: string | null }[];
}

export interface ComboOfferProduct {
  id: number;
  name: string;
  slug: string;
  base_price: number;
  sale_price: number | null;
  final_price: number;
  quantity: number;
  image_url: string;
}

export interface ComboOffer {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  original_price: number;
  savings_amount: number;
  image_url: string;
  products: ComboOfferProduct[];
}

interface ProductState {
  products: ProductSummary[];
  featuredProducts: ProductSummary[];
  comboOffers: ComboOffer[];
  selectedProduct: ProductDetails | null;
  relatedProducts: { id: number; name: string; slug: string; image: string; final_price: number }[];
  categories: CategoryTree[];
  brands: { id: number; name: string; slug: string; logo: string }[];
  filters: {
    search: string;
    category: string | null;
    brand: string | null;
    sortBy: string;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  featuredProducts: [],
  comboOffers: [],
  selectedProduct: null,
  relatedProducts: [],
  categories: [],
  brands: [],
  filters: {
    search: '',
    category: null,
    brand: null,
    sortBy: 'newest',
  },
  isLoading: false,
  error: null,
};

export const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    productsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setProducts: (state, action: PayloadAction<ProductSummary[]>) => {
      state.products = action.payload;
      state.isLoading = false;
    },
    setFeaturedProducts: (state, action: PayloadAction<ProductSummary[]>) => {
      state.featuredProducts = action.payload;
      state.isLoading = false;
    },
    setSelectedProduct: (state, action: PayloadAction<{ product: ProductDetails; related: any[] }>) => {
      state.selectedProduct = action.payload.product;
      state.relatedProducts = action.payload.related;
      state.isLoading = false;
    },
    setCategories: (state, action: PayloadAction<CategoryTree[]>) => {
      state.categories = action.payload;
    },
    setBrands: (state, action: PayloadAction<any[]>) => {
      state.brands = action.payload;
    },
    setComboOffers: (state, action: PayloadAction<ComboOffer[]>) => {
      state.comboOffers = action.payload;
    },
    updateFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    productsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    }
  }
});

export const {
  productsStart,
  setProducts,
  setFeaturedProducts,
  setSelectedProduct,
  setCategories,
  setBrands,
  setComboOffers,
  updateFilters,
  resetFilters,
  productsFailure
} = productSlice.actions;

export default productSlice.reducer;
