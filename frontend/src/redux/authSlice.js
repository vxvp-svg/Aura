import { createSlice } from '@reduxjs/toolkit';

const getUser = () => {
  try {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  } catch { return null; }
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: getUser(),
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    isAuthenticated: !!localStorage.getItem('accessToken'),
    loading: false,
    error: null,
  },
  reducers: {
    loginStart: (state) => { state.loading = true; state.error = null; },
    loginSuccess: (state, { payload }) => {
      state.loading = false;
      state.user = payload.user;
      state.accessToken = payload.tokens.access;
      state.refreshToken = payload.tokens.refresh;
      state.isAuthenticated = true;
      localStorage.setItem('accessToken', payload.tokens.access);
      localStorage.setItem('refreshToken', payload.tokens.refresh);
      localStorage.setItem('user', JSON.stringify(payload.user));
    },
    loginFail: (state, { payload }) => { state.loading = false; state.error = payload; },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    updateUser: (state, { payload }) => {
      state.user = { ...state.user, ...payload };
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    clearError: (state) => { state.error = null; },
  },
});

export const { loginStart, loginSuccess, loginFail, logout, updateUser, clearError } = authSlice.actions;
export default authSlice.reducer;
