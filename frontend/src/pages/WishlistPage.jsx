import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiTrash2, FiShoppingCart, FiArrowRight } from 'react-icons/fi';
import { recommendationService, orderService } from '../services';
import { formatPrice, imgUrl } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

const WishlistPage = () => {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      recommendationService.getWishlist()
        .then(({ data }) => {
          setItems(data.results || data || []);
        })
        .catch(() => {
          toast.error('Failed to load wishlist');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleRemove = async (id) => {
    try {
      await recommendationService.removeFromWishlist(id);
      setItems(items.filter((item) => item.id !== id));
      toast.info('Item removed from wishlist');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const handleMoveToCart = async (item) => {
    const product = item.product_details || {};
    try {
      await orderService.addToCart({ product: product.id, quantity: 1 });
      await recommendationService.removeFromWishlist(item.id);
      setItems(items.filter((i) => i.id !== item.id));
      toast.success('Moved to cart!');
    } catch {
      toast.error('Failed to move to cart');
    }
  };

  if (!isAuthenticated) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center font-sans">
          <FiHeart className="text-4xl text-neutral-350 dark:text-neutral-700 mx-auto mb-6" />
          <h2 className="font-serif-display text-2xl font-bold text-neutral-900 dark:text-white uppercase tracking-wider">Access Denied</h2>
          <p className="text-xs text-neutral-400 mt-2">Please sign in to view your wishlist collection.</p>
          <Link
            to="/login"
            className="mt-8 inline-block px-8 py-3.5 border border-neutral-900 dark:border-white text-neutral-900 dark:text-white text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
          >
            Sign In
          </Link>
        </div>
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-[50vh]">
          <div className="w-8 h-8 border-2 border-neutral-900 border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left font-sans">
        
        {/* Page Header */}
        <div className="border-b border-neutral-200 dark:border-neutral-900 pb-8 mb-12">
          <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-neutral-400 bg-neutral-100 dark:bg-neutral-900 px-2.5 py-1">
            PERSONAL ARCHIVE
          </span>
          <h1 className="font-serif-display text-4xl lg:text-5xl font-bold tracking-wide text-neutral-900 dark:text-white uppercase mt-4">
            My Wishlist
          </h1>
          <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
            A curated inventory of items saved for future acquisition.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <FiHeart className="text-4xl text-neutral-350 dark:text-neutral-700 mx-auto mb-6" />
            <h2 className="font-serif-display text-2xl font-bold text-neutral-900 dark:text-white uppercase tracking-wider">Your wishlist is empty</h2>
            <p className="text-xs text-neutral-400 mt-2">Add items while browsing the collection to keep track of them.</p>
            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 border border-neutral-900 dark:border-white text-neutral-900 dark:text-white text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
            >
              Go to Shop <FiArrowRight className="text-xs" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            <AnimatePresence>
              {items.map((item) => {
                const product = item.product_details || {};
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="group relative flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-800 relative">
                        <img 
                          src={imgUrl(product.image)} 
                          alt={product.title} 
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-102" 
                        />
                        {/* Remove from wishlist action */}
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="absolute top-3 right-3 p-2 bg-white/95 dark:bg-black/95 text-neutral-400 hover:text-lumina-burgundy transition-colors"
                          title="Remove item"
                        >
                          <FiTrash2 className="text-xs" />
                        </button>
                      </div>

                      {/* Product Metadata */}
                      <div className="mt-4">
                        <Link 
                          to={`/products/${product.slug}`} 
                          className="font-serif-display text-base font-semibold tracking-wide text-neutral-900 dark:text-white hover:text-lumina-burgundy dark:hover:text-lumina-burgundy transition-colors"
                        >
                          {product.title}
                        </Link>
                        <p className="mt-1 text-xs font-bold text-neutral-850 dark:text-neutral-350">{formatPrice(product.current_price)}</p>
                      </div>
                    </div>

                    {/* Move to Cart Action */}
                    <div className="mt-4 pt-4 border-t border-neutral-150 dark:border-neutral-900">
                      <button
                        onClick={() => handleMoveToCart(item)}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 dark:bg-white text-white dark:text-black text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-850 dark:hover:bg-neutral-100 transition-colors"
                      >
                        <FiShoppingCart className="text-xs" /> Add to Cart
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default WishlistPage;
