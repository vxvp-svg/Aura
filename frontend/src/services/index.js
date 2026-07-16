import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  refreshToken: (refresh) => api.post('/auth/token/refresh/', { refresh }),
  verifyEmail: (code) => api.post('/auth/verify-email/', { code }),
  resendOtp: () => api.post('/auth/resend-otp/'),
  forgotPassword: (email) => api.post('/auth/forgot-password/', { email }),
  resetPassword: (data) => api.post('/auth/reset-password/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAddresses: () => api.get('/auth/addresses/'),
  createAddress: (data) => api.post('/auth/addresses/', data),
  updateAddress: (id, data) => api.put(`/auth/addresses/${id}/`, data),
  deleteAddress: (id) => api.delete(`/auth/addresses/${id}/`),
  getNotifications: () => api.get('/auth/notifications/'),
  markAllRead: () => api.post('/auth/notifications/read-all/'),
  getTickets: () => api.get('/auth/tickets/'),
  createTicket: (data) => api.post('/auth/tickets/', data),
};

export const productService = {
  getCategories: () => api.get('/products/categories/'),
  getBrands: () => api.get('/products/brands/'),
  getProducts: (params) => api.get('/products/catalog/', { params }),
  getProduct: (slug) => api.get(`/products/catalog/${slug}/`),
  searchProducts: (q) => api.get('/products/catalog/search/', { params: { q } }),
  autocomplete: (q) => api.get('/products/catalog/autocomplete/', { params: { q } }),
  imageSearch: (formData) => api.post('/products/catalog/image-search/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  priceForecast: (slug) => api.get(`/products/catalog/${slug}/price-forecast/`),
  createProduct: (data) => api.post('/products/catalog/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateProduct: (slug, data) => api.put(`/products/catalog/${slug}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProduct: (slug) => api.delete(`/products/catalog/${slug}/`),
  createCategory: (data) => api.post('/products/categories/', data),
};

export const orderService = {
  getCart: () => api.get('/orders/cart/'),
  addToCart: (data) => api.post('/orders/cart/', data),
  updateCartItem: (id, data) => api.patch(`/orders/cart/${id}/`, data),
  removeFromCart: (id) => api.delete(`/orders/cart/${id}/`),
  validateCoupon: (code) => api.get('/orders/coupons/validate/', { params: { code } }),
  createOrder: (data) => api.post('/orders/checkout/', data),
  getOrders: () => api.get('/orders/checkout/'),
  getOrder: (id) => api.get(`/orders/checkout/${id}/`),
  cancelOrder: (id) => api.post(`/orders/checkout/${id}/cancel/`),
  processPayment: (id, data) => api.post(`/orders/checkout/${id}/pay/`, data),
};

export const reviewService = {
  getReviews: (productId) => api.get('/reviews/reviews/', { params: { product: productId } }),
  createReview: (data) => api.post('/reviews/reviews/', data),
  getSentimentAnalytics: (productId) => api.get('/reviews/reviews/sentiment-analytics/', {
    params: { product_id: productId }
  }),
};

export const recommendationService = {
  getHomepage: () => api.get('/recommendations/homepage/'),
  getWishlist: () => api.get('/recommendations/wishlist/'),
  addToWishlist: (productId) => api.post('/recommendations/wishlist/', { product: productId }),
  removeFromWishlist: (id) => api.delete(`/recommendations/wishlist/${id}/`),
  moveToCart: (id, data) => api.post(`/recommendations/wishlist/${id}/move-to-cart/`, data),
  logInteraction: (data) => api.post('/recommendations/interact/', data),
};

export const chatbotService = {
  createSession: () => api.post('/chatbot/sessions/'),
  sendMessage: (sessionId, message) =>
    api.post(`/chatbot/sessions/${sessionId}/message/`, { message }),
};

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard/'),
};
