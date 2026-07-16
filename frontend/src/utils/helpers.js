// Format currency
export const formatPrice = (price, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(price);

// Format date
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// Truncate text
export const truncate = (str, n = 100) => (str?.length > n ? `${str.slice(0, n)}...` : str);

// Generate star array for ratings
export const getStars = (rating) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) stars.push('full');
    else if (i - rating < 1) stars.push('half');
    else stars.push('empty');
  }
  return stars;
};

// Calculate cart totals
export const calcCartTotals = (items) => {
  const subtotal = items.reduce((sum, item) => {
    const price = item.variant_details?.final_price || item.product_details?.current_price || 0;
    return sum + parseFloat(price) * item.quantity;
  }, 0);
  const shipping = subtotal > 100 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;
  return { subtotal, shipping, tax, total };
};

// Get order status styling
export const getStatusStyle = (status) => {
  const map = {
    PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    PAID: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
    SHIPPED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    DELIVERED: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    REFUNDED: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
  };
  return map[status] || 'bg-slate-100 text-slate-800';
};

// Debounce
export const debounce = (fn, delay = 350) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// Build image URL — handles Django media files correctly
export const imgUrl = (path) => {
  if (!path) return 'https://picsum.photos/300/300?grayscale';
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8000';
  // Ensure /media/ prefix
  const normalised = path.startsWith('/media/') ? path : `/media/${path}`;
  return `${base}${normalised}`;
};
