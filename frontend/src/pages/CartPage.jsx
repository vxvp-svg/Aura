import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiMinus, FiPlus, FiTag, FiCreditCard, FiLock, FiShield } from 'react-icons/fi';
import { removeFromCart, updateQuantity, setCartItems } from '../redux/cartSlice';
import { orderService, productService } from '../services';
import { formatPrice, calcCartTotals, imgUrl } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import ProductCard from '../components/ProductCard';
import AppLayout from '../components/layout/AppLayout';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const { items } = useSelector((s) => s.cart);
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [serverItems, setServerItems] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      orderService.getCart().then(({ data }) => {
        setServerItems(data.results || []);
        dispatch(setCartItems(data.results || []));
      }).catch(() => {});
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Fetch a few products for the "Frequently Bought Together" panel
    productService.getProducts({ page: 1 })
      .then(({ data }) => {
        setRecommendations(data.results?.slice(0, 3) || []);
      })
      .catch(() => {});
  }, []);

  const displayItems = isAuthenticated ? serverItems : items;
  const { subtotal, shipping, tax, total } = calcCartTotals(displayItems);
  const discountAmt = coupon
    ? coupon.discount_percentage > 0
      ? subtotal * (coupon.discount_percentage / 100)
      : parseFloat(coupon.discount_amount)
    : 0;
  const finalTotal = total - discountAmt;

  const handleRemove = async (item) => {
    try {
      if (isAuthenticated) await orderService.removeFromCart(item.id);
      dispatch(removeFromCart(item.id));
      setServerItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.info('Item removed from selection');
    } catch { toast.error('Failed to remove item'); }
  };

  const handleQty = async (item, qty) => {
    if (qty < 1) { handleRemove(item); return; }
    try {
      if (isAuthenticated) await orderService.updateCartItem(item.id, { quantity: qty });
      dispatch(updateQuantity({ id: item.id, quantity: qty }));
      setServerItems((prev) => prev.map((i) => i.id === item.id ? { ...i, quantity: qty } : i));
    } catch { toast.error('Failed to update quantity'); }
  };

  const handleCoupon = async (e) => {
    e.preventDefault();
    setCouponLoading(true);
    try {
      const { data } = await orderService.validateCoupon(couponCode);
      setCoupon(data);
      toast.success(`Coupon applied!`);
    } catch { toast.error('Invalid or expired coupon'); setCoupon(null); }
    setCouponLoading(false);
  };

  if (displayItems.length === 0) return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 py-24 text-center font-sans">
        <h2 className="font-serif-display text-3xl font-bold tracking-wider text-neutral-900 dark:text-white uppercase">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-neutral-400 mt-3 uppercase tracking-wider font-semibold">Start adding items to complete your archive wardrobe.</p>
        <Link to="/shop" className="mt-8 inline-block border border-neutral-900 dark:border-white px-8 py-3.5 text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all">
          EXPLORE COLLECTIONS
        </Link>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-left">
        <h1 className="font-serif-display text-3xl font-bold tracking-wide text-neutral-900 dark:text-white uppercase mb-1">
          Shopping Bag
        </h1>
        <p className="text-xs text-neutral-400 font-semibold tracking-wider uppercase mb-10">
          {displayItems.length} {displayItems.length === 1 ? 'item' : 'items'} in your selection
        </p>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Shopping items list (8 Columns) */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence>
              {displayItems.map((item) => {
                const product = item.product_details || {};
                const variant = item.variant_details || {};
                const price = variant.final_price || product.current_price || 0;

                return (
                  <motion.div 
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                    className="flex gap-6 pb-6 border-b border-neutral-200 dark:border-neutral-900 relative font-sans"
                  >
                    <Link to={`/products/${product.slug}`} className="w-24 aspect-[3/4] overflow-hidden bg-neutral-100 dark:bg-neutral-900 shrink-0">
                      <img src={imgUrl(product.image)} alt={product.title} className="w-full h-full object-cover filter grayscale contrast-105" />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between text-left">
                      <div className="space-y-1 pr-6">
                        <Link to={`/products/${product.slug}`} className="text-sm font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 hover:text-black transition-colors">
                          {product.title}
                        </Link>
                        {(variant.color || variant.size) && (
                          <p className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                            {variant.color && `${variant.color}`}
                            {variant.color && variant.size && ' / '}
                            {variant.size && `Size ${variant.size}`}
                          </p>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-1 mt-2">
                        <button 
                          onClick={() => handleQty(item, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900"
                        >
                          <FiMinus className="text-[10px]" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-neutral-800 dark:text-neutral-200">{item.quantity}</span>
                        <button 
                          onClick={() => handleQty(item, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-900"
                        >
                          <FiPlus className="text-[10px]" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between self-stretch">
                      <button 
                        onClick={() => handleRemove(item)}
                        className="text-neutral-400 hover:text-lumina-burgundy transition-colors"
                      >
                        <FiX className="text-lg" />
                      </button>
                      <p className="text-sm font-bold text-neutral-900 dark:text-white">
                        {formatPrice(price * item.quantity)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Checkout Summaries Panel (4 Columns) */}
          <div className="lg:col-span-4 bg-neutral-100/50 dark:bg-neutral-900/30 border border-neutral-200 dark:border-neutral-900 p-6 space-y-6 font-sans">
            <h2 className="text-[10px] font-bold tracking-[0.25em] text-neutral-900 dark:text-neutral-200 uppercase pb-3 border-b border-neutral-200 dark:border-neutral-900">
              ORDER SUMMARY
            </h2>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between text-neutral-500 font-semibold uppercase tracking-wider">
                <span>Subtotal</span>
                <span className="text-neutral-900 dark:text-white font-bold">{formatPrice(subtotal)}</span>
              </div>
              {discountAmt > 0 && (
                <div className="flex justify-between text-lumina-burgundy font-bold uppercase tracking-wider">
                  <span>Discount</span>
                  <span>-{formatPrice(discountAmt)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-500 font-semibold uppercase tracking-wider">
                <span>Tax (8%)</span>
                <span className="text-neutral-900 dark:text-white font-bold">{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-neutral-500 font-semibold uppercase tracking-wider">
                <span>Estimated Shipping</span>
                <span className="text-neutral-950 dark:text-white font-bold">{shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</span>
              </div>
              
              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-900 flex justify-between font-bold text-sm text-neutral-900 dark:text-white uppercase tracking-wider">
                <span>Total</span>
                <span className="text-lg font-black">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={() => isAuthenticated ? navigate('/checkout') : navigate('/login')}
              className="w-full py-4 bg-lumina-burgundy hover:bg-[#8e0018] text-white text-[10px] font-bold tracking-[0.2em] uppercase transition-colors"
            >
              PROCEED TO CHECKOUT
            </button>

            {/* Badges strip */}
            <div className="flex justify-center gap-6 text-[10px] text-neutral-400 font-semibold uppercase pt-2">
              <span className="flex items-center gap-1.5"><FiCreditCard /> SECURE</span>
              <span className="flex items-center gap-1.5"><FiLock /> SSL</span>
              <span className="flex items-center gap-1.5"><FiShield /> ASSURED</span>
            </div>

            {/* Promo Code Input Block */}
            <div className="border-t border-neutral-200 dark:border-neutral-900 pt-6">
              <p className="text-[9px] font-bold tracking-wider uppercase text-neutral-400 mb-3">ADD PROMO CODE</p>
              <form onSubmit={handleCoupon} className="flex gap-2">
                <input 
                  type="text" 
                  value={couponCode} 
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="ENTER CODE"
                  className="flex-1 px-3 py-2 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-neutral-300 placeholder-neutral-400 font-bold uppercase"
                />
                <button 
                  type="submit" 
                  disabled={!couponCode || couponLoading}
                  className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-[9px] font-bold tracking-widest uppercase hover:bg-neutral-800"
                >
                  APPLY
                </button>
              </form>
              {coupon && (
                <p className="text-emerald-600 dark:text-emerald-400 text-[10px] mt-2 font-bold uppercase tracking-wider">
                  ✓ Code {coupon.code} applied!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Frequently Bought Together Slider */}
        {recommendations.length > 0 && (
          <section className="border-t border-neutral-200 dark:border-neutral-900 mt-20 py-16">
            <h2 className="font-serif-display text-2xl font-bold tracking-wide text-neutral-900 dark:text-white uppercase mb-8">
              Frequently Bought Together
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {recommendations.map((p) => (
                <div key={p.id} className="border border-neutral-100 dark:border-neutral-900 p-4 bg-white dark:bg-[#0b0a0a]">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
};

export default CartPage;
