import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FiHeart, FiStar, FiShoppingCart } from 'react-icons/fi';
import { addToCart } from '../redux/cartSlice';
import { formatPrice, imgUrl } from '../utils/helpers';
import { orderService, recommendationService } from '../services';
import { useToast } from '../hooks/useToast';

const StarRating = ({ rating, count }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <FiStar
        key={s}
        className={`text-[10px] ${s <= Math.round(rating) ? 'text-amber-500 fill-amber-500' : 'text-neutral-200 dark:text-neutral-700'}`}
      />
    ))}
    {count !== undefined && (
      <span className="text-[10px] text-neutral-450 dark:text-neutral-500 ml-1">
        ({Number(count).toLocaleString()})
      </span>
    )}
  </div>
);

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [wishlisted, setWishlisted] = useState(false);

  const discount = product.base_price > product.current_price
    ? Math.round(((product.base_price - product.current_price) / product.base_price) * 100)
    : 0;

  const inStock = product.stock > 0;

  const handleWishlist = async (e) => {
    e.preventDefault();
    try {
      if (wishlisted) { toast.info('Already in wishlist'); return; }
      await recommendationService.addToWishlist(product.id);
      setWishlisted(true);
      toast.success('Added to wishlist!');
    } catch {
      toast.error('Sign in to save to wishlist');
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!inStock) { toast.error('Out of stock'); return; }
    try {
      await orderService.addToCart({ product: product.id, quantity: 1 });
      dispatch(addToCart({ product: product.id, product_details: product, quantity: 1 }));
      toast.success('Added to cart!');
    } catch {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div className="product-card flex flex-col justify-between h-full relative group bg-white dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-md hover:border-neutral-200 dark:hover:border-neutral-800 text-left">
      <Link to={`/products/${product.slug}`} className="block flex-1">

        {/* Dynamic Image Frame */}
        <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-50/50 dark:bg-neutral-900/40 relative p-4 flex items-center justify-center border-b border-neutral-100 dark:border-neutral-900">
          <img
            src={imgUrl(product.image)}
            alt={product.title}
            className="max-h-full max-w-full object-contain group-hover:scale-102 transition-all duration-500 ease-out"
            onError={(e) => { e.target.src = 'https://picsum.photos/300/400?grayscale'; }}
          />

          {/* Glowing badges row */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.is_featured && <span className="badge-featured">Featured</span>}
            {product.is_trending && <span className="badge-trending">Trending</span>}
            {discount > 0 && <span className="badge-sale">-{discount}%</span>}
          </div>

          {/* Heart Button with scaling bounce */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-neutral-900/90 text-neutral-450 dark:text-neutral-500 hover:text-rose-500 dark:hover:text-rose-450 flex items-center justify-center shadow-sm z-10 transition-all duration-200 hover:scale-105 active:scale-110"
            title="Add to Wishlist"
          >
            <FiHeart className={`text-xs transition-colors ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        {/* Product Details */}
        <div className="p-4 space-y-2 font-sans">
          {/* Brand/Category */}
          <p className="text-[9px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-widest leading-none">
            {product.brand_name || 'Premium Selection'}
          </p>

          {/* Title */}
          <h3 className="text-xs font-semibold text-neutral-800 dark:text-neutral-100 line-clamp-2 leading-snug min-h-[34px] group-hover:text-primary transition-colors duration-200">
            {product.title}
          </h3>

          {/* Star rating */}
          <div className="flex items-center">
            <StarRating rating={product.ratings_average} count={product.ratings_count} />
          </div>

          {/* Pricing details */}
          <div className="pt-0.5 flex items-baseline justify-between gap-1.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-neutral-900 dark:text-white">
                {formatPrice(product.current_price)}
              </span>
              {discount > 0 && (
                <span className="text-[11px] text-neutral-450 line-through font-medium">
                  {formatPrice(product.base_price)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                Save {discount}%
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Cart Actions */}
      <div className="px-4 pb-4 pt-0 space-y-2.5">
        <div className="flex justify-between items-center text-[10px]">
          {inStock
            ? <span className="badge-instock">In Stock</span>
            : <span className="badge-outofstock">Unavailable</span>
          }
          <span className="text-neutral-400 dark:text-neutral-500 font-medium">Qty: 1</span>
        </div>
        <button
          onClick={handleQuickAdd}
          disabled={!inStock}
          className="w-full btn-primary py-2 text-[10px] flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed rounded-md"
        >
          <FiShoppingCart className="text-[10px]" />
          {inStock ? 'Quick Add' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
};

export { StarRating };
export default ProductCard;
