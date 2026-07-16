import { createSlice } from '@reduxjs/toolkit';

const getCart = () => {
  try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch { return []; }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: getCart(),
    loading: false,
  },
  reducers: {
    setCartItems: (state, { payload }) => {
      state.items = payload;
      localStorage.setItem('cart', JSON.stringify(payload));
    },
    addToCart: (state, { payload }) => {
      const existing = state.items.find(
        (i) => i.product === payload.product && i.variant === payload.variant
      );
      if (existing) {
        existing.quantity += payload.quantity || 1;
      } else {
        state.items.push({ ...payload, quantity: payload.quantity || 1 });
      }
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    updateQuantity: (state, { payload }) => {
      const item = state.items.find((i) => i.id === payload.id);
      if (item) item.quantity = payload.quantity;
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter((i) => i.id !== payload);
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cart');
    },
    setLoading: (state, { payload }) => { state.loading = payload; },
  },
});

export const { setCartItems, addToCart, updateQuantity, removeFromCart, clearCart, setLoading } = cartSlice.actions;
export default cartSlice.reducer;
