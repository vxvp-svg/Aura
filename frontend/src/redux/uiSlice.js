import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    searchOpen: false,
    mobileMenuOpen: false,
    cartSidebarOpen: false,
    chatbotOpen: false,
    globalLoading: false,
  },
  reducers: {
    addToast: (state, { payload }) => {
      const id = Date.now();
      state.toasts.push({ id, ...payload });
    },
    removeToast: (state, { payload }) => {
      state.toasts = state.toasts.filter((t) => t.id !== payload);
    },
    setSearchOpen: (state, { payload }) => { state.searchOpen = payload; },
    setMobileMenuOpen: (state, { payload }) => { state.mobileMenuOpen = payload; },
    setCartSidebarOpen: (state, { payload }) => { state.cartSidebarOpen = payload; },
    setChatbotOpen: (state, { payload }) => { state.chatbotOpen = payload; },
    setGlobalLoading: (state, { payload }) => { state.globalLoading = payload; },
  },
});

export const {
  addToast, removeToast, setSearchOpen, setMobileMenuOpen,
  setCartSidebarOpen, setChatbotOpen, setGlobalLoading
} = uiSlice.actions;

// Helper thunk for auto-dismiss toasts
export const showToast = (toast) => (dispatch) => {
  dispatch(addToast(toast));
  setTimeout(() => dispatch(removeToast(toast.id || Date.now())), 4000);
};

export default uiSlice.reducer;
