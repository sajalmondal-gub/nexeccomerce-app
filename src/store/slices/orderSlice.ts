import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface OrderHistoryItem {
  id: number;
  order_number: string;
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  created_at: string;
}

export interface OrderDetailsType {
  id: number;
  order_number: string;
  subtotal: number;
  tax: number;
  shipping_fee: number;
  discount: number;
  total: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  shipping_address: string;
  notes: string | null;
  created_at: string;
  items: {
    id: number;
    product_name: string;
    variant_value: string | null;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
}

interface OrderState {
  orders: OrderHistoryItem[];
  selectedOrder: OrderDetailsType | null;
  checkoutLoading: boolean;
  checkoutSuccess: boolean;
  checkoutError: string | null;
  paymentIntentSecret: string | null;
  activeCreatedOrderId: number | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  selectedOrder: null,
  checkoutLoading: false,
  checkoutSuccess: false,
  checkoutError: null,
  paymentIntentSecret: null,
  activeCreatedOrderId: null,
  isLoading: false,
  error: null,
};

export const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    ordersStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setOrders: (state, action: PayloadAction<OrderHistoryItem[]>) => {
      state.orders = action.payload;
      state.isLoading = false;
    },
    setSelectedOrder: (state, action: PayloadAction<OrderDetailsType>) => {
      state.selectedOrder = action.payload;
      state.isLoading = false;
    },
    checkoutStart: (state) => {
      state.checkoutLoading = true;
      state.checkoutSuccess = false;
      state.checkoutError = null;
      state.paymentIntentSecret = null;
      state.activeCreatedOrderId = null;
    },
    checkoutSuccessAction: (state, action: PayloadAction<{ order_id: number; client_secret?: string }>) => {
      state.checkoutLoading = false;
      state.checkoutSuccess = true;
      state.activeCreatedOrderId = action.payload.order_id;
      state.paymentIntentSecret = action.payload.client_secret || null;
      state.checkoutError = null;
    },
    checkoutFailure: (state, action: PayloadAction<string>) => {
      state.checkoutLoading = false;
      state.checkoutSuccess = false;
      state.checkoutError = action.payload;
    },
    resetCheckout: (state) => {
      state.checkoutLoading = false;
      state.checkoutSuccess = false;
      state.checkoutError = null;
      state.paymentIntentSecret = null;
      state.activeCreatedOrderId = null;
    },
    ordersFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    }
  }
});

export const {
  ordersStart,
  setOrders,
  setSelectedOrder,
  checkoutStart,
  checkoutSuccessAction,
  checkoutFailure,
  resetCheckout,
  ordersFailure
} = orderSlice.actions;

export default orderSlice.reducer;
