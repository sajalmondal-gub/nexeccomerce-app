import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItemType {
  id: number; // local mock id or database id
  product_id: number | null;
  variant_id: number | null;
  combo_offer_id: number | null;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product: {
    name: string;
    slug: string;
    image: string;
    sku: string;
  } | null;
  variant: {
    attribute_name: string;
    attribute_value: string;
    sku: string;
  } | null;
  combo_offer?: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    image_url: string;
    price: number;
    original_price: number;
    savings_amount: number;
    products: { id: number; name: string; slug: string; quantity: number }[];
  } | null;
}

interface CouponDetails {
  code: string;
  type: 'fixed' | 'percentage';
  value: number;
  min_order: number;
  max_discount: number | null;
}

interface CartState {
  items: CartItemType[];
  cartTotal: number;
  coupon: CouponDetails | null;
  discountAmount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  cartTotal: 0,
  coupon: null,
  discountAmount: 0,
  isLoading: false,
  error: null,
};

const calculateTotals = (state: CartState) => {
  state.cartTotal = state.items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  
  if (state.coupon) {
    if (state.cartTotal < state.coupon.min_order) {
      state.coupon = null;
      state.discountAmount = 0;
    } else {
      let discount = 0;
      if (state.coupon.type === 'percentage') {
        discount = (state.cartTotal * state.coupon.value) / 100;
        if (state.coupon.max_discount !== null && discount > state.coupon.max_discount) {
          discount = state.coupon.max_discount;
        }
      } else {
        discount = state.coupon.value;
      }
      state.discountAmount = discount > state.cartTotal ? state.cartTotal : discount;
    }
  } else {
    state.discountAmount = 0;
  }
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    cartStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setCart: (state, action: PayloadAction<{ items: CartItemType[]; cart_total: number }>) => {
      state.items = action.payload.items;
      state.isLoading = false;
      calculateTotals(state);
    },
    addToCartLocal: (state, action: PayloadAction<CartItemType>) => {
      const existingIndex = state.items.findIndex((item) => {
        if (action.payload.combo_offer_id !== null && action.payload.combo_offer_id !== undefined) {
          return item.combo_offer_id === action.payload.combo_offer_id;
        }
        return (
          item.product_id === action.payload.product_id &&
          item.variant_id === action.payload.variant_id
        );
      });

      if (existingIndex !== -1) {
        state.items[existingIndex].quantity += action.payload.quantity;
        state.items[existingIndex].subtotal =
          state.items[existingIndex].unit_price * state.items[existingIndex].quantity;
      } else {
        state.items.push(action.payload);
      }
      
      calculateTotals(state);
    },
    updateCartQtyLocal: (state, action: PayloadAction<{ product_id: number | null; variant_id: number | null; combo_offer_id: number | null; quantity: number }>) => {
      const index = state.items.findIndex((item) => {
        if (action.payload.combo_offer_id !== null && action.payload.combo_offer_id !== undefined) {
          return item.combo_offer_id === action.payload.combo_offer_id;
        }
        return (
          item.product_id === action.payload.product_id &&
          item.variant_id === action.payload.variant_id
        );
      });
      if (index !== -1) {
        state.items[index].quantity = action.payload.quantity;
        state.items[index].subtotal = state.items[index].unit_price * action.payload.quantity;
      }
      calculateTotals(state);
    },
    removeFromCartLocal: (state, action: PayloadAction<{ product_id: number | null; variant_id: number | null; combo_offer_id: number | null }>) => {
      state.items = state.items.filter((item) => {
        if (action.payload.combo_offer_id !== null && action.payload.combo_offer_id !== undefined) {
          return item.combo_offer_id !== action.payload.combo_offer_id;
        }
        return !(
          item.product_id === action.payload.product_id &&
          item.variant_id === action.payload.variant_id
        );
      });
      calculateTotals(state);
    },
    applyCouponLocal: (state, action: PayloadAction<CouponDetails>) => {
      state.coupon = action.payload;
      calculateTotals(state);
    },
    removeCouponLocal: (state) => {
      state.coupon = null;
      state.discountAmount = 0;
      calculateTotals(state);
    },
    clearCartLocal: (state) => {
      state.items = [];
      state.cartTotal = 0;
      state.coupon = null;
      state.discountAmount = 0;
      state.isLoading = false;
      state.error = null;
    },
    cartFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    }
  }
});

export const {
  cartStart,
  setCart,
  addToCartLocal,
  updateCartQtyLocal,
  removeFromCartLocal,
  applyCouponLocal,
  removeCouponLocal,
  clearCartLocal,
  cartFailure
} = cartSlice.actions;

export default cartSlice.reducer;
