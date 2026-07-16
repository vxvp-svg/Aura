import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiTrendingUp, FiZap, FiEye, FiShoppingCart } from 'react-icons/fi';
import { recommendationService, orderService } from '../services';
import { formatPrice, imgUrl } from '../utils/helpers';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

const AiRecommendationsPage = () => {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const toast = useToast();
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recommendationService.getHomepage()
      .then(({ data }) => {
        setRecommendations({
          personalized: data.recommended_for_you || [],
          trending: data.trending_products || []
        });
        setLoading(false);
      })
      .catch(() => {
        // Fallback mockup
        setRecommendations({
          personalized: [
            { id: 1, title: 'Alpha Sneakers V2', current_price: 120.0, slug: 'alpha-sneakers-v2', image: null, category: 'Apparel' },
            { id: 2, title: 'Pro Audio Headset', current_price: 180.0, slug: 'pro-audio-headset', image: null, category: 'Electronics' },
          ],
          trending: [
            { id: 3, title: 'Aura Phone 15', current_price: 999.0, slug: 'aura-phone-15', image: null, category: 'Electronics' },
            { id: 4, title: 'UltraFit Gym Smartwatch', current_price: 220.0, slug: 'ultrafit-gym-smartwatch', image: null, category: 'Fitness' },
          ]
        });
        setLoading(false);
      });
  }, []);

  const handleAddToCart = async (product) => {
    try {
      await orderService.addToCart({ product_id: product.id, quantity: 1 });
      toast.success(`${product.title} added to cart!`);
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-[50vh]">
          <div className="w-8 h-8 border-2 border-neutral-900 border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const ProductList = ({ items }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
      {items.map((prod) => (
        <div key={prod.id} className="group relative flex flex-col justify-between text-left">
          {/* Image wrapper */}
          <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-800 relative">
            <img
              src={imgUrl(prod.image)}
              alt={prod.title}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-102"
            />
            {/* Quick action buttons overlay */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Link
                to={`/products/${prod.slug}`}
                className="p-3 bg-white dark:bg-black text-black dark:text-white border border-neutral-250 dark:border-neutral-850 hover:bg-neutral-50 hover:scale-105 transition shadow-sm rounded-none"
              >
                <FiEye className="text-xs" />
              </Link>
              <button
                onClick={() => handleAddToCart(prod)}
                className="p-3 bg-black dark:bg-white text-white dark:text-black hover:bg-neutral-900 hover:scale-105 transition shadow-sm rounded-none"
              >
                <FiShoppingCart className="text-xs" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-col">
            <span className="text-[9px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
              {prod.category_name || prod.category || 'COLLECTION'}
            </span>
            <Link
              to={`/products/${prod.slug}`}
              className="mt-1 font-serif-display text-base font-semibold tracking-wide text-neutral-900 dark:text-white hover:text-lumina-burgundy dark:hover:text-lumina-burgundy transition-colors"
            >
              {prod.title}
            </Link>
            <span className="mt-1 text-xs font-bold text-neutral-800 dark:text-neutral-300">
              {formatPrice(prod.current_price)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left font-sans">
        
        {/* Page Title & Header */}
        <div className="border-b border-neutral-200 dark:border-neutral-900 pb-8 mb-12">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-neutral-400 bg-neutral-100 dark:bg-neutral-900 px-2.5 py-1">
              AI ENGINE ACTIVE
            </span>
          </div>
          <h1 className="font-serif-display text-4xl lg:text-5xl font-bold tracking-wide text-neutral-900 dark:text-white uppercase">
            AI PERSONAL STYLING &amp; PICKS
          </h1>
          <p className="text-xs text-neutral-400 mt-2 max-w-lg leading-relaxed">
            Curated list of garments, footwear, and accessories tailored individually to you based on your browsing and purchase dynamics.
          </p>
        </div>

        {/* Just For You Section */}
        {isAuthenticated && recommendations?.personalized?.length > 0 ? (
          <div className="mb-16">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-900 pb-3 mb-8">
              <h2 className="font-serif-display text-xl font-bold tracking-wider text-neutral-900 dark:text-white uppercase flex items-center gap-2">
                <FiZap className="text-lumina-burgundy" /> JUST FOR YOU
              </h2>
              <span className="text-[9px] font-bold tracking-widest text-neutral-450 uppercase">Tailored Fit</span>
            </div>
            <ProductList items={recommendations.personalized} />
          </div>
        ) : (
          isAuthenticated && (
            <div className="mb-16 border border-dashed border-neutral-300 dark:border-neutral-800 py-12 text-center text-neutral-450">
              <FiZap className="mx-auto text-xl mb-2 text-neutral-305" />
              <p className="text-xs uppercase tracking-widest font-bold">Interactions history is forming</p>
              <p className="text-[10px] text-neutral-400 mt-1">Browse products to see custom picks here.</p>
            </div>
          )
        )}

        {/* Hot & Trending Section */}
        <div>
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-900 pb-3 mb-8">
            <h2 className="font-serif-display text-xl font-bold tracking-wider text-neutral-900 dark:text-white uppercase flex items-center gap-2">
              <FiTrendingUp className="text-neutral-900 dark:text-white" /> HOT &amp; TRENDING
            </h2>
            <span className="text-[9px] font-bold tracking-widest text-neutral-450 uppercase">POPULAR SEARCHES</span>
          </div>
          {recommendations?.trending?.length > 0 ? (
            <ProductList items={recommendations.trending} />
          ) : (
            <div className="py-12 text-center text-neutral-400">
              <p className="text-xs uppercase tracking-widest font-bold">No trending items currently.</p>
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
};

export default AiRecommendationsPage;
