import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  FiShoppingCart, FiHeart, FiShare2,
  FiTruck, FiShield, FiRefreshCw, FiTrendingUp, FiTrendingDown, FiMinus
} from 'react-icons/fi';
import { addToCart } from '../redux/cartSlice';
import { productService, orderService, reviewService, recommendationService } from '../services';
import { formatPrice, imgUrl } from '../utils/helpers';
import ProductCard from '../components/ProductCard';
import { StarRating } from '../components/ProductCard';
import { useToast } from '../hooks/useToast';
import AppLayout from '../components/layout/AppLayout';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [sentiment, setSentiment] = useState(null);
  const [priceForecast, setPriceForecast] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [prodRes, forecastRes] = await Promise.allSettled([
          productService.getProduct(slug),
          productService.priceForecast(slug),
        ]);
        if (prodRes.status === 'fulfilled') {
          const p = prodRes.value.data;
          setProduct(p);
          // Log interaction
          recommendationService.logInteraction({ product: p.id, interaction_type: 'VIEW' }).catch(() => {});
          
          // Preselect color/size if variants exist
          if (p.variants?.length > 0) {
            setSelectedColor(p.variants[0].color || '');
            setSelectedSize(p.variants[0].size || '');
          }

          // Load reviews + sentiment
          const [revRes, sentRes] = await Promise.allSettled([
            reviewService.getReviews(p.id),
            reviewService.getSentimentAnalytics(p.id),
          ]);
          if (revRes.status === 'fulfilled') setReviews(revRes.value.data.results || []);
          if (sentRes.status === 'fulfilled') setSentiment(sentRes.value.data);
          
          // Related products
          productService.getProducts({ category: p.category, page: 1 })
            .then(({ data }) => setRelated(data.results?.filter((r) => r.id !== p.id).slice(0, 4) || []));
        }
        if (forecastRes.status === 'fulfilled') setPriceForecast(forecastRes.value.data);
      } catch { navigate('/404'); }
      setLoading(false);
    };
    load();
  }, [slug]);

  // Variant matching
  const getVariant = (color, size) => {
    if (!product?.variants?.length) return null;
    return product.variants.find((v) => {
      const vColor = v.color || '';
      const vSize = v.size || '';
      return vColor === color && vSize === size;
    }) || null;
  };

  useEffect(() => {
    const v = getVariant(selectedColor, selectedSize);
    setSelectedVariant(v);
  }, [selectedColor, selectedSize, product]);

  const colors = [...new Set(product?.variants?.map((v) => v.color).filter(Boolean))];
  const availableSizes = [...new Set(product?.variants?.map((v) => v.size).filter(Boolean))];
  const allImages = product ? [product.image, ...(product.images?.map((i) => i.image) || [])] : [];
  const currentPrice = selectedVariant?.final_price || product?.current_price;

  // Category-aware option labels
  const getCategoryVariantConfig = (categoryName) => {
    const cat = (categoryName || '').toLowerCase();
    if (cat.includes('electron') || cat.includes('tech') || cat.includes('mobile') || cat.includes('computer')) {
      return {
        label: 'Storage / Model',
        options: availableSizes.length > 0 ? availableSizes : ['64GB', '128GB', '256GB', '512GB'],
        showIfNoVariants: true,
      };
    }
    if (cat.includes('fashion') || cat.includes('cloth') || cat.includes('apparel') || cat.includes('wear')) {
      return {
        label: 'Size',
        options: availableSizes.length > 0 ? availableSizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        showIfNoVariants: true,
      };
    }
    if (cat.includes('sport') || cat.includes('fitness') || cat.includes('gym') || cat.includes('outdoor')) {
      return {
        label: 'Size / Weight',
        options: availableSizes.length > 0 ? availableSizes : ['Light', 'Medium', 'Heavy'],
        showIfNoVariants: true,
      };
    }
    if (cat.includes('home') || cat.includes('kitchen') || cat.includes('furniture') || cat.includes('decor')) {
      return {
        label: 'Size / Capacity',
        options: availableSizes.length > 0 ? availableSizes : ['Small', 'Medium', 'Large'],
        showIfNoVariants: availableSizes.length > 0,
      };
    }
    if (cat.includes('book') || cat.includes('reading') || cat.includes('literature')) {
      return {
        label: 'Format',
        options: availableSizes.length > 0 ? availableSizes : ['Paperback', 'Hardcover', 'Kindle'],
        showIfNoVariants: true,
      };
    }
    // Generic — only show if variants exist in DB
    return {
      label: 'Option',
      options: availableSizes,
      showIfNoVariants: false,
    };
  };

  const handleAddToCart = async () => {
    try {
      await orderService.addToCart({ product: product.id, variant: selectedVariant?.id, quantity });
      dispatch(addToCart({ product: product.id, variant: selectedVariant?.id, product_details: product, quantity }));
      toast.success(`${product.title} added to cart!`);
      recommendationService.logInteraction({ product: product.id, interaction_type: 'CART' }).catch(() => {});
    } catch { toast.error('Failed to add to cart'); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const { data } = await reviewService.createReview({
        product: product.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      toast.success('Review submitted successfully!');
      setReviews((prev) => [data, ...prev]);
      setReviewForm({ rating: 5, comment: '' });
      setShowReviewForm(false);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit review. You may have reviewed already.');
    } finally { setSubmittingReview(false); }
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

  if (!product) return null;

  // AI Price Trend Badge
  const ForecastBadge = () => {
    if (!priceForecast) return null;
    const { direction, recommendation } = priceForecast;
    
    return (
      <div className="border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 p-3.5 rounded-[4px] mt-4 flex items-center gap-3">
        {direction === 'UP' && <FiTrendingUp className="text-primary text-lg shrink-0" />}
        {direction === 'DOWN' && <FiTrendingDown className="text-emerald-600 text-lg shrink-0" />}
        {direction === 'STABLE' && <FiMinus className="text-neutral-500 text-lg shrink-0" />}
        <div className="text-left">
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-none">AI Market Forecast</p>
          <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mt-1">{recommendation}</p>
        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
        
        {/* Breadcrumbs */}
        <p className="text-xs text-neutral-550 dark:text-neutral-400 text-left mb-6">
          <Link to="/" className="hover:underline text-neutral-550 dark:text-neutral-400">Home</Link> &gt;{' '}
          <Link to="/shop" className="hover:underline text-neutral-550 dark:text-neutral-400">{product.category_name || 'Collections'}</Link> &gt;{' '}
          <span className="text-neutral-800 dark:text-neutral-200 font-bold">{product.title}</span>
        </p>

        {/* Product Details Columns Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* 1. Left Image Panel (5 Columns) */}
          <div className="lg:col-span-5 flex gap-4">
            {/* Thumbnails stack on left */}
            <div className="flex flex-col gap-3 shrink-0">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-11 h-14 bg-white border p-0.5 overflow-hidden flex items-center justify-center rounded-[3px] focus:outline-none transition-all
                    ${activeImageIdx === idx ? 'border-primary shadow-md ring-1 ring-primary' : 'border-neutral-300 hover:border-neutral-800'}`}
                >
                  <img src={imgUrl(img)} alt="" className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>

            {/* Active image view frame */}
            <div className="glass-card flex-1 aspect-square flex items-center justify-center p-6 h-[380px] md:h-[450px]">
              <img
                src={imgUrl(allImages[activeImageIdx])}
                alt={product.title}
                className="max-h-full max-w-full object-contain mix-blend-multiply"
                onError={(e) => { e.target.src = '/placeholder.svg'; }}
              />
            </div>
          </div>

          {/* 2. Center Details Panel (4 Columns) */}
          <div className="lg:col-span-4 text-left space-y-5">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-neutral-900 dark:text-white leading-tight">
                {product.title}
              </h1>
              <p className="text-xs text-primary hover:underline mt-1 cursor-pointer">
                Visit the {product.brand_name || 'Generic'} Store
              </p>
              
              {/* Ratings */}
              <div className="flex items-center gap-2 mt-2 border-b pb-3 border-neutral-200">
                <StarRating rating={product.ratings_average} />
                <span className="text-xs text-neutral-400">|</span>
                <span className="text-xs text-primary hover:underline cursor-pointer">{reviews.length} customer ratings</span>
              </div>
            </div>

            {/* Price section */}
            <div className="space-y-1 pb-2">
              <div className="flex items-baseline gap-2">
                {product.base_price > currentPrice && (
                  <span className="text-primary text-2xl md:text-3xl font-extrabold">
                    -{Math.round(((product.base_price - currentPrice) / product.base_price) * 100)}%
                  </span>
                )}
                <span className="text-3xl md:text-4xl font-extrabold text-neutral-900 dark:text-white">
                  {formatPrice(currentPrice)}
                </span>
              </div>
              {product.base_price > currentPrice && (
                <p className="text-xs text-neutral-500">
                  List Price: <span className="line-through">{formatPrice(product.base_price)}</span>
                </p>
              )}
            </div>

            {/* Forecast Badge */}
            <ForecastBadge />

            {/* Color swatches */}
            {colors.length > 0 && (
              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-3">
                <p className="text-xs text-neutral-850 dark:text-neutral-200 font-bold">
                  Color: <span className="font-normal text-neutral-500 dark:text-neutral-400">{selectedColor}</span>
                </p>
                <div className="flex gap-2.5 mt-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`px-3 py-1.5 text-xs font-bold border rounded-sm transition-all
                        ${selectedColor === c 
                          ? 'border-primary bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm ring-1 ring-primary' 
                          : 'border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Category-aware Variant Options */}
            {(() => {
              const variantConfig = getCategoryVariantConfig(product.category_name);
              if (!variantConfig.showIfNoVariants && variantConfig.options.length === 0) return null;
              return (
                <div className="border-t border-neutral-200 dark:border-neutral-800 pt-3">
                  <p className="text-xs text-neutral-850 dark:text-neutral-200 font-bold">
                    {variantConfig.label}:{' '}
                    <span className="font-normal text-neutral-500 dark:text-neutral-400">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {variantConfig.options.map((opt) => {
                      const isAvailable = product.variants?.length === 0 || availableSizes.includes(opt) || !product.variants?.length;
                      return (
                        <button
                          key={opt}
                          disabled={!isAvailable}
                          onClick={() => setSelectedSize(opt)}
                          className={`px-3 py-1.5 text-xs font-bold border rounded-sm transition-all
                            ${selectedSize === opt
                              ? 'border-primary bg-white dark:bg-neutral-800 shadow-sm text-neutral-900 dark:text-white ring-1 ring-primary'
                              : !isAvailable
                                ? 'border-neutral-150 bg-neutral-100 dark:bg-neutral-950 text-neutral-350 dark:text-neutral-600 line-through cursor-not-allowed'
                                : 'border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 hover:border-neutral-600 dark:hover:border-neutral-400 text-neutral-700 dark:text-neutral-300'
                            }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Description details */}
            <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white mb-2">Product Description</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {product.description || "No description currently provided."}
              </p>
            </div>
          </div>

          {/* 3. Right BUY BOX Column (3 Columns) */}
          <div className="lg:col-span-3 lg:sticky lg:top-28 glass-card text-left space-y-4">
            
            {/* Price */}
            <div>
              <p className="text-2xl font-bold text-neutral-900 dark:text-white">
                {formatPrice(currentPrice)}
              </p>
              <p className="text-xs text-primary hover:underline mt-1 cursor-pointer">
                ★ Free Returns &amp; Complimentary Delivery
              </p>
            </div>

            {/* Delivery Dates */}
            <div className="text-xs space-y-1">
              <p className="text-neutral-900 font-bold">Arrives: Thursday, July 16</p>
              <p className="text-neutral-500">Fastest delivery tomorrow if ordered within 10 hrs</p>
            </div>

            {/* Stock indicator */}
            <div>
              {product.stock > 0 ? (
                <p className="text-sm font-bold text-emerald-600">In Stock</p>
              ) : (
                <p className="text-sm font-bold text-lumina-burgundy">Temporarily Out of Stock</p>
              )}
            </div>

            {/* Qty Selector */}
            {product.stock > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500">Qty:</span>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  className="bg-neutral-100 text-neutral-800 text-xs px-2.5 py-1 border border-neutral-300 font-bold outline-none cursor-pointer rounded-md"
                >
                  {[...Array(Math.min(10, product.stock))].map((_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Checkout CTAs */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full py-2.5 btn-primary text-xs font-bold"
              >
                Add to Cart
              </button>
              
              <button
                onClick={() => { handleAddToCart(); navigate('/cart'); }}
                disabled={product.stock === 0}
                className="w-full py-2.5 btn-outline text-xs font-bold"
              >
                Buy Now
              </button>
            </div>

            {/* Details details */}
            <div className="text-[11px] text-neutral-500 space-y-1 border-t pt-3">
              <div className="flex justify-between">
                <span>Ships from</span>
                <span className="font-bold text-neutral-800">AuraMart</span>
              </div>
              <div className="flex justify-between">
                <span>Sold by</span>
                <span className="font-bold text-neutral-800">{product.brand_name || 'Generic'}</span>
              </div>
            </div>

            {/* Add to Wishlist Link */}
            <div className="border-t pt-3 text-center">
              <button
                onClick={() => recommendationService.addToWishlist(product.id).then(() => toast.success('Added to wishlist!'))}
                className="text-xs text-primary hover:text-primary-dark hover:underline font-bold"
              >
                Add to List
              </button>
            </div>

          </div>
        </div>

        {/* CUSTOMER REVIEWS (CUSTOMER VOICES) */}
        <section className="border-t border-neutral-200 dark:border-neutral-800 py-12 text-left">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Reviews summary */}
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white uppercase tracking-wide mb-3">Customer Reviews</h2>
              <div className="flex items-center gap-2 mb-2">
                <StarRating rating={parseFloat(product.ratings_average || 0)} />
                <span className="text-sm font-bold text-neutral-800 dark:text-neutral-200">{parseFloat(product.ratings_average || 0).toFixed(1)} out of 5 stars</span>
              </div>
              <p className="text-xs text-neutral-500">{reviews.length} customer ratings</p>
              
              {/* Sentiment block */}
              {sentiment && (
                <div className="mt-4 p-4 border border-neutral-200 bg-neutral-50 rounded-[4px]">
                  <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">AI Customer Sentiment Analysis</p>
                  <div className="flex justify-between text-xs font-bold mt-2">
                    <span className="text-emerald-600">{sentiment.positive_ratio}% Positive</span>
                    <span className="text-neutral-500">{sentiment.neutral_ratio}% Neutral</span>
                    <span className="text-lumina-burgundy">{sentiment.negative_ratio}% Negative</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-200 rounded-full overflow-hidden flex mt-2">
                    <div className="bg-emerald-500 h-full" style={{ width: `${sentiment.positive_ratio}%` }} />
                    <div className="bg-neutral-450 h-full" style={{ width: `${sentiment.neutral_ratio}%` }} />
                    <div className="bg-red-500 h-full" style={{ width: `${sentiment.negative_ratio}%` }} />
                  </div>
                </div>
              )}

              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="mt-6 btn-outline w-full text-xs font-bold py-2"
              >
                Write a customer review
              </button>
            </div>

            {/* Reviews display list */}
            <div className="md:col-span-2 space-y-6">
              <h3 className="text-sm font-bold text-neutral-900 border-b pb-2 uppercase tracking-wide">Top reviews from customers</h3>
              
              {/* Add review form */}
              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="glass-card p-4 space-y-4">
                  <h4 className="text-xs font-bold text-neutral-800 uppercase">Submit Your Review</h4>
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Select Rating (1 to 5 Stars)</label>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                      className="bg-white text-xs px-3 py-1.5 border border-neutral-300 font-bold"
                    >
                      {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Comment</label>
                    <textarea
                      rows="4"
                      required
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      placeholder="Share your experience using the product..."
                      className="w-full p-2.5 bg-white border border-neutral-300 text-xs font-sans resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="btn-primary text-xs font-bold"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit review'}
                  </button>
                </form>
              )}

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border-b last:border-0 border-neutral-200 dark:border-neutral-800 pb-4 text-xs space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-neutral-700 dark:text-neutral-300">
                          {rev.user?.username?.charAt(0).toUpperCase() || 'C'}
                        </div>
                        <span className="font-bold text-neutral-800 dark:text-neutral-200">{rev.user?.username || 'Customer'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StarRating rating={rev.rating} />
                        <span className="font-bold text-neutral-900 dark:text-white">{rev.rating}.0 out of 5 stars</span>
                      </div>
                      <p className="text-[10px] text-neutral-450 uppercase">Reviewed on {new Date(rev.created_at).toLocaleDateString()}</p>
                      <p className="text-neutral-700 dark:text-neutral-300 font-medium py-1">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-400">No customer reviews yet. Be the first to share your voice.</p>
              )}
            </div>
          </div>
        </section>

        {/* RELATED PRODUCTS */}
        {related.length > 0 && (
          <section className="border-t border-neutral-200 dark:border-neutral-800 py-12 text-left">
            <h2 className="text-base font-bold text-neutral-900 dark:text-white uppercase tracking-wide mb-6">Customers who bought this item also bought</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

      </div>
    </AppLayout>
  );
};

export default ProductDetailPage;
