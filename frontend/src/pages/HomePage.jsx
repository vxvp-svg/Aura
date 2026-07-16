import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiShoppingBag, FiTruck, FiShield, FiRefreshCw, FiZap } from 'react-icons/fi';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeletons';
import { recommendationService, productService } from '../services';
import AppLayout from '../components/layout/AppLayout';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

const PERKS = [
  { icon: <FiTruck size={22} />, title: 'Free Delivery', desc: 'On all orders over ₹999' },
  { icon: <FiRefreshCw size={22} />, title: 'Easy Returns', desc: '30-day hassle-free returns' },
  { icon: <FiShield size={22} />, title: 'Secure Checkout', desc: 'SSL & 256-bit encryption' },
  { icon: <FiZap size={22} />, title: 'AI Styling', desc: 'Personalised neural curation' },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [homepage, setHomepage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      recommendationService.getHomepage(),
      productService.getCategories(),
    ])
      .then(([homeRes, catRes]) => {
        setHomepage(homeRes.data);
        setCategories(catRes.data.results || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const trendingProducts = homepage?.trending_products || [];
  const recommendedProducts = homepage?.recommended_for_you || [];

  return (
    <AppLayout>
      <div className="min-h-screen" style={{ backgroundColor: '#f7f7f7' }}>

        {/* ─── HERO ──────────────────────────────────────────────── */}
        <section
          className="relative overflow-hidden flex items-center"
          style={{ minHeight: '88vh', backgroundColor: '#0a0a0a' }}
        >
          {/* Background image */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1551698618-1dfe5d97d256?q=80&w=1800&auto=format&fit=crop"
              alt="AURA Premium Collection"
              className="w-full h-full object-cover object-center"
              style={{ opacity: 0.45 }}
            />
            {/* Gradient overlays */}
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.1) 100%)',
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-40"
              style={{ background: 'linear-gradient(to top, #f7f7f7, transparent)' }}
            />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 w-full py-24">
            <div className="max-w-2xl">

              {/* Badge */}
              <motion.span
                variants={fadeUp} initial="hidden" animate="visible" custom={0}
                className="inline-block text-[10px] font-black uppercase tracking-[0.25em] px-3 py-1.5 rounded-full mb-6"
                style={{
                  backgroundColor: 'rgba(230,0,35,0.15)',
                  border: '1px solid rgba(230,0,35,0.4)',
                  color: '#ff3355',
                }}
              >
                ★ New Season Collection
              </motion.span>

              {/* Headline */}
              <motion.h1
                variants={fadeUp} initial="hidden" animate="visible" custom={1}
                className="font-black leading-none uppercase mb-6"
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 'clamp(3rem, 7vw, 6rem)',
                  color: '#ffffff',
                  letterSpacing: '-0.03em',
                }}
              >
                Move
                <br />
                <span style={{ color: '#E60023' }}>Beyond</span>
                <br />
                Limits.
              </motion.h1>

              {/* Subtext */}
              <motion.p
                variants={fadeUp} initial="hidden" animate="visible" custom={2}
                className="text-base leading-relaxed mb-8 max-w-lg"
                style={{ color: '#9ca3af' }}
              >
                AI-curated premium fashion, designed for those who refuse to settle. Every piece, every style — selected for you.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                variants={fadeUp} initial="hidden" animate="visible" custom={3}
                className="flex flex-wrap gap-4"
              >
                <Link to="/shop" className="btn-primary flex items-center gap-2">
                  Shop Now <FiArrowRight />
                </Link>
                <Link
                  to="/ai-recommendations"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm transition-all duration-200"
                  style={{
                    border: '2px solid rgba(255,255,255,0.4)',
                    color: '#ffffff',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)';
                    e.currentTarget.style.borderColor = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
                  }}
                >
                  <FiZap size={14} /> AI Picks
                </Link>
              </motion.div>
            </div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1"
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          >
            <div className="w-px h-10" style={{ background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.4))' }} />
          </motion.div>
        </section>

        {/* ─── PERKS BAR ──────────────────────────────────────────── */}
        <section
          className="border-b"
          style={{ backgroundColor: '#ffffff', borderColor: '#e5e5e5' }}
        >
          <div className="max-w-[1400px] mx-auto px-6 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
            {PERKS.map((p, i) => (
              <motion.div
                key={p.title}
                variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
                className="flex items-center gap-3 justify-center md:justify-start"
              >
                <span style={{ color: '#E60023' }}>{p.icon}</span>
                <div className="text-left">
                  <p className="text-xs font-black uppercase tracking-wide" style={{ color: '#111111' }}>
                    {p.title}
                  </p>
                  <p className="text-[11px]" style={{ color: '#9ca3af' }}>{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ─── MAIN CONTENT ───────────────────────────────────────── */}
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-10 py-20 space-y-24">

          {/* ─── CATEGORIES ─────────────────────────────────── */}
          <section>
            <div className="flex items-baseline justify-between mb-10">
              <div>
                <p className="section-label mb-1">Explore</p>
                <h2
                  className="text-2xl font-black uppercase"
                  style={{ fontFamily: 'Montserrat, sans-serif', color: '#111111', letterSpacing: '-0.02em' }}
                >
                  Browse Collections
                </h2>
              </div>
              <Link
                to="/shop"
                className="hidden sm:flex items-center gap-1 text-xs font-bold uppercase tracking-wider transition-colors"
                style={{ color: '#E60023' }}
              >
                All Collections <FiArrowRight size={13} />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="aspect-[4/5] rounded-sm skeleton" />
                ))}
              </div>
            ) : categories.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.slice(0, 4).map((cat, i) => (
                  <motion.div
                    key={cat.id}
                    variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.5}
                    className="group cursor-pointer"
                    onClick={() => navigate(`/shop?category=${cat.slug}`)}
                  >
                    <div
                      className="aspect-[4/5] overflow-hidden rounded-sm mb-3 relative"
                      style={{ backgroundColor: '#f3f3f3' }}
                    >
                      <img
                        src={cat.image || `https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400&auto=format&fit=crop`}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => { e.target.src = `https://picsum.photos/seed/${cat.id}/300/400?grayscale`; }}
                      />
                      {/* Overlay on hover */}
                      <div
                        className="absolute inset-0 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)' }}
                      >
                        <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-1">
                          Shop Now <FiArrowRight size={11} />
                        </span>
                      </div>
                    </div>
                    <h3
                      className="text-sm font-black uppercase tracking-wider mb-0.5 transition-colors"
                      style={{ color: '#111111' }}
                    >
                      {cat.name}
                    </h3>
                    <span
                      className="text-[11px] font-bold uppercase tracking-widest transition-colors group-hover:underline"
                      style={{ color: '#E60023' }}
                    >
                      Discover →
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div
                className="col-span-full flex flex-col items-center justify-center py-24 rounded-sm"
                style={{ border: '1px dashed #e5e5e5', backgroundColor: '#fafafa' }}
              >
                <FiShoppingBag size={40} style={{ color: '#d1d5db' }} className="mb-4" />
                <h3 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: '#111111' }}>
                  No Collections Yet
                </h3>
                <p className="text-xs text-center max-w-sm mb-6" style={{ color: '#9ca3af' }}>
                  Access the Admin portal to populate your store with products.
                </p>
                <Link to="/login" className="btn-primary">Sign In as Admin</Link>
              </div>
            )}
          </section>

          {/* ─── TRENDING ─────────────────────────────────────── */}
          {(loading || trendingProducts.length > 0) && (
            <section>
              <div className="flex items-baseline justify-between mb-10">
                <div>
                  <p className="section-label mb-1">What's Hot</p>
                  <h2
                    className="text-2xl font-black uppercase"
                    style={{ fontFamily: 'Montserrat, sans-serif', color: '#111111', letterSpacing: '-0.02em' }}
                  >
                    Trending Now
                  </h2>
                </div>
                <Link
                  to="/shop"
                  className="hidden sm:flex items-center gap-1 text-xs font-bold uppercase tracking-wider"
                  style={{ color: '#E60023' }}
                >
                  Shop All <FiArrowRight size={13} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading
                  ? [...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)
                  : trendingProducts.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </section>
          )}

          {/* ─── MID BANNER ───────────────────────────────────── */}
          <section
            className="relative overflow-hidden rounded-sm flex items-center"
            style={{ minHeight: 280, backgroundColor: '#0a0a0a' }}
          >
            <img
              src="https://images.unsplash.com/photo-1556906781-9a412961a28d?q=80&w=1400&auto=format&fit=crop"
              alt="AI Recommendation"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ opacity: 0.4 }}
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.8), rgba(0,0,0,0.2))' }}
            />
            <div className="relative z-10 px-10 py-14 max-w-lg">
              <p className="text-[10px] font-black uppercase tracking-[0.25em] mb-3" style={{ color: '#E60023' }}>
                Powered by AI
              </p>
              <h2
                className="font-black uppercase leading-tight mb-4"
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  color: '#ffffff',
                  fontSize: 'clamp(1.6rem, 3vw, 2.5rem)',
                  letterSpacing: '-0.02em',
                }}
              >
                Styled For You, <br />Automatically.
              </h2>
              <p className="text-sm mb-6" style={{ color: '#9ca3af' }}>
                Our neural styling engine learns your preferences to surface the perfect look every time.
              </p>
              <Link to="/ai-recommendations" className="btn-primary flex items-center gap-2 w-fit">
                Get My Picks <FiZap size={14} />
              </Link>
            </div>
          </section>

          {/* ─── RECOMMENDED ───────────────────────────────────── */}
          {(loading || recommendedProducts.length > 0) && (
            <section>
              <div className="flex items-baseline justify-between mb-10">
                <div>
                  <p className="section-label mb-1">Just For You</p>
                  <h2
                    className="text-2xl font-black uppercase"
                    style={{ fontFamily: 'Montserrat, sans-serif', color: '#111111', letterSpacing: '-0.02em' }}
                  >
                    Recommended
                  </h2>
                </div>
                <Link
                  to="/ai-recommendations"
                  className="hidden sm:flex items-center gap-1 text-xs font-bold uppercase tracking-wider"
                  style={{ color: '#E60023' }}
                >
                  All Picks <FiArrowRight size={13} />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading
                  ? [...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)
                  : recommendedProducts.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </section>
          )}

        </div>
      </div>
    </AppLayout>
  );
};

export default HomePage;
